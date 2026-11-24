// Q's voice, as one record: every file it is made of, by the BLAKE3 label of its bytes, and every
// setting that decides what is heard and said. A browser takes a file from any host and keeps it
// only when its bytes have the label written here, so the host is not trusted and may change.
//
// Nothing here is a service. The three models run in the visitor's browser: Silero hears when a
// person speaks, Moonshine writes what they said, Phonon speaks. Audio never leaves the page.

/** One file, as its publisher's repository names it and as its bytes name it. */
export interface VoiceFile {
  /** Which part of the voice needs it: the ear is fetched first, so Q can listen while its voice arrives. */
  part: "ear" | "voice";
  repo: string;
  commit: string;
  path: string;
  bytes: number;
  /** BLAKE3 of the file's bytes: what a browser admits it by. */
  label: string;
  /**
   * For a model, its UOR address: uor-addr's commitment to the model's structure and weights
   * (`onnxAddress`, `ggufAddress`), which the same model keeps however its file is written.
   * Recorded here and recomputed by scripts/q-voice-labels.mjs, not at run time: for an ONNX
   * file of 20 MB it takes minutes. The bytes' label already fixes it.
   */
  model?: string;
}

const MOONSHINE = { part: "ear", repo: "onnx-community/moonshine-tiny-ONNX", commit: "a6da1241cd305dcd64eab1edbd615f2bb9aabb95" } as const;
const SILERO = { part: "ear", repo: "onnx-community/silero-vad", commit: "e71cae966052b992a7eca6b17738916ce0eca4ec" } as const;
// The commit phonon-tts 0.7.1 itself names as its default model.
const PHONON = { part: "voice", repo: "gradium/phonon-31m-en", commit: "92741c5b07d085ff840e26fea8ce43110b87852f" } as const;
// Gradium's catalogue of voices for this model (Apache-2.0): one small file for each speaker.
const VOICES = { part: "voice", repo: "gradium/phonon-voices", commit: "0ee17205f254b5abc43b266c8a0f215565c352f7" } as const;

/**
 * Whose voice Q speaks with: one small file, the speaker Phonon is given. It is "The Snow Queen" from
 * the catalogue, chosen by ear. Another voice is another file here, and with it a new greeting clip
 * and a new voice label.
 */
export const SPEAKER: VoiceFile = { ...VOICES, path: "voices/NIWoEurJHMJjyUTe.safetensors", bytes: 256136, label: "blake3:dffaec4caf447a5805772be3c529a4754023ab89a5fd3b47b22745ba9b95f8be" };

export const VOICE_FILES: readonly VoiceFile[] = [
  { ...SILERO, path: "onnx/model.onnx", bytes: 2243022, label: "blake3:3e47f2e62a2c4a83c61fdfd4cc57ee149b56234768684d440307546089bd89c9", model: "blake3:fe2f38e9c7bb1af5439a581b20863e463543d14df53f4eff323c0c824bf07012" },
  { ...MOONSHINE, path: "config.json", bytes: 921, label: "blake3:eba85f0d9419797759fcf45f14c3a6a0091839cb1a5c2fb62f108646189a13d6" },
  { ...MOONSHINE, path: "generation_config.json", bytes: 147, label: "blake3:f0154e6b5bd87736655c5b4afba5a214082ede255fc995a36c7a9b6cd4b4e0c8" },
  { ...MOONSHINE, path: "preprocessor_config.json", bytes: 128, label: "blake3:4b206fabb17e4745d5ff5f36b8a5b726ebdc159a27cb33a24014cf1a47eedacc" },
  { ...MOONSHINE, path: "tokenizer.json", bytes: 3761754, label: "blake3:82f26f77ec002b83278e2c24dbdd3333d28e8a0288cee32061ddabe8b595e39d" },
  { ...MOONSHINE, path: "tokenizer_config.json", bytes: 135735, label: "blake3:6bd46f537adc6fcacacc543b4252805c58a32f4fab1fbdb54e360891d07ed685" },
  { ...MOONSHINE, path: "onnx/encoder_model_quantized.onnx", bytes: 7937661, label: "blake3:428a0e90ab7213661ce6164a7433bccaf7393228aaaad2aeca1c302caafb8795", model: "blake3:1846ad7d8d780667ebce7259a898fe336646bd63d5b567ee8f4b85e5dd175ab2" },
  { ...MOONSHINE, path: "onnx/decoder_model_merged_quantized.onnx", bytes: 20243286, label: "blake3:be0d9f9ba14fd639daa9f72a937c206d5f14dff80afefbdd5019731db24ce508", model: "blake3:bcc1de8b012e5f7e735c4af2dca87bfd5ed0296059c71aa68636176f68b28ef1" },
  { ...PHONON, path: "config.json", bytes: 4634, label: "blake3:f1992cc5013f66d66d71375af295b99da76f618e3cedb77f4d90043bbae3f964" },
  { ...PHONON, path: "tokenizer.json", bytes: 277967, label: "blake3:648ef3d6780dba30c8bd91821ca2076267b3c017495661d1ad78361d15d7d554" },
  SPEAKER,
  { ...PHONON, path: "model.q8.gguf", bytes: 64512352, label: "blake3:b7793657bcfe2b8bdebef2e895af1b4ea1d26ba18da2b3cabcc54e667fb644e8", model: "blake3:bf313d451de023997f4adb9636d3b4c0c1ce796c239198af71076c9ec106da5b" },
];

export const SILERO_REPO = SILERO.repo;
export const MOONSHINE_REPO = MOONSHINE.repo;
export const PHONON_REPO = PHONON.repo;

/**
 * How much of the parts asked for has arrived, from 0 to 1: one figure for the whole download,
 * however many parts it comes in. Absent once all of it is here.
 */
export function arriving(got: Partial<Record<VoiceFile["part"], number>>, parts: readonly VoiceFile["part"][]): number | undefined {
  const wanted = VOICE_FILES.filter((file) => parts.includes(file.part));
  const total = wanted.reduce((sum, file) => sum + file.bytes, 0);
  const have = parts.reduce((sum, part) => sum + Math.min(got[part] ?? 0, wanted.filter((file) => file.part === part).reduce((bytes, file) => bytes + file.bytes, 0)), 0);
  return total === 0 || have >= total ? undefined : have / total;
}

export const fileOf = (repo: string, path: string): VoiceFile => {
  const file = VOICE_FILES.find((f) => f.repo === repo && f.path === path);
  if (!file) throw new Error(`voice: ${repo}/${path} is not in the manifest`);
  return file;
};

/**
 * Where a file's bytes may be asked for, in order. A mirror that serves a file by the hex of its
 * label comes first when one is set (VITE_Q_VOICE_MIRROR), then the publisher's own repository at
 * the pinned commit. Either answer is checked against the label; neither is trusted.
 */
export const urlsOf = (file: VoiceFile, mirror: string = (import.meta.env?.VITE_Q_VOICE_MIRROR as string | undefined) ?? ""): string[] => [
  ...(mirror ? [`${mirror.replace(/\/$/, "")}/${file.label.slice("blake3:".length)}`] : []),
  `https://huggingface.co/${file.repo}/resolve/${file.commit}/${file.path}`,
];

/** What Q says when voice starts. Shipped as a clip, so it is heard before any model arrives. */
export const GREETING = "Hi, I'm Q, the UOR Foundation's agent. Ask me about UOR, Prism or holos. I answer from public sources and say how sure I am. Interrupt me any time; I don't mind.";
/**
 * The clip of that sentence. Phonon made the samples on the CPU with the settings below, where the
 * same words always give the same samples; as a 16-bit WAV they have the second label. The clip is
 * those samples encoded once as AAC, and is held to the first label before it is played.
 */
export const GREETING_CLIP_LABEL = "blake3:b531ed315279c8dd6b94934cce38001b3afa31c990c121c339aa5611c9cc0553";
export const GREETING_SAMPLES_LABEL = "blake3:78282aba5faf7c7cb836d9d226ac3b86d6df673ef6c56147453667c8db5c6e88";

/**
 * Words the recognizer writes for the Foundation's own terms, and the term meant. Each row was
 * measured: Phonon spoke the term, Moonshine tiny wrote the left side. Applied to a transcript
 * before the question is named, so "what is a hollow" and "what is a holo" are one question.
 */
export const LEXICON: readonly (readonly [heard: string, meant: string])[] = [
  ["hollows", "holos"],
  ["hollow", "holo"],
  ["url foundation", "UOR Foundation"],
  ["u o r", "UOR"],
  ["lex lien", "LexLean"],
  ["lex lean", "LexLean"],
  ["capa label", "kappa label"],
  ["capa labels", "kappa labels"],
  ["prison code", "prism-code"],
  ["prism code", "prism-code"],
  ["blake a3", "BLAKE3"],
  ["blake 3", "BLAKE3"],
  ["blake three", "BLAKE3"],
];

/** How a turn is heard. Times in milliseconds; a frame is 512 samples at 16 kHz, 32 ms. */
export const HEARING = {
  frameMs: 32,
  /** Silero's probability at or above which a frame is speech, and below which speech has stopped. */
  speech: 0.5,
  quiet: 0.35,
  /** Frames of speech in a row that begin an utterance, and the frames kept from before it. */
  onsetFrames: 2,
  prerollFrames: 8,
  /** Silence that ends a turn, and the shorter silence after which transcription starts ahead of it. */
  endMs: 400,
  draftMs: 200,
  /** Shorter than this is a cough, not a turn; longer than this is cut and answered. */
  minSpeechMs: 200,
  maxMs: 20000,
  /** While Q speaks: voice this long lowers Q, and this long stops it. */
  duckMs: 64,
  stopMs: 256,
  /** While Q speaks, the microphone must also be this many times louder than Q's own echo in it. */
  overEcho: 1.8,
  echoFloor: 0.05,
} as const;

/** How Q speaks: Phonon's own defaults, written out so the same sentence is the same sound. */
export const SPEECH = { engine: "phonon-tts@0.7.1", lang: "en", quant: "q8", voice: "snow-queen", temperature: 0.3, seed: 4242424242424242, rate: 24000 } as const;

/** uor-q/voice-manifest/1: everything a spoken sentence depends on besides its words. */
export const VOICE_MANIFEST = {
  type: "q-voice-manifest",
  schema: "uor-q/voice-manifest/1",
  files: VOICE_FILES.map(({ repo, commit, path, bytes, label, model }) => ({ repo, commit, path, bytes, label, ...(model ? { model } : {}) })),
  speech: SPEECH,
  hearing: HEARING,
  lexicon: LEXICON,
  greeting: { text: GREETING, clip: GREETING_CLIP_LABEL, samples: GREETING_SAMPLES_LABEL },
} as const;

/** The label of that record. A test recomputes it, so no file, setting or word changes unnoticed. */
export const VOICE_LABEL = "blake3:6c2d3d57d4fffbd9145650c010604fbd02f84339682f58f87cdd11f1a47ca07f";

/** Hologram AI's store of bytes by their BLAKE3 label, copied byte for byte (MIT or Apache-2.0). A test holds the copy to this label. */
export const STORE_SOURCE = "https://github.com/Hologram-Technologies/prism-hologram-ai/blob/a67b0777310ca270b0d865f67f4f8b03c6b540de/site/app/engine/store.mjs";
export const STORE_LABEL = "blake3:c68e0909739cfacc2009da7f427704e9425761cf7dbf1fd6dbb949a19d6caac0";
