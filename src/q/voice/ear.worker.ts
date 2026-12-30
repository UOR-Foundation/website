/// <reference lib="webworker" />
// Q's ear, off the page's thread: it fetches and admits the voice's files, hears when a person
// speaks (Silero), and writes what they said (Moonshine). Audio comes in from the microphone's
// worklet and goes nowhere: what leaves this worker is a level, a few events, and the words.
import { AutoModel, Tensor, env, pipeline } from "@huggingface/transformers";
import ortModule from "../../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs?url";
import ortWasm from "../../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm?url";
import { levelOf, listener, type Heard } from "./hearing";
import { MOONSHINE_REPO, PHONON_REPO, SILERO_REPO, SPEAKER, VOICE_FILES, fileOf, urlsOf, type VoiceFile } from "./manifest";
import { openStore, type Store } from "./store.mjs";
import { admit, obtain, read } from "./verified";

/** What the page tells the ear. */
export type ToEar =
  /** Fetch and start one part: Q's voice, or Q's hearing. Each is asked for when it is first needed. */
  | { type: "load"; part: VoiceFile["part"] }
  /** A port that delivers 512-sample frames at 16 kHz: the microphone's worklet. */
  | { type: "mic"; port: MessagePort }
  /** Whether Q's own voice is playing, and whether to stop listening while it does (no echo cancelling). */
  | { type: "speaking"; on: boolean; deaf: boolean };

/** What the ear tells the page. */
export type FromEar =
  | { type: "progress"; part: VoiceFile["part"]; got: number; total: number }
  | { type: "ear"; ms: number }
  | { type: "voice"; config: ArrayBuffer; tokenizer: ArrayBuffer; weights: ArrayBuffer; voice: ArrayBuffer }
  | { type: "level"; level: number }
  | { type: "heard"; kind: Exclude<Heard["kind"], "draft" | "end"> }
  /** What was said, how long writing it took after the turn ended, and whether it began over Q's voice. */
  | { type: "said"; text: string; ms: number; seconds: number; over: boolean }
  | { type: "failed"; part: VoiceFile["part"]; message: string };

const post = (message: FromEar, transfer: Transferable[] = []) => (self as unknown as DedicatedWorkerGlobalScope).postMessage(message, transfer);

let store: Store;
let opened: Promise<Store> | undefined;
let loading: Promise<void> = Promise.resolve();
let vad: { run(samples: Float32Array): Promise<number> } | undefined;
let stt: ((audio: Float32Array) => Promise<string>) | undefined;

/** Every file of one part, held and admitted, with progress as the bytes arrive. */
async function have(part: VoiceFile["part"]): Promise<void> {
  const files = VOICE_FILES.filter((file) => file.part === part);
  const total = files.reduce((sum, file) => sum + file.bytes, 0);
  const got = new Map<VoiceFile, number>();
  let told = 0;
  const tell = () => {
    const now = performance.now();
    if (now - told < 80) return;
    told = now;
    post({ type: "progress", part, got: [...got.values()].reduce((a, b) => a + b, 0), total });
  };
  await Promise.all(files.map(async (file) => {
    const how = await obtain(file, store, { urls: urlsOf(file), onBytes: (bytes) => { got.set(file, bytes); tell(); } });
    if (how === "held") got.set(file, file.bytes);
  }));
  post({ type: "progress", part, got: total, total });
}

async function loadEar(): Promise<void> {
  const started = performance.now();
  await have("ear");
  // The models are read from the store, where every byte is admitted by its label. A file the
  // manifest does not name is not found, and nothing is asked of the model hub.
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.useBrowserCache = false;
  env.useCustomCache = true;
  env.customCache = {
    async match(key: string | Request) {
      const url = typeof key === "string" ? key : key.url;
      const file = VOICE_FILES.find((candidate) => url.includes(candidate.repo) && url.endsWith(`/${candidate.path}`));
      return file ? new Response((await read(file, store)) as unknown as BodyInit) : undefined;
    },
    async put() {},
  };
  // The runtime is this site's own file, not a copy fetched from a package host.
  env.backends.onnx.wasm!.wasmPaths = { mjs: ortModule, wasm: ortWasm };
  env.backends.onnx.wasm!.numThreads = 1;

  const silero = await AutoModel.from_pretrained(SILERO_REPO, { config: { model_type: "custom" } as never, dtype: "fp32", device: "wasm", revision: fileOf(SILERO_REPO, "onnx/model.onnx").commit });
  const rate = new Tensor("int64", [16000n], []);
  let state = new Tensor("float32", new Float32Array(2 * 128), [2, 1, 128]);
  vad = {
    async run(samples) {
      const result = await silero({ input: new Tensor("float32", samples, [1, samples.length]), sr: rate, state });
      state = result.stateN;
      return result.output.data[0] as number;
    },
  };

  const moonshine = await pipeline("automatic-speech-recognition", MOONSHINE_REPO, { dtype: "q8", device: "wasm", revision: fileOf(MOONSHINE_REPO, "config.json").commit });
  // One second of silence, so the first real turn does not pay for the first run.
  await moonshine(new Float32Array(16000));
  stt = async (audio) => String(((await moonshine(audio)) as { text: string }).text ?? "").trim();
  post({ type: "ear", ms: Math.round(performance.now() - started) });
}

async function loadVoice(): Promise<void> {
  await have("voice");
  const bytes = async (file: VoiceFile) => {
    const held = await read(file, store);
    return held.buffer.slice(held.byteOffset, held.byteOffset + held.byteLength) as ArrayBuffer;
  };
  const [config, tokenizer, weights, voice] = await Promise.all([bytes(fileOf(PHONON_REPO, "config.json")), bytes(fileOf(PHONON_REPO, "tokenizer.json")), bytes(fileOf(PHONON_REPO, "model.q8.gguf")), bytes(SPEAKER)]);
  post({ type: "voice", config, tokenizer, weights, voice }, [config, tokenizer, weights, voice]);
}

// The frames heard so far, as far back as a turn can reach. `base` is the number of the first one kept.
const KEEP = 1024;
const frames: Float32Array[] = [];
let base = 0;
let speaking = false;
let deaf = false;
const ears = listener();
let work: Promise<unknown> = Promise.resolve();
let draft: { from: number; to: number; text: Promise<string> } | undefined;

const audioOf = (from: number, to: number): Float32Array => {
  const first = Math.max(from, base);
  const audio = new Float32Array(Math.max(0, to - first) * 512);
  for (let n = first; n < to; n++) audio.set(frames[n - base], (n - first) * 512);
  return audio;
};

// One transcription at a time: the recognizer is one session.
let writing: Promise<unknown> = Promise.resolve();
const write = (from: number, to: number): Promise<string> => {
  const audio = audioOf(from, to);
  const text = writing.then(() => stt!(audio));
  writing = text.catch(() => {});
  return text;
};

async function hear(samples: Float32Array): Promise<void> {
  // The level is told from the first frame, so the orb answers a voice before the models are in.
  const level = levelOf(samples);
  post({ type: "level", level });
  if (!vad || !stt) return;
  frames.push(samples);
  if (frames.length > KEEP) { frames.shift(); base++; }
  // Without echo cancelling, Q's own voice would be heard as the visitor: the ear rests while Q speaks.
  const speech = speaking && deaf ? 0 : await vad.run(samples);
  for (const heard of ears.frame({ speech, level, speaking })) {
    if (heard.kind === "draft") draft = { from: heard.from, to: heard.to, text: write(heard.from, heard.to) };
    else if (heard.kind === "end") {
      const ended = performance.now();
      const ahead = draft && draft.from === heard.from && draft.to === heard.to ? draft.text : undefined;
      draft = undefined;
      const seconds = ((heard.to - heard.from) * 512) / 16000;
      (ahead ?? write(heard.from, heard.to)).then(
        (text) => post({ type: "said", text, ms: Math.round(performance.now() - ended), seconds, over: heard.over }),
        (error) => post({ type: "failed", part: "ear", message: String(error) }),
      );
    } else {
      if (heard.kind === "resume" || heard.kind === "drop") draft = undefined;
      post({ type: "heard", kind: heard.kind });
    }
  }
}

self.onmessage = ({ data }: MessageEvent<ToEar>) => {
  if (data.type === "load") {
    const part = data.part;
    // One part at a time, so the one asked for first has the whole connection.
    loading = loading.then(async () => {
      store = await (opened ??= openStore({ name: "q-voice", admit }));
      await (part === "ear" ? loadEar() : loadVoice());
    }).catch((error) => { post({ type: "failed", part, message: String(error) }); });
  } else if (data.type === "mic") {
    // Frames are heard in the order they were recorded, one at a time.
    data.port.onmessage = ({ data: samples }: MessageEvent<Float32Array>) => { work = work.then(() => hear(samples)).catch(() => {}); };
  } else if (data.type === "speaking") {
    speaking = data.on;
    deaf = data.deaf;
  }
};
