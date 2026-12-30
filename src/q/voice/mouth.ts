// Q's mouth: sentences in, sound out. Phonon makes the speech in its own worker, 80 ms at a time,
// about twice as fast as it plays; this file lines the pieces up on one clock so they play without
// a gap, measures how loud Q is for the orb, and can lower or stop Q's voice at once.
import { PhononTTS } from "phonon-tts";
import { SPEECH } from "./manifest";

/** The bytes of Phonon's files, already admitted by their labels. */
export interface VoiceBytes { config: ArrayBuffer; tokenizer: ArrayBuffer; weights: ArrayBuffer; voice: ArrayBuffer }

/** Called as a saying is heard: when its first sound plays, and when its last has. */
export interface Hooks { onStart?(): void; onEnd?(): void }

/** Speech already made for a sentence, kept by address: the same words in the same voice are the same sound. */
export interface Memo {
  get(text: string): Promise<Float32Array | undefined>;
  put(text: string, samples: Float32Array): Promise<void>;
}

type Item = ({ text: string } | { clip: AudioBuffer }) & { hooks: Hooks };

/** Slower than this, as time to make over time to play, and speech would fall behind itself. */
const TOO_SLOW = 0.85;

export class Mouth {
  readonly context: AudioContext;
  /** Called when Q starts to be heard, and when everything queued has been heard. */
  onSpeaking?: () => void;
  onIdle?: () => void;
  #gain: GainNode;
  #analyser: AnalyserNode;
  #meter: Float32Array;
  #tts?: PhononTTS;
  #files?: Record<keyof VoiceBytes, Blob>;
  #memo?: Memo;
  #queue: Item[] = [];
  /** The epoch of the pump that is running, if one is. A stop begins a new epoch, and the old pump unwinds on its own. */
  #pumping: number | undefined;
  #epoch = 0;
  #cursor = 0;
  #open = 0;
  #heard = false;
  #sources = new Set<AudioBufferSourceNode>();
  #timers = new Set<number>();
  #abort?: AbortController;
  #upgrading = false;

  constructor(memo?: Memo) {
    this.context = new AudioContext({ latencyHint: "interactive" });
    this.#gain = this.context.createGain();
    this.#analyser = this.context.createAnalyser();
    this.#analyser.fftSize = 512;
    this.#meter = new Float32Array(this.#analyser.fftSize);
    this.#gain.connect(this.#analyser).connect(this.context.destination);
    this.#memo = memo;
  }

  /** Whether sentences can be spoken yet. Until then Q answers in text, and clips still play. */
  get ready(): boolean { return this.#tts !== undefined; }
  get device(): string | undefined { return this.#tts?.device; }
  /** Whether anything is playing or about to. */
  get speaking(): boolean { return this.#open > 0 || this.#pumping === this.#epoch; }

  /** Give Q its voice. On the CPU first: it starts in a second and is fast enough on most machines. */
  async load(bytes: VoiceBytes, device: "cpu" | "webgpu" = "cpu"): Promise<void> {
    this.#files = { config: new Blob([bytes.config]), tokenizer: new Blob([bytes.tokenizer]), weights: new Blob([bytes.weights]), voice: new Blob([bytes.voice]) };
    await this.#start(device);
  }

  async #start(device: "cpu" | "webgpu"): Promise<void> {
    if (!this.#files) return;
    const urls = Object.fromEntries(Object.entries(this.#files).map(([name, blob]) => [name, URL.createObjectURL(blob)])) as Record<keyof VoiceBytes, string>;
    try {
      const tts = await PhononTTS.load({
        lang: SPEECH.lang, quant: SPEECH.quant, device, cache: false,
        model: { weights: { q8: urls.weights }, tokenizer: urls.tokenizer, config: urls.config, voices: { [SPEECH.voice]: urls.voice }, defaultVoice: SPEECH.voice },
      });
      const before = this.#tts;
      this.#tts = tts;
      before?.dispose();
    } finally {
      for (const url of Object.values(urls)) URL.revokeObjectURL(url);
    }
    void this.#pump();
  }

  /** Say a sentence after whatever is queued. False when Q has no voice yet: the words stay on the page. */
  say(text: string, hooks: Hooks = {}): boolean {
    if (!this.#tts) return false;
    this.#queue.push({ text, hooks });
    void this.#pump();
    return true;
  }

  /** Play a clip after whatever is queued. */
  play(clip: AudioBuffer, hooks: Hooks = {}): void {
    this.#queue.push({ clip, hooks });
    void this.#pump();
  }

  /** Stop at once: a 12 ms fade so the cut makes no click, then silence. Nothing queued is said. */
  stop(): void {
    this.#epoch++;
    this.#abort?.abort();
    this.#queue = [];
    for (const timer of this.#timers) window.clearTimeout(timer);
    this.#timers.clear();
    const now = this.context.currentTime;
    const gain = this.#gain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(0, now + 0.012);
    for (const source of this.#sources) { try { source.stop(now + 0.015); } catch { /* already stopped */ } }
    this.#sources.clear();
    gain.setValueAtTime(1, now + 0.03);
    this.#cursor = 0;
    this.#open = 0;
    if (this.#heard) { this.#heard = false; this.onIdle?.(); }
  }

  /** Lower Q's voice: someone may be starting to speak. */
  duck(): void { this.#gain.gain.setTargetAtTime(0.25, this.context.currentTime, 0.02); }
  /** It was nothing: Q's voice comes back. */
  restore(): void { this.#gain.gain.setTargetAtTime(1, this.context.currentTime, 0.06); }

  /** How loud Q is right now, 0 to 1, as the microphone's level is measured. */
  level(): number {
    this.#analyser.getFloatTimeDomainData(this.#meter as Float32Array<ArrayBuffer>);
    let sum = 0;
    for (let i = 0; i < this.#meter.length; i++) sum += this.#meter[i] * this.#meter[i];
    return Math.min(1, Math.sqrt(sum / this.#meter.length) * 4);
  }

  decode(bytes: ArrayBuffer): Promise<AudioBuffer> { return this.context.decodeAudioData(bytes); }

  dispose(): void {
    this.stop();
    this.#tts?.dispose();
    this.#tts = undefined;
    void this.context.close().catch(() => {});
  }

  /** Put samples on the clock, straight after what is already there. Answers when they will start. */
  #schedule(buffer: AudioBuffer): number {
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.connect(this.#gain);
    const at = Math.max(this.#cursor, this.context.currentTime + 0.04);
    source.start(at);
    this.#cursor = at + buffer.duration;
    this.#sources.add(source);
    source.onended = () => this.#sources.delete(source);
    return at;
  }

  #buffer(samples: Float32Array): AudioBuffer {
    const buffer = this.context.createBuffer(1, samples.length, SPEECH.rate);
    buffer.getChannelData(0).set(samples);
    return buffer;
  }

  #after(at: number, run: () => void): void {
    const timer = window.setTimeout(() => { this.#timers.delete(timer); run(); }, Math.max(0, (at - this.context.currentTime) * 1000));
    this.#timers.add(timer);
  }

  async #pump(): Promise<void> {
    if (this.#pumping === this.#epoch) return;
    const epoch = this.#epoch;
    this.#pumping = epoch;
    try {
      while (this.#queue.length && epoch === this.#epoch) {
        // A sentence waits for the voice; a clip needs none.
        if ("text" in this.#queue[0] && !this.#tts) break;
        await this.#render(this.#queue.shift()!, epoch);
      }
    } finally {
      if (this.#pumping === epoch) this.#pumping = undefined;
    }
  }

  async #render(item: Item, epoch: number): Promise<void> {
    let started: number | undefined;
    const put = (buffer: AudioBuffer) => {
      const at = this.#schedule(buffer);
      if (started !== undefined) return;
      started = at;
      this.#open++;
      this.#after(at, () => {
        if (!this.#heard) { this.#heard = true; this.onSpeaking?.(); }
        item.hooks.onStart?.();
      });
    };
    if ("clip" in item) put(item.clip);
    else {
      const held = await this.#memo?.get(item.text).catch(() => undefined);
      if (epoch !== this.#epoch) return;
      if (held) put(this.#buffer(held));
      else await this.#speak(item.text, epoch, put);
    }
    if (epoch !== this.#epoch || started === undefined) return;
    this.#after(this.#cursor, () => {
      item.hooks.onEnd?.();
      this.#open--;
      if (this.#open === 0 && !this.#queue.length && this.#pumping !== this.#epoch && this.#heard) { this.#heard = false; this.onIdle?.(); }
    });
  }

  async #speak(text: string, epoch: number, put: (buffer: AudioBuffer) => void): Promise<void> {
    const tts = this.#tts!;
    this.#abort = new AbortController();
    const speech = tts.stream(text, { voice: SPEECH.voice, temperature: SPEECH.temperature, seed: SPEECH.seed, signal: this.#abort.signal });
    const parts: Float32Array[] = [];
    try {
      for await (const samples of speech) {
        if (epoch !== this.#epoch) return;
        parts.push(samples);
        put(this.#buffer(samples));
      }
    } catch {
      // A failed sentence is silence; its words are on the page.
      return;
    }
    if (epoch !== this.#epoch) return;
    const whole = new Float32Array(parts.reduce((n, part) => n + part.length, 0));
    let at = 0;
    for (const part of parts) { whole.set(part, at); at += part.length; }
    // What is kept is what the CPU made: the same words give the same samples there.
    if (tts.device === "cpu") void this.#memo?.put(text, whole).catch(() => {});
    const stats = await speech.done.catch(() => undefined);
    const perFrame = stats?.stepMs?.avg;
    if (tts.device === "cpu" && perFrame && perFrame / 80 > TOO_SLOW) void this.#upgrade();
  }

  /** This machine's CPU makes speech slower than it plays. Its graphics processor, if it has one, is many times faster. */
  async #upgrade(): Promise<void> {
    if (this.#upgrading || !this.#files || !("gpu" in navigator)) return;
    this.#upgrading = true;
    await this.#start("webgpu").catch(() => {});
  }
}
