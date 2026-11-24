import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { labeller, type LabelOf, type ManifestReply, type Published, type QClient, type Stage, type WebAnswer } from "@/q/client";
import { holoLabel } from "@/q/kernel";
import type { Turn } from "@/q/session";
import { corrected, echoes, levelOf, listener, meaningful, type Heard } from "@/q/voice/hearing";
import { GREETING, GREETING_CLIP_LABEL, HEARING, LEXICON, STORE_LABEL, VOICE_FILES, VOICE_LABEL, VOICE_MANIFEST, fileOf, urlsOf, type VoiceFile } from "@/q/voice/manifest";
import { openMemo, pack, sayingKey, unpack } from "@/q/voice/memo";
import { Reveal } from "@/q/voice/reveal";
import { CLOSING, reading, sayable, sayings, shown, splitter } from "@/q/voice/speech";
import { audioByDefault } from "@/q/voice/useVoice";
import { openStore } from "@/q/voice/store.mjs";
import { THREAD, converse, spellings, threadKey, type Thread } from "@/q/voice/thread";
import { admit, obtain, read } from "@/q/voice/verified";
import { kappa } from "@/q/voice/blake3.mjs";

const last = <T,>(items: T[]): T => items[items.length - 1];
const bytesOf = (path: string) => new Uint8Array(readFileSync(fileURLToPath(new URL(path, import.meta.url))));
const vectors = JSON.parse(new TextDecoder().decode(bytesOf("../q/fixtures/web-vectors.json"))) as {
  manifest: { record: ManifestReply["manifest"]; label: string };
  questions: { question: string; key: string }[];
  answer: { record: WebAnswer; label: string };
  thread: { question: string; after: string[]; key: string }[];
  followUp: { record: WebAnswer & { after: string[] }; label: string };
};

let labelOf: LabelOf;
beforeAll(async () => { labelOf = await labeller(() => import("@uor-foundation/uor-addr")); });

/** A browser's private file system, as far as the store uses it: directories of files, in memory. */
function directory(): FileSystemDirectoryHandle {
  const files = new Map<string, Uint8Array>();
  const dirs = new Map<string, FileSystemDirectoryHandle>();
  const missing = () => Object.assign(new Error("not found"), { name: "NotFoundError" });
  const handle = (name: string) => ({
    kind: "file",
    getFile: async () => { const held = files.get(name)!; return { size: held.length, arrayBuffer: async () => held.slice().buffer, text: async () => new TextDecoder().decode(held) }; },
    createWritable: async () => { let next = new Uint8Array(0); return { write: async (data: Uint8Array | string) => { next = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data); }, close: async () => { files.set(name, next); } }; },
  });
  return {
    files,
    getDirectoryHandle: async (name: string) => { if (!dirs.has(name)) dirs.set(name, directory()); return dirs.get(name)!; },
    getFileHandle: async (name: string, options?: { create?: boolean }) => { if (!files.has(name)) { if (!options?.create) throw missing(); files.set(name, new Uint8Array(0)); } return handle(name); },
    removeEntry: async (name: string) => { if (!files.delete(name)) throw missing(); },
    async *entries() { for (const name of files.keys()) yield [name, handle(name)]; },
  } as unknown as FileSystemDirectoryHandle;
}
const filesIn = async (root: FileSystemDirectoryHandle, name: string) => (await root.getDirectoryHandle(name) as unknown as { files: Map<string, Uint8Array> }).files;

describe("the voice is made of files named by their bytes", () => {
  it("has one label for everything a spoken sentence depends on", () => {
    expect(labelOf(VOICE_MANIFEST)).toBe(VOICE_LABEL);
  });
  it("names every file by a BLAKE3 label, a size and a pinned commit", () => {
    expect(VOICE_FILES).toHaveLength(12);
    for (const file of VOICE_FILES) {
      expect(file.label).toMatch(/^blake3:[0-9a-f]{64}$/);
      expect(file.commit).toMatch(/^[0-9a-f]{40}$/);
      expect(file.bytes).toBeGreaterThan(0);
    }
    expect(new Set(VOICE_FILES.map((file) => file.label)).size).toBe(VOICE_FILES.length);
    // The ear is what a visitor waits for before speaking; all of it stays near 100 MB.
    const size = (part: VoiceFile["part"]) => VOICE_FILES.filter((file) => file.part === part).reduce((sum, file) => sum + file.bytes, 0);
    expect(size("ear")).toBeLessThan(36e6);
    expect(size("ear") + size("voice")).toBeLessThan(100e6);
  });
  it("asks a mirror by the label's hex first, then the publisher at the pinned commit", () => {
    const file = fileOf("gradium/phonon-31m-en", "model.q8.gguf");
    expect(urlsOf(file, "")).toEqual([`https://huggingface.co/gradium/phonon-31m-en/resolve/${file.commit}/model.q8.gguf`]);
    expect(urlsOf(file, "https://voice.example/cas/")[0]).toBe(`https://voice.example/cas/${file.label.slice(7)}`);
    expect(() => fileOf("gradium/phonon-31m-en", "other.bin")).toThrow(/not in the manifest/);
  });
  it("ships the greeting as the clip the manifest names", () => {
    expect(kappa(bytesOf("../assets/q/voice/greeting.m4a"))).toBe(GREETING_CLIP_LABEL);
    expect(GREETING).toMatch(/^Hi, I'm Q,.*Interrupt me/);
  });
  it("keeps bytes with Hologram AI's store and hashes with prism-code's BLAKE3, both byte for byte", () => {
    expect(holoLabel(bytesOf("../q/voice/store.mjs"))).toBe(STORE_LABEL);
    expect(bytesOf("../q/voice/blake3.mjs")).toEqual(bytesOf("../../node_modules/prism-code/src/blake3.mjs"));
    expect(kappa(new TextEncoder().encode("abc"))).toBe(holoLabel(new TextEncoder().encode("abc")));
  });
});

describe("a file is kept only when its bytes have its label", () => {
  const good = new TextEncoder().encode("the voice of Q, as bytes");
  const file: VoiceFile = { part: "voice", repo: "example/voice", commit: "0".repeat(40), path: "model.bin", bytes: good.length, label: kappa(good) };
  const serving = (answers: Record<string, Uint8Array | number>) => {
    const asked: string[] = [];
    const request = (async (url: string) => { asked.push(url); const answer = answers[url]; return typeof answer === "number" ? new Response(null, { status: answer }) : new Response(answer as unknown as BodyInit); }) as typeof fetch;
    return { asked, request };
  };

  it("takes the first host whose bytes are right, and keeps them", async () => {
    const store = await openStore({ name: "voice", admit, root: directory() });
    const wrong = good.slice(); wrong[0] ^= 1;
    const { asked, request } = serving({ "https://a.test/x": wrong, "https://b.test/x": 404, "https://c.test/x": good });
    const got: number[] = [];
    expect(await obtain(file, store, { urls: ["https://a.test/x", "https://b.test/x", "https://c.test/x"], request, onBytes: (n) => got.push(n) })).toBe("fetched");
    expect(asked).toHaveLength(3);
    expect(last(got)).toBe(good.length);
    expect(await read(file, store)).toEqual(good);
    // Held: nothing is asked again.
    expect(await obtain(file, store, { urls: ["https://a.test/x"], request })).toBe("held");
    expect(asked).toHaveLength(3);
  });
  it("refuses bytes that are longer, shorter or changed, from every host", async () => {
    const store = await openStore({ name: "voice", admit, root: directory() });
    const longer = new Uint8Array([...good, 1]);
    const changed = good.slice(); changed[3] ^= 255;
    const { request } = serving({ "https://a.test/x": longer, "https://b.test/x": good.slice(0, -1), "https://c.test/x": changed });
    await expect(obtain(file, store, { urls: ["https://a.test/x", "https://b.test/x", "https://c.test/x"], request })).rejects.toThrow(/could not be had/);
    expect(await store.has(file.label)).toBeNull();
  });
  it("does not trust the disk either: bytes changed where they are kept are removed, not read", async () => {
    const root = directory();
    const store = await openStore({ name: "voice", admit, root });
    await obtain(file, store, { urls: ["https://c.test/x"], request: serving({ "https://c.test/x": good }).request });
    const kept = await filesIn(root, "voice");
    const name = file.label.slice(7);
    const tampered = kept.get(name)!.slice(); tampered[0] ^= 1;
    kept.set(name, tampered);
    await expect(read(file, store)).rejects.toThrow(/not the bytes named/);
    expect(kept.has(name)).toBe(false);
  });
});

describe("a spoken sentence is kept by its address", () => {
  it("packs samples as 16-bit PCM and reads them back", () => {
    const samples = Float32Array.from([0, 0.5, -0.5, 1, -1, 2]);
    const back = unpack(pack(samples));
    expect(pack(samples)).toHaveLength(12);
    expect(Array.from(back).map((v) => Math.round(v * 100) / 100)).toEqual([0, 0.5, -0.5, 1, -1, 1]);
  });
  it("names a sentence by its words and the voice, reads it back, and forgets the one said longest ago", async () => {
    const root = directory();
    const memo = (await openMemo(labelOf, { root, limit: 2 }))!;
    expect(sayingKey(labelOf, "Hello.")).not.toBe(sayingKey(labelOf, "Hello!"));
    expect(sayingKey(labelOf, "Hello.", "blake3:other")).not.toBe(sayingKey(labelOf, "Hello."));
    expect(await memo.get("Hello.")).toBeUndefined();
    await memo.put("Hello.", Float32Array.from([0.25, -0.25]));
    expect(Array.from((await memo.get("Hello."))!).map((v) => Math.round(v * 100) / 100)).toEqual([0.25, -0.25]);
    await memo.put("Two.", Float32Array.from([0.5]));
    await memo.put("Three.", Float32Array.from([0.75]));
    const again = (await openMemo(labelOf, { root, limit: 2 }))!;
    const held = await Promise.all(["Hello.", "Two.", "Three."].map(async (text) => (await again.get(text)) !== undefined));
    expect(held.filter(Boolean)).toHaveLength(2);
    expect(held[2]).toBe(true);
  });
  it("plays nothing whose sound is not the bytes its receipt names", async () => {
    const root = directory();
    const memo = (await openMemo(labelOf, { root }))!;
    await memo.put("Hello.", Float32Array.from([0.25, -0.25]));
    const kept = await filesIn(root, "q-voice-said");
    const name = [...kept.keys()].find((file) => /^[0-9a-f]{64}$/.test(file))!;
    kept.set(name, Uint8Array.from([9, 9, 9, 9]));
    expect(await memo.get("Hello.")).toBeUndefined();
  });
});

describe("hearing: when a person speaks, and when they have finished", () => {
  const run = (frames: { speech: number; level?: number; speaking?: boolean }[]) => {
    const ears = listener();
    const heard: [number, Heard][] = [];
    frames.forEach((frame, i) => { for (const event of ears.frame({ level: 0.3, speaking: false, ...frame })) heard.push([i, event]); });
    return heard;
  };
  const span = (count: number, frame: { speech: number; level?: number; speaking?: boolean }) => Array.from({ length: count }, () => frame);
  const kinds = (heard: [number, Heard][]) => heard.map(([, event]) => event.kind);
  const quiet = { speech: 0.02 };
  const voice = { speech: 0.95 };

  it("hears a turn: it starts after two frames of speech, is drafted at 200 ms of silence and ends at 400 ms", () => {
    const heard = run([...span(10, quiet), ...span(40, voice), ...span(20, quiet)]);
    expect(kinds(heard)).toEqual(["start", "draft", "end"]);
    const [start, draft, end] = heard;
    expect(start[0]).toBe(11);
    // 200 ms is seven frames of 32 ms, 400 ms is thirteen.
    expect(draft[0]).toBe(49 + Math.ceil(HEARING.draftMs / HEARING.frameMs));
    expect(end[0]).toBe(49 + Math.ceil(HEARING.endMs / HEARING.frameMs));
    // The turn reaches back before its first speech frame, so its first sound is not cut, and stops at its last.
    expect(end[1]).toEqual({ kind: "end", from: 10 - HEARING.prerollFrames, to: 50, over: false });
    expect(draft[1]).toEqual({ kind: "draft", from: 2, to: 50 });
  });
  it("lets a person pause and go on: the draft is withdrawn, and the turn ends once", () => {
    const heard = run([...span(20, voice), ...span(9, quiet), ...span(20, voice), ...span(14, quiet)]);
    expect(kinds(heard)).toEqual(["start", "draft", "resume", "draft", "end"]);
    expect(last(heard)![1]).toMatchObject({ kind: "end", from: 0, to: 49 });
  });
  it("drops a sound too short to be a turn, and cuts a turn that never pauses", () => {
    expect(kinds(run([...span(5, quiet), ...span(4, voice), ...span(20, quiet)]))).toEqual(["start", "drop"]);
    const long = run(span(Math.ceil(HEARING.maxMs / HEARING.frameMs) + 10, voice));
    expect(kinds(long).slice(0, 2)).toEqual(["start", "end"]);
  });
  it("keeps to the hysteresis: speech begins at 0.5 and has stopped only below 0.35", () => {
    const heard = run([...span(3, { speech: 0.45 }), ...span(3, { speech: 0.6 }), ...span(10, { speech: 0.4 }), ...span(14, { speech: 0.3 })]);
    expect(kinds(heard)).toEqual(["start", "draft", "end"]);
    expect(heard[2][1]).toMatchObject({ to: 16 });
  });
  it("is not fooled by Q's own echo: speech at the level of the echo is nothing", () => {
    const echo = { speech: 0.9, level: 0.2, speaking: true };
    expect(run(span(60, echo))).toEqual([]);
  });
  it("lowers Q at the first sound over it, and stops Q at 256 ms", () => {
    const echo = { speech: 0.1, level: 0.04, speaking: true };
    const over = { speech: 0.95, level: 0.4, speaking: true };
    const heard = run([...span(20, echo), ...span(12, over)]);
    expect(kinds(heard)).toEqual(["start", "duck", "interrupt"]);
    expect(heard[0][0]).toBe(21);
    expect(heard[2][0]).toBe(20 + Math.ceil(HEARING.stopMs / HEARING.frameMs) - 1);
  });
  it("brings Q back after a cough, and asks nothing", () => {
    const echo = { speech: 0.1, level: 0.04, speaking: true };
    const cough = { speech: 0.9, level: 0.5, speaking: true };
    expect(kinds(run([...span(20, echo), ...span(4, cough), ...span(10, echo)]))).toEqual(["start", "duck", "restore", "drop"]);
  });
  it("measures loudness as the orb reads it", () => {
    expect(levelOf(new Float32Array(512))).toBe(0);
    expect(levelOf(new Float32Array(512).fill(0.1))).toBeCloseTo(0.32, 2);
    expect(levelOf(new Float32Array(512).fill(1))).toBe(1);
  });
});

describe("hearing: the Foundation's words as they are written", () => {
  it("writes each term the recognizer was measured to mishear", () => {
    expect(corrected("What is a hollow and why does it matter?")).toBe("What is a holo and why does it matter?");
    expect(corrected("Tell me about hollows.")).toBe("Tell me about holos.");
    expect(corrected("What is the url foundation?")).toBe("What is the UOR Foundation?");
    expect(corrected("What is U. O. R.?")).toBe("What is UOR?");
    expect(corrected("What is Lex Lien?")).toBe("What is LexLean?");
    expect(corrected("What is a capa label")).toBe("What is a kappa label");
    expect(corrected("What is prison code?")).toBe("What is prism-code?");
    expect(corrected("What is Blake A3?")).toBe("What is BLAKE3?");
  });
  it("changes whole words only, and nothing else", () => {
    expect(corrected("  A hollowed   log is hollower. ")).toBe("A hollowed log is hollower.");
    expect(corrected("How do I start a new Prism app?")).toBe("How do I start a new Prism app?");
    for (const [heard, meant] of LEXICON) expect([corrected(meant), corrected(heard)]).toEqual([meant, meant]);
  });
  it("knows Q's own voice from a question, and noise from words", () => {
    const saying = "A holo is a packaged app that checks itself before it runs.";
    expect(echoes("a packaged app that checks itself", saying)).toBe(true);
    expect(echoes("Wait, what does content addressed mean?", saying)).toBe(false);
    expect(echoes("Okay", saying)).toBe(false);
    // Sharing Q's words is not echoing them: this is a question about what Q just said.
    expect(echoes("What is a holo?", saying)).toBe(false);
    expect(echoes("Is a holo an app that runs before it checks itself?", saying)).toBe(false);
    expect(meaningful("...")).toBe(false);
    expect(meaningful(" Hm? ")).toBe(true);
  });
});

describe("an answer as it is said aloud", () => {
  it("says the words and keeps the citations for the page", () => {
    expect(sayable("A **holo** (a packaged app) checks itself [1][2].")).toEqual({ text: "A holo (a packaged app) checks itself.", cites: [1, 2] });
    expect(sayable("Run `prism-code check`, then see [the docs](https://uor.foundation/docs) or <https://uor.foundation/x>.").text).toBe("Run prism-code check, then see the docs or.");
    expect(sayable("- one thing [3]\n- another").text).toBe("one thing another");
  });
  it("starts on the first clause that is long enough, then goes sentence by sentence", () => {
    const parts = splitter();
    expect(parts.push("A holo is a packaged app that checks itself")).toEqual([]);
    expect(parts.push(", so you can").map((s) => s.text)).toEqual(["A holo is a packaged app that checks itself,"]);
    expect(parts.push(" trust it [1]. It carries its own proofs, and its tests")).toMatchObject([{ text: "so you can trust it.", cites: [1] }]);
    expect(parts.push(" too [2]. Short.")).toMatchObject([{ text: "It carries its own proofs, and its tests too.", cites: [2] }]);
    expect(parts.end().map((s) => s.text)).toEqual(["Short."]);
  });
  it("waits for the white space after a full stop, so numbers and abbreviations are not cut", () => {
    expect(sayings("Version 0.11.2 is out, e.g. on npm. It is small.").map((s) => s.text)).toEqual(["Version 0.11.2 is out, e.g. on npm.", "It is small."]);
    const parts = splitter();
    expect(parts.push("It costs 3.")).toEqual([]);
    expect(parts.push("14 dollars today. ").map((s) => s.text)).toEqual(["It costs 3.14 dollars today."]);
  });
  it("never says code between fences, and says the same sentences however the words arrive", () => {
    const text = "Start a new app with one command [1].\n\n```\nnpx prism-code@latest init\n```\n\nThen run the check and the build [2].";
    const whole = sayings(text);
    expect(whole.map((s) => s.text)).toEqual(["Start a new app with one command.", "Then run the check and the build."]);
    expect(whole.map((s) => s.cites)).toEqual([[1], [2]]);
    const parts = splitter();
    const streamed = [...[...text].flatMap((character) => parts.push(character)), ...parts.end()];
    expect(streamed.map((s) => s.text)).toEqual(whole.map((s) => s.text));
    expect(last(whole)!.end).toBe(text.length);
  });
  it("says the claim level and the stage in plain words", () => {
    expect(Object.keys(CLOSING)).toEqual(["build", "some-true", "open"]);
    expect(reading(1)).toBe("One source. Reading.");
    expect(reading(6)).toBe("Six sources. Reading.");
  });
});

describe("what Q says is on the page as it is said", () => {
  it("counts the characters the page draws: a citation as its number, a link as its words, marks as nothing", () => {
    expect(shown("A holo checks itself.")).toBe(21);
    expect(shown("A **holo** checks itself [1].")).toBe("A holo checks itself 1.".length);
    expect(shown("See [the docs](https://uor.foundation/docs) and `prism-code`.")).toBe("See the docs and prism-code.".length);
    expect(shown("One.\n\n- first [2]\n- second")).toBe("One.".length + "first 2".length + "second".length);
    expect(shown("")).toBe(0);
  });
  it("gives each spoken stretch the place the page shows it at, in order, to the end of the answer", () => {
    const text = "A **holo** is a sealed app [1]. It checks itself again every time it loads [2].";
    const places = sayings(text).map((saying) => shown(text.slice(0, saying.end)));
    expect(places).toEqual([...places].sort((a, b) => a - b));
    expect(places[places.length - 1]).toBe(shown(text));
  });
  it("shows a stretch over the time it takes to say, and all of it once it is heard", () => {
    const fronts: (number | undefined)[] = [];
    const reveal = new Reveal((front) => fronts.push(front));
    // A clip: its length is known. Half way through, half of it is shown.
    reveal.begin(100, 10_000, 0);
    reveal.tick(5_000);
    expect(last(fronts)).toBe(50);
    reveal.tick(60_000);
    expect(last(fronts)).toBe(100);
    reveal.end(10_000);
    expect([last(fronts), reveal.front, reveal.pace]).toEqual([100, 100, 80]);
    // Speech: its length is not known, so it is paced, and the pace learns from how long it took.
    reveal.begin(200, undefined, 20_000);
    reveal.tick(20_000 + 50 * 80);
    expect(last(fronts)).toBe(150);
    reveal.end(20_000 + 100 * 120);
    expect(last(fronts)).toBe(200);
    expect(reveal.pace).toBeCloseTo(0.6 * 80 + 0.4 * 120, 5);
    // Never backwards, and never past what has been said.
    reveal.begin(260, undefined, 40_000);
    expect(last(fronts)).toBe(200);
    reveal.tick(40_000 + 1_000_000);
    expect(last(fronts)).toBe(260);
    // Nothing more to say: everything written is shown.
    reveal.done();
    expect(last(fronts)).toBeUndefined();
  });
  it("counts a stretch that was written before Q had a voice as shown", () => {
    const fronts: (number | undefined)[] = [];
    const reveal = new Reveal((front) => fronts.push(front));
    reveal.skip(40);
    reveal.begin(90, 1000, 0);
    expect(last(fronts)).toBe(40);
    reveal.done();
  });
  it("speaks by default, unless the browser asks to save data or the connection is a slow mobile one", () => {
    expect(audioByDefault({})).toBe(true);
    expect(audioByDefault({ effectiveType: "4g" })).toBe(true);
    expect(audioByDefault({ saveData: true, effectiveType: "4g" })).toBe(false);
    expect(audioByDefault({ effectiveType: "2g" })).toBe(false);
    expect(audioByDefault({ effectiveType: "slow-2g" })).toBe(false);
  });
});

describe("a conversation is named by what came before it", () => {
  const manifest = (): ManifestReply => ({ label: vectors.manifest.label, manifest: vectors.manifest.record, suggestions: [], answers: {}, limits: { question: 1000 } });
  const published = (question: string, after: string[] = [], change: Partial<WebAnswer> = {}): Published => {
    const answer = { ...vectors.answer.record, key: threadKey(labelOf, question, vectors.manifest.label, after), manifest: vectors.manifest.label, ...(after.length ? { after } : {}), ...change } as WebAnswer;
    return { label: labelOf(answer), answer };
  };
  const thread = (client: Partial<QClient>): Thread => ({ client: { api: "https://q.test", ...client } as QClient, labelOf, manifest: manifest(), answers: new Map(), said: [], kernel: () => undefined, now: () => 0 });
  const stream = (stages: Stage[]) => new Response(stages.map((stage) => `event: ${stage.event}\ndata: ${JSON.stringify(stage.data)}\n\n`).join(""));
  const turn = () => { const patches: Partial<Turn>[] = []; return { patches, update: (patch: Partial<Turn>) => { patches.push(patch); } }; };

  it("computes the keys Q's host computes, and never the plain key for a question with history", () => {
    for (const { question, after, key } of vectors.thread) expect(threadKey(labelOf, question, vectors.manifest.label, after)).toBe(key);
    const plain = vectors.thread[3];
    expect(plain.after).toEqual([]);
    expect(vectors.thread[0].key).not.toBe(plain.key);
    expect(labelOf(vectors.followUp.record)).toBe(vectors.followUp.label);
    expect(vectors.followUp.record.key).toBe(threadKey(labelOf, vectors.thread[0].question, vectors.followUp.record.manifest, vectors.followUp.record.after));
  });

  it("reads a known answer by its key, sends a new question with the keys before it, and builds on what was answered", async () => {
    const sent: { url: string; body?: string }[] = [];
    const first = published("What is a holo?");
    const follow = published("And how do I build one?", [first.answer.key]);
    const client = {
      lookup: async (key: string) => (key === first.answer.key ? first : undefined),
      request: (async (url: string, init?: RequestInit) => {
        sent.push({ url, body: init?.body as string });
        return stream([{ event: "queued", data: { ahead: 0 } }, { event: "decided", data: {} }, { event: "sources", data: { outcome: "answer", sources: follow.answer.sources } }, { event: "text", data: { delta: "You write " } }, { event: "text", data: { delta: "a model [1]." } }, { event: "answer", data: { ...follow, ms: 1, timings: {} } }]);
      }) as typeof fetch,
    };
    const talk = thread(client);
    const one = turn();
    expect(await converse(talk, "What is a holo?", one)).toBe(true);
    expect(last(one.patches)).toMatchObject({ phase: "done", path: "key" });
    expect(sent).toHaveLength(0);
    expect(talk.said).toEqual([first.answer.key]);

    const two = turn();
    const heard: string[] = [];
    let stages = "";
    expect(await converse(talk, "And how do I build one?", { ...two, looking: () => { stages += "L"; }, reading: (sources) => { stages += `R${sources.length}`; }, words: (delta) => heard.push(delta), answered: (_, verdict, streamed) => { stages += verdict.ok && streamed ? "A" : "?"; } })).toBe(true);
    expect(JSON.parse(sent[0].body!)).toEqual({ question: "And how do I build one?", register: "spoken", after: [first.answer.key] });
    expect(sent[0].url).toBe("https://q.test/ask");
    expect(heard.join("")).toBe("You write a model [1].");
    expect(stages).toBe(`LR${follow.answer.sources.length}A`);
    const done = last(two.patches)!;
    expect(done).toMatchObject({ phase: "done", path: "new" });
    expect(done.verdict!.checks.map((check) => check.name)).toContain("It builds on one earlier answer, each named by its address");
    expect(talk.said).toEqual([first.answer.key, follow.answer.key]);
    // Said again in the same conversation, it is in the page: nothing is sent.
    talk.said.pop();
    expect(await converse(talk, "and HOW do I build one?", turn())).toBe(true);
    expect(sent).toHaveLength(1);
  });

  it("looks a spoken question up under each way it may be written, before any words are sent", async () => {
    expect(spellings("What is a holo")).toEqual(["What is a holo", "What is a holo?"]);
    expect(spellings("What is a holo?")).toEqual(["What is a holo?", "What is a holo"]);
    expect(spellings("Tell me about holos. ")).toEqual(["Tell me about holos. ", "Tell me about holos", "Tell me about holos?"]);
    const known = published("What is a holo?");
    const asked: string[] = [];
    const talk = thread({ lookup: async (key: string) => { asked.push(key); return key === known.answer.key ? known : undefined; }, request: (async () => { throw new Error("nothing is sent"); }) as typeof fetch });
    const one = turn();
    expect(await converse(talk, "what is a holo", one)).toBe(true);
    expect(asked).toHaveLength(2);
    expect(last(one.patches)).toMatchObject({ phase: "done", path: "key" });
    expect(last(one.patches)!.verdict!.ok).toBe(true);
    expect(talk.said).toEqual([known.answer.key]);
    // And from the page the next time, whichever way it is written.
    talk.said.pop();
    expect(await converse(talk, "What is a holo.", turn())).toBe(true);
    expect(asked).toHaveLength(2);
  });

  it("offers the newest three answers, and takes the key from the ones the host admitted", async () => {
    const earlier = ["a", "b", "c", "d"].map((name) => threadKey(labelOf, name, vectors.manifest.label));
    const admitted = earlier.slice(2);
    const answer = published("Next?", admitted);
    let body = "";
    const talk = thread({ lookup: async () => undefined, request: (async (_: string, init?: RequestInit) => { body = init?.body as string; return stream([{ event: "answer", data: { ...answer, ms: 1, timings: {} } }]); }) as typeof fetch });
    talk.said.push(...earlier);
    const one = turn();
    expect(await converse(talk, "Next?", one)).toBe(true);
    expect(JSON.parse(body).after).toEqual(earlier.slice(-THREAD));
    expect(last(one.patches)!.verdict!.ok).toBe(true);
    expect(last(talk.said)).toBe(answer.answer.key);
  });

  it("fails an answer that builds on something this conversation never said, and does not build on it", async () => {
    const answer = published("Next?", [threadKey(labelOf, "someone else's question", vectors.manifest.label)]);
    const talk = thread({ lookup: async () => undefined, request: (async () => stream([{ event: "answer", data: { ...answer, ms: 1, timings: {} } }])) as typeof fetch });
    const one = turn();
    expect(await converse(talk, "Next?", one)).toBe(false);
    expect(last(one.patches)!.verdict!.ok).toBe(false);
    expect(talk.said).toEqual([]);
  });

  it("does not build on a refusal, an answer that used a tool, or a turn that was cut off", async () => {
    const dontKnow = published("What will Bitcoin cost?", [], { level: null, outcome: "not grounded", sources: [] });
    const withTool = published("What time is it?", [], { tools: 1 });
    const answers: Record<string, Published> = { "What will Bitcoin cost?": dontKnow, "What time is it?": withTool };
    const talk = thread({ lookup: async () => undefined, request: (async (_: string, init?: RequestInit) => stream([{ event: "answer", data: { ...answers[JSON.parse(init!.body as string).question], ms: 1, timings: {} } }])) as typeof fetch });
    expect(await converse(talk, "What will Bitcoin cost?", turn())).toBe(false);
    expect(await converse(talk, "What time is it?", turn())).toBe(false);
    expect(talk.answers.has(withTool.answer.key)).toBe(false);

    const stopped = new AbortController();
    const cut = thread({ lookup: async () => undefined, request: (async () => { stopped.abort(); throw new DOMException("aborted", "AbortError"); }) as typeof fetch });
    const one = turn();
    let ended = "";
    expect(await converse(cut, "Never mind", { ...one, ended: (text) => { ended = text; } }, stopped.signal)).toBe(false);
    expect([one.patches, ended, cut.said]).toEqual([[], "", []]);
  });

  it("says so when Q's host refuses or cannot be reached", async () => {
    const refused = thread({ lookup: async () => undefined, request: (async () => stream([{ event: "refused", data: { decision: "rate limited", text: "Rate limited: try again in a minute.", ms: 1 } }])) as typeof fetch });
    let said = "";
    expect(await converse(refused, "Again?", { ...turn(), ended: (text) => { said = text; } })).toBe(false);
    expect(said).toBe("Rate limited: try again in a minute.");
    const down = thread({ lookup: async () => { throw new Error("offline"); } });
    const one = turn();
    expect(await converse(down, "Hello?", { ...one, ended: (text) => { said = text; } })).toBe(false);
    expect([last(one.patches)!.phase, said]).toEqual(["failed", "Q could not be reached. Try again in a moment."]);
  });
});
