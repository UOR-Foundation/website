// A conversation with Q, aloud. This file is the turn-taking: it starts the mouth and the ear, and
// decides who has the floor. It holds no policy about answers: every answer comes from Q's host
// through thread.ts and is checked there, exactly as a typed one is.
//
// One button starts it: Q gets its voice and, once the visitor allows the microphone, its hearing.
// Without the microphone Q still says its answers to typed questions. Whatever Q says is on the
// page: an answer is shown whole as soon as it is written, and the voice then reads it from the top.
//
// What leaves the browser: the words of a new question, and the keys of the answers a follow-up
// builds on. Never audio. The model files are fetched once from a static host, which learns only
// that they were asked for.
import type { Decisions, LabelOf, QClient } from "../client";
import type { Turn } from "../session";
import greetingUrl from "@/assets/q/voice/greeting.m4a";
import type { FromEar, ToEar } from "./ear.worker";
import { corrected, echoes, meaningful } from "./hearing";
import { GREETING, GREETING_CLIP_LABEL, HEARING, arriving, type VoiceFile } from "./manifest";
import { openMemo } from "./memo";
import { Mouth } from "./mouth";
import { CLOSING, LOOKING, LOW_CONFIDENCE, reading, sayings, splitter } from "./speech";
import { converse, spokenManifest, type Thread } from "./thread";
import { admit } from "./verified";

export type VoiceState = "off" | "starting" | "idle" | "listening" | "hearing" | "thinking" | "speaking";

/** What the page shows of the conversation. */
export interface VoiceView {
  state: VoiceState;
  /** Whether the microphone is open. Without it Q still says its answers to typed questions. */
  mic: boolean;
  /** How much of the voice has arrived, from 0 to 1, while it is still arriving: one figure for the whole download. */
  loading?: number;
  /** Q's greeting, once it has begun to be said: its words. */
  greeting?: string;
  /** One plain sentence when something is limited or wrong. */
  note?: string;
  /** The sources the sentence being spoken cites, by number. */
  citing: number[];
}

/** What the page gives the conversation. */
export interface VoiceHost {
  client: QClient;
  labelOf: LabelOf;
  kernel(): Decisions | undefined;
  /** Add a question to the page. Answers how to change that turn as its answer takes shape. */
  begin(question: string): (patch: Partial<Turn>) => void;
  /** Whether Q should greet: nothing has been asked yet, and Q has not greeted in this tab before. */
  greets(): boolean;
  /** Q has begun to greet: it does not greet again in this tab. */
  greeted(): void;
}

interface Asking {
  question: string;
  update: (patch: Partial<Turn>) => void;
  abort: AbortController;
  /** Set when the visitor cut in: the rest of this answer is written, not said. */
  quiet: boolean;
  done: boolean;
  /** Whether any of it has been heard yet. */
  spoke: boolean;
  at: number;
}

/** Speech that resumes this soon after a turn ended, before Q has said anything, is the same turn going on. */
const SAME_TURN_MS = 1200;
const NO_MIC = "The microphone is off. Type a question and Q answers aloud.";

export class Voice {
  view: VoiceView = { state: "off", mic: false, citing: [] };
  /** Times of the last spoken turn, in milliseconds, for anyone measuring: writing the words after the turn ended, and from the visitor's last word to Q's first sound and to the first sound of the answer itself. */
  last: { writeMs?: number; firstSoundMs?: number; firstAnswerMs?: number } = {};
  #host: VoiceHost;
  #onView: (view: VoiceView) => void;
  #mouth?: Mouth;
  #ear?: Worker;
  #stream?: MediaStream;
  #source?: MediaStreamAudioSourceNode;
  #thread?: Promise<Thread>;
  #asking?: Asking;
  #carry?: { question: string; update: Asking["update"] };
  #earAsked = false;
  #got: Partial<Record<VoiceFile["part"], number>> = {};
  /** Parts that could not be fetched: they are no longer waited for. */
  #lost = new Set<VoiceFile["part"]>();
  #earReady = false;
  #deaf = false;
  #micLevel = 0;
  #recent: { text: string; at: number }[] = [];
  #turnEnded = 0;
  #wake?: () => void;

  constructor(host: VoiceHost, onView: (view: VoiceView) => void) {
    this.#host = host;
    this.#onView = onView;
  }

  #set(patch: Partial<VoiceView>): void {
    this.view = { ...this.view, ...patch };
    this.#onView(this.view);
  }

  /**
   * Give Q its voice. Q greets as soon as the browser lets a page be heard, which the click that
   * started this already allows, and its voice is fetched meanwhile. The microphone is opened by `listen`.
   */
  async start(hears = false): Promise<void> {
    if (this.view.state !== "off") return;
    this.#set({ state: "starting", loading: 0, note: undefined, greeting: undefined, citing: [] });
    const mouth = new Mouth(await openMemo(this.#host.labelOf).catch(() => undefined));
    this.#mouth = mouth;
    mouth.onSpeaking = () => { this.#tellEar(true); this.#set({ state: "speaking" }); };
    mouth.onIdle = () => { this.#tellEar(false); this.#set({ citing: [] }); this.#settle(); };

    this.#thread = (async () => {
      const manifest = await spokenManifest(this.#host.client);
      return { client: this.#host.client, labelOf: this.#host.labelOf, manifest, answers: new Map(Object.entries(manifest.answers)), said: [], kernel: this.#host.kernel, now: () => performance.now() } satisfies Thread;
    })();
    this.#thread.catch(() => this.#set({ note: "Q is not reachable right now." }));

    const ear = new Worker(new URL("./ear.worker.ts", import.meta.url), { type: "module" });
    this.#ear = ear;
    ear.onmessage = ({ data }: MessageEvent<FromEar>) => this.#heard(data);
    // Hearing first when both are wanted: it is the smaller, and with it Q can take a spoken
    // question and write its answer while its voice is still arriving.
    if (hears) { this.#earAsked = true; ear.postMessage({ type: "load", part: "ear" } satisfies ToEar); }
    // From the press itself the page can show how much has arrived: nothing yet, then every byte as it comes.
    this.#arrived();
    ear.postMessage({ type: "load", part: "voice" } satisfies ToEar);
    this.#whenAudible(mouth, () => { if (this.#host.greets()) void this.#greet(mouth); });
    this.#settle();
  }

  /** Open the microphone, from a click: the browser asks the visitor, and Q's hearing is fetched. */
  async listen(): Promise<void> {
    if (this.view.state === "off") await this.start();
    const mouth = this.#mouth;
    const ear = this.#ear;
    if (!mouth || !ear || this.#stream) return;
    await mouth.context.resume().catch(() => {});
    if (!this.#earAsked) { this.#earAsked = true; ear.postMessage({ type: "load", part: "ear" } satisfies ToEar); this.#arrived(); }
    await this.#openMic(mouth, ear);
  }

  /** Close the microphone. Q keeps its voice. */
  unlisten(): void {
    for (const track of this.#stream?.getTracks() ?? []) track.stop();
    this.#stream = undefined;
    this.#source?.disconnect();
    this.#source = undefined;
    this.#micLevel = 0;
    this.#set({ mic: false, note: this.view.note === NO_MIC ? undefined : this.view.note });
    this.#settle();
  }

  /** Silence Q: nothing more is said or heard, and nothing more is fetched. */
  stop(): void {
    this.#asking?.abort.abort();
    this.#asking = undefined;
    this.#carry = undefined;
    this.#wake?.();
    this.#ear?.terminate();
    this.#ear = undefined;
    for (const track of this.#stream?.getTracks() ?? []) track.stop();
    this.#stream = undefined;
    this.#source = undefined;
    this.#mouth?.dispose();
    this.#mouth = undefined;
    this.#earAsked = false;
    this.#got = {};
    this.#lost.clear();
    this.#earReady = false;
    this.#micLevel = 0;
    this.#set({ state: "off", mic: false, loading: undefined, note: undefined, citing: [] });
  }

  /** Stop Q mid-sentence, by hand: the same as speaking over it. */
  interrupt(): void {
    if (!this.#mouth?.speaking) return;
    this.#cut();
    this.#settle();
  }

  /** A typed question: whatever Q was saying stops, and the new answer is said as it is written. */
  ask(question: string): void {
    this.#cut();
    void this.#ask(question.trim());
  }

  /** How loud the conversation is right now, 0 to 1: Q's voice while it speaks, the visitor's otherwise. */
  level(): number {
    if (this.view.state === "speaking") return this.#mouth?.level() ?? 0;
    return this.view.state === "listening" || this.view.state === "hearing" ? this.#micLevel : 0;
  }

  /** Frames as the microphone would give them, for a test that speaks to Q without one. */
  hear(samples: Float32Array): void {
    if (!this.#ear) return;
    if (!this.#earAsked) { this.#earAsked = true; this.#ear.postMessage({ type: "load", part: "ear" } satisfies ToEar); }
    const { port1, port2 } = new MessageChannel();
    this.#ear.postMessage({ type: "mic", port: port2 } satisfies ToEar, [port2]);
    let at = 0;
    const timer = window.setInterval(() => {
      if (at + 512 > samples.length || !this.#ear) { window.clearInterval(timer); port1.close(); return; }
      port1.postMessage(samples.slice(at, at + 512));
      at += 512;
    }, 32);
  }

  /**
   * Run once the page can be heard. A browser keeps a page silent until its visitor has clicked or
   * pressed a key somewhere; a visitor who opened Q with a click has, one who arrived by a link has not yet.
   */
  #whenAudible(mouth: Mouth, run: () => void): void {
    const context = mouth.context;
    const events = ["pointerdown", "keydown"] as const;
    const off = () => { for (const event of events) window.removeEventListener(event, go, true); this.#wake = undefined; };
    const go = () => {
      void context.resume().then(() => {
        if (context.state !== "running" || this.#mouth !== mouth || !this.#wake) return;
        off();
        run();
      }).catch(() => {});
    };
    this.#wake = off;
    for (const event of events) window.addEventListener(event, go, true);
    go();
  }

  async #greet(mouth: Mouth): Promise<void> {
    try {
      const bytes = new Uint8Array(await (await fetch(greetingUrl)).arrayBuffer());
      // The clip is held to its label like every other file of the voice.
      if (!admit(GREETING_CLIP_LABEL, bytes)) throw new Error("the greeting clip is not the one named");
      const clip = await mouth.decode(bytes.buffer as ArrayBuffer);
      // A visitor who has already asked something is answered, not greeted.
      if (this.#mouth !== mouth || this.#asking || !this.#host.greets()) return;
      this.#host.greeted();
      // The words are on the page, whole, from the moment they begin to be heard.
      mouth.play(clip, { onStart: () => { this.#remember(GREETING); this.#set({ greeting: GREETING }); } });
    } catch {
      // Without the clip Q simply waits to be asked.
    }
  }

  async #openMic(mouth: Mouth, ear: Worker): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } });
      if (this.#mouth !== mouth) { for (const track of stream.getTracks()) track.stop(); return; }
      this.#stream = stream;
      await mouth.context.audioWorklet.addModule(new URL("./capture.worklet.js", import.meta.url));
      const node = new AudioWorkletNode(mouth.context, "q-capture", { numberOfInputs: 1, numberOfOutputs: 0 });
      const { port1, port2 } = new MessageChannel();
      node.port.postMessage({ port: port1 }, [port1]);
      ear.postMessage({ type: "mic", port: port2 } satisfies ToEar, [port2]);
      this.#source = mouth.context.createMediaStreamSource(stream);
      this.#source.connect(node);
      // Where the browser does not cancel Q's own voice out of the microphone, Q cannot be spoken
      // over: the ear rests while Q speaks, and a tap or Escape interrupts instead.
      const cancels = stream.getAudioTracks()[0]?.getSettings().echoCancellation === true;
      this.#deaf = !cancels || /iPhone|iPad|iPod/.test(navigator.userAgent);
      this.#set({ mic: true, note: undefined });
      this.#tellEar(mouth.speaking);
    } catch {
      this.#set({ mic: false, note: NO_MIC });
    }
    this.#settle();
  }

  #tellEar(on: boolean): void {
    this.#ear?.postMessage({ type: "speaking", on, deaf: this.#deaf } satisfies ToEar);
  }

  #remember(text: string): void {
    const now = performance.now();
    this.#recent = [...this.#recent.filter((said) => now - said.at < 15_000), { text, at: now }];
  }

  /** Where the conversation rests when nobody is speaking. */
  #settle(): void {
    if (this.view.state === "off" || this.#mouth?.speaking) return;
    const asking = this.#asking;
    if (asking && !asking.done && !asking.quiet) return this.#set({ state: "thinking" });
    if (!this.view.mic) return this.#set({ state: "idle" });
    this.#set({ state: this.#earReady ? "listening" : "starting" });
  }

  /** Q stops speaking at once. What it has written stays on the page, and the rest of that answer is written, not said. */
  #cut(): void {
    this.#mouth?.stop();
    if (this.#asking) this.#asking.quiet = true;
  }

  /** One figure for everything asked for: Q's voice, and its hearing once that is wanted. */
  #arrived(): void {
    const asked: VoiceFile["part"][] = this.#earAsked ? ["ear", "voice"] : ["voice"];
    this.#set({ loading: arriving(this.#got, asked.filter((part) => !this.#lost.has(part))) });
  }

  #heard(message: FromEar): void {
    if (message.type === "progress") {
      this.#got[message.part] = message.got;
      this.#arrived();
    } else if (message.type === "ear") {
      this.#earReady = true;
      this.#settle();
    } else if (message.type === "voice") {
      const mouth = this.#mouth;
      // The reason goes to the console: the page says only what a visitor can act on.
      mouth?.load(message).catch((error) => { console.warn("Q's voice did not start:", error); this.#set({ note: "Q's voice could not start here. Its answers are on the page." }); });
    } else if (message.type === "level") {
      // Rises at once and falls away slowly, as a voice does.
      this.#micLevel = Math.max(message.level, this.#micLevel * 0.85);
    } else if (message.type === "failed") {
      console.warn(`Q's ${message.part === "ear" ? "hearing" : "voice"} did not load:`, message.message);
      this.#lost.add(message.part);
      this.#arrived();
      if (message.part === "ear") this.#set({ note: "Q cannot listen here. Type a question and Q answers aloud.", mic: false });
      else this.#set({ note: "Q's voice could not be fetched. Its answers are on the page." });
      this.#settle();
    } else if (message.type === "said") {
      this.last = { writeMs: message.ms };
      this.#turnEnded = performance.now() - message.ms - HEARING.endMs;
      const carry = this.#carry;
      this.#carry = undefined;
      const words = corrected(message.text);
      // Noise is not a question. Neither is Q's own voice coming back through the microphone, which
      // can only be what was heard while Q was speaking.
      if (!meaningful(words) || (message.over && echoes(words, this.#recent.map((said) => said.text).join(" ")))) {
        if (carry) void this.#ask(carry.question, carry.update);
        else this.#settle();
        return;
      }
      void this.#ask(carry ? `${carry.question} ${words}` : words, carry?.update);
    } else if (message.kind === "start") {
      const asking = this.#asking;
      // The visitor paused and went on before Q said anything: it is one question, not two.
      if (asking && !asking.done && !asking.spoke && performance.now() - asking.at < SAME_TURN_MS) {
        asking.abort.abort();
        this.#cut();
        this.#carry = { question: asking.question, update: asking.update };
        this.#asking = undefined;
      }
      if (!this.#mouth?.speaking) this.#set({ state: "hearing" });
    } else if (message.kind === "duck") this.#mouth?.duck();
    else if (message.kind === "restore") this.#mouth?.restore();
    else if (message.kind === "interrupt") { this.#cut(); this.#set({ state: "hearing" }); }
    else if (message.kind === "drop") {
      const carry = this.#carry;
      this.#carry = undefined;
      if (carry) void this.#ask(carry.question, carry.update);
      else this.#settle();
    }
  }

  async #ask(question: string, update?: Asking["update"]): Promise<void> {
    if (!question) return this.#settle();
    // A question still being answered gives way to the next one. What was written of its answer stays on the page.
    const before = this.#asking;
    if (before && !before.done) { before.abort.abort(); before.update({ phase: "done", status: "Interrupted" }); }
    const change = update ?? this.#host.begin(question);
    const asking: Asking = { question, update: change, abort: new AbortController(), quiet: false, done: false, spoke: false, at: performance.now() };
    if (update) update({ question, phase: "thinking", status: "Looking for this question", text: "", sources: [], closing: undefined });
    this.#asking = asking;
    this.#set({ state: "thinking" });
    const mouth = this.#mouth;
    const parts = splitter();
    const live = () => this.#asking === asking && !asking.quiet && this.#mouth === mouth;
    // Everything said is on the page: a stage's line where the stage is shown, the answer whole as
    // soon as it is written, the claim level under it. The voice follows, from the top. True when queued.
    const say = (text: string, heard: { cites?: number[]; answer?: boolean } = {}) => {
      if (!live() || !text) return false;
      return mouth?.say(text, {
        onStart: () => {
          asking.spoke = true;
          this.#remember(text);
          const since = Math.round(performance.now() - this.#turnEnded);
          this.last.firstSoundMs ??= since;
          if (heard.answer) this.last.firstAnswerMs ??= since;
          this.#set({ citing: heard.cites ?? [] });
        },
      }) ?? false;
    };
    const answer = (saying: { text: string; cites: number[] }) => { say(saying.text, { cites: saying.cites, answer: true }); };
    // The line of the stage being said is the line the page shows for it.
    const stage = (words: string) => { if (!live() || !mouth?.ready) return; asking.update({ status: words }); say(words); };
    try {
      const thread = await this.#thread!;
      await converse(thread, question, {
        update: asking.update,
        // Both are said only as the stage happens: Q is looking; the sources are found and being read.
        looking: () => stage(LOOKING),
        reading: (sources) => stage(reading(sources.length)),
        words: (delta) => { for (const saying of parts.push(delta)) answer(saying); },
        answered: (published, verdict, streamed) => {
          for (const saying of streamed ? parts.end() : sayings(published.answer.text)) answer(saying);
          // The claim level is the kernel's. Q says it after the answer, and the page shows the sentence with the answer.
          const closing = !verdict.ok ? "I could not check that answer here." : published.answer.level ? (published.answer.outcome === "answer with notice" ? LOW_CONFIDENCE : CLOSING[published.answer.level]) : "";
          if (say(closing)) asking.update({ closing });
        },
        ended: (text) => answer({ text, cites: [] }),
      }, asking.abort.signal);
    } catch {
      asking.update({ phase: "failed", status: "Failed", text: "Q could not be reached. Try again in a moment." });
    }
    asking.done = true;
    if (this.#asking === asking) this.#settle();
  }
}
