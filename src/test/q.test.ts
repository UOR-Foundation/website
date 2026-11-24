import { beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { agentsMarkdown, frontDoor, PAGES, wellKnownJson } from "@/agent/site";
import { blocks, spans } from "@/q/text";
import { events, labeller, normalize, questionKey, QClient, sourceMatches, verify, type LabelOf, type ManifestReply, type Published, type Stage, type WebAnswer } from "@/q/client";
import { fetchKernel, holoLabel, openKernel, type OpenKernel } from "@/q/kernel";
import { ask, start, type Session, type Turn } from "@/q/session";
import { FRONT, SPINNER, sweep, sweepMs } from "@/q/sweep";
import { ORB_LABEL, Q_FOR_AGENTS, qMarkdown } from "@/q/site";

const file = (path: string) => new Uint8Array(readFileSync(fileURLToPath(new URL(`../q/${path}`, import.meta.url))));
// Fixed inputs and the labels Q's host computes for them: host/test/fixtures/web-vectors.json in
// UOR-Foundation/q, copied byte for byte. A test there holds the file to the host's code.
const vectors = JSON.parse(new TextDecoder().decode(file("fixtures/web-vectors.json"))) as {
  manifest: { record: ManifestReply["manifest"]; label: string };
  questions: { question: string; normalized: string; key: string }[];
  answer: { record: WebAnswer; label: string };
};
// Q's kernel as built from the same commit as the vectors.
const HOLO = file("fixtures/q.holo");

let labelOf: LabelOf;
let kernel: OpenKernel;
beforeAll(async () => {
  labelOf = await labeller(() => import("@uor-foundation/uor-addr"));
  kernel = await openKernel(HOLO);
});

describe("the labels a browser computes are the ones Q's host computes", () => {
  it("names the manifest and an answer as the host does", () => {
    expect(labelOf(vectors.manifest.record)).toBe(vectors.manifest.label);
    expect(labelOf(vectors.answer.record)).toBe(vectors.answer.label);
  });
  it("normalizes a question and names it as the host does", () => {
    for (const { question, normalized, key } of vectors.questions) {
      expect(normalize(question)).toBe(normalized);
      expect(questionKey(labelOf, question, vectors.manifest.label)).toBe(key);
    }
    // Case and spacing are one question; so are two spellings of an accented letter. Other words are another.
    expect(vectors.questions[0].key).toBe(vectors.questions[1].key);
    expect(vectors.questions[2].key).toBe(vectors.questions[3].key);
    expect(vectors.questions[0].key).not.toBe(vectors.questions[2].key);
  });
  it("checks a source by recomputing its label", () => {
    const item = { type: "chunk", text: "a passage" };
    expect(sourceMatches(labelOf, item, labelOf(item))).toBe(true);
    expect(sourceMatches(labelOf, { ...item, text: "another passage" }, labelOf(item))).toBe(false);
  });
});

describe("Q's kernel runs here as it does on Q's host", () => {
  it("opens only with every example replayed, and is named by its bytes", () => {
    expect(kernel.vectors).toBe(190);
    expect(kernel.label).toBe(holoLabel(HOLO));
    expect(kernel.label).toMatch(/^blake3:[0-9a-f]{64}$/);
  });
  it("serves a public item on the website and withholds a private one", async () => {
    expect(await kernel.expose("public", "web")).toBe("serve");
    expect(await kernel.expose("private", "web")).toBe("withhold");
    expect(await kernel.namespace("discord")).toBe("private");
    expect(await kernel.namespace("website")).toBe("public");
  });
  it("answers the other decisions an answer is checked with", async () => {
    expect(await kernel.level("build", "open")).toBe("open");
    expect(await kernel.prefer("github", "community")).toBe("community");
    expect(await kernel.ground("high", 0)).toBe("not grounded");
    expect(await kernel.ground("high", 2)).toBe("answer");
  });
  it("refuses bytes that are not a holo, or not the one asked for", async () => {
    await expect(openKernel(HOLO.slice(0, 1000))).rejects.toThrow();
    const other = new Uint8Array(HOLO); other[other.length - 1] ^= 1;
    const refused = (async () => new Response(new Uint8Array(0), { status: 404 })) as unknown as typeof fetch;
    await expect(fetchKernel(kernel.label, "https://published.test/app.holo", async () => other, refused)).rejects.toThrow(/label/);
  });
  it("takes the published kernel when it has the label asked for, and Q's host's otherwise", async () => {
    const serving = (bytes: Uint8Array) => (async () => new Response(bytes as BodyInit)) as unknown as typeof fetch;
    const never = async () => { throw new Error("the host was asked"); };
    expect((await fetchKernel(kernel.label, "https://published.test/app.holo", never, serving(HOLO))).published).toBe(true);
    const older = new Uint8Array(HOLO); older[older.length - 1] ^= 1;
    const fromHost = await fetchKernel(kernel.label, "https://published.test/app.holo", async () => HOLO, serving(older));
    expect([fromHost.published, fromHost.kernel.label]).toEqual([false, kernel.label]);
  });
});

/** A published answer whose labels are right and whose kernel is the one opened here. */
const published = (change: Partial<WebAnswer> = {}): Published => {
  const answer = { ...vectors.answer.record, kernel: kernel.label, ...change };
  return { label: labelOf(answer), answer };
};
const expected = { key: vectors.answer.record.key, manifest: vectors.manifest.label };
const failed = async (p: Published) => (await verify(p, expected, labelOf, kernel)).checks.filter((c) => !c.ok).map((c) => c.name);

describe("an answer is checked in the browser", () => {
  it("passes when its labels are right and every decision in it is the kernel's", async () => {
    const verdict = await verify(published(), expected, labelOf, kernel);
    expect(verdict.checks.filter((c) => !c.ok)).toEqual([]);
    expect(verdict.ok).toBe(true);
    // Two sources: namespace and exposure for each, their order, their combined level, the grounding.
    expect(verdict.decisions).toBe(7);
  });
  it("without a kernel, checks the addresses only", async () => {
    const verdict = await verify(published(), expected, labelOf);
    expect([verdict.ok, verdict.decisions, verdict.checks.length]).toEqual([true, 0, 2]);
  });
  it("fails for an answer altered after it was labelled, or sent for another question", async () => {
    const sent = published();
    expect(await failed({ label: sent.label, answer: { ...sent.answer, text: "Another answer." } })).toEqual(["The answer has the address it was sent with"]);
    expect((await verify(sent, { ...expected, key: vectors.questions[2].key }, labelOf, kernel)).ok).toBe(false);
  });
  it("fails for a source from Discord: the kernel serves none on the website", async () => {
    const [first, second] = vectors.answer.record.sources;
    expect(await failed(published({ sources: [first, { ...second, source: "discord" }] }))).toContain("Every source is one the kernel serves on the website");
  });
  it("fails for a claim level stronger than the sources', sources out of order, or another grounding", async () => {
    expect(await failed(published({ level: "build" }))).toEqual(["The claim level, build, is what the kernel combines from the sources"]);
    const [website, github] = vectors.answer.record.sources;
    expect(await failed(published({ sources: [github, website] }))).toEqual(["The sources are in the kernel's order of trust"]);
    expect(await failed(published({ outcome: "not grounded" }))).toEqual(["The grounding decision, not grounded, is the kernel's"]);
    expect(await failed(published({ kernel: vectors.manifest.record.kernel.holo }))).toEqual(["It was decided by the kernel running in this browser"]);
  });
  it("passes a refusal, which claims nothing and cites nothing", async () => {
    const refusal = published({ outcome: "not grounded", band: "low", level: null, sources: [], text: "I don't know." });
    expect((await verify(refusal, expected, labelOf, kernel)).ok).toBe(true);
  });
});

describe("the events of an answer arrive whole, however the bytes are cut", () => {
  it("reads each event at its blank line", async () => {
    const text = 'event: decided\ndata: {}\n\nevent: text\ndata: {"delta":"A holo é"}\n\nevent: text\ndata: {"delta":" is an app."}\n\n';
    const bytes = new TextEncoder().encode(text);
    for (const size of [1, 7, bytes.length]) {
      const cut = async function* () { for (let at = 0; at < bytes.length; at += size) yield bytes.slice(at, at + size); };
      const seen: Stage[] = [];
      for await (const stage of events(cut())) seen.push(stage);
      expect(seen.map((s) => s.event)).toEqual(["decided", "text", "text"]);
      expect(seen.flatMap((s) => (s.event === "text" ? [s.data.delta] : [])).join("")).toBe("A holo é is an app.");
    }
  });
});

/** Q's host, as far as one question needs it: what it knows by key, and the stages it sends for a new question. */
function host(stages: Stage[], knownByKey: Record<string, Published> = {}) {
  const calls: string[] = [];
  const manifest: ManifestReply = { label: vectors.manifest.label, manifest: vectors.manifest.record, suggestions: [], answers: {}, limits: { question: 1000 } };
  const client: Session["client"] = {
    lookup: async (key) => { calls.push(`lookup ${key}`); return knownByKey[key]; },
    ask: async (question, on) => { calls.push(`ask ${question}`); for (const stage of stages) on(stage); },
    manifest: async () => { calls.push("manifest"); return manifest; },
  };
  let clock = 0;
  const session: Session = { client, labelOf, manifest, answers: new Map(), kernel: () => kernel, now: () => (clock += 10) };
  return { session, calls };
}
const run = async (session: Session, question: string) => {
  let turn: Turn = start(question);
  const phases: string[] = [];
  await ask(session, question, (patch) => { turn = { ...turn, ...patch }; phases.push(`${turn.phase}: ${turn.status}`); });
  return { turn, phases };
};

describe("one question takes the shortest path to its answer", () => {
  const question = vectors.questions[0].question;
  const key = vectors.questions[0].key;

  it("a new question is asked, shown as it is written, then checked and kept", async () => {
    const answer = published();
    const { session, calls } = host([
      { event: "queued", data: { ahead: 0 } }, { event: "decided", data: {} },
      { event: "sources", data: { outcome: "answer", sources: answer.answer.sources } },
      { event: "text", data: { delta: "A **holo** " } }, { event: "text", data: { delta: "is a packaged app" } },
      { event: "answer", data: { ...answer, ms: 9000, timings: {} } },
    ]);
    const { turn, phases } = await run(session, question);
    expect(calls).toEqual([`lookup ${key}`, `ask ${question}`]);
    expect(phases).toEqual(["thinking: Asking Q", "thinking: Finding sources", "thinking: Reading 2 sources", "speaking: Answering", "speaking: Answering", "done: Answered"]);
    expect([turn.path, turn.text, turn.verdict?.ok, turn.firstMs !== undefined]).toEqual(["new", answer.answer.text, true, true]);
    // Asked again, with other case and spacing: answered from this page, with no request at all.
    const again = await run(session, vectors.questions[1].question);
    expect(calls.length).toBe(2);
    expect([again.turn.path, again.turn.text, again.phases]).toEqual(["page", answer.answer.text, ["done: Answered"]]);
  });
  it("a question asked before is read back by its key: the question itself is never sent", async () => {
    const { session, calls } = host([], { [key]: published() });
    const { turn } = await run(session, question);
    expect(calls).toEqual([`lookup ${key}`]);
    expect([turn.path, turn.phase, turn.verdict?.ok]).toEqual(["key", "done", true]);
  });
  it("an answer the kernel refuses, or a failure, is said plainly and not kept", async () => {
    const limited = host([{ event: "queued", data: { ahead: 2 } }, { event: "refused", data: { decision: "rate limited", text: "Rate limited: try again in a minute.", ms: 3 } }]);
    const refused = await run(limited.session, question);
    expect([refused.turn.phase, refused.turn.text, refused.phases[0]]).toEqual(["refused", "Rate limited: try again in a minute.", "thinking: Waiting: 2 ahead"]);
    expect(limited.session.answers.size).toBe(0);
    const down = host([]);
    down.session.client.lookup = async () => { throw new Error("offline"); };
    expect((await run(down.session, question)).turn.phase).toBe("failed");
  });
  it("an answer that used a tool is shown and checked, but asked again next time", async () => {
    const withTool = published({ tools: 1 });
    const { session, calls } = host([{ event: "answer", data: { ...withTool, ms: 1, timings: {} } }]);
    expect((await run(session, question)).turn.verdict?.ok).toBe(true);
    await run(session, question);
    expect(calls.filter((c) => c.startsWith("ask"))).toHaveLength(2);
  });
  it("when Q's host has moved to a newer manifest, the page reads it and keys by it from then on", async () => {
    const newer = { ...vectors.manifest.record, model: "another-model" };
    const newerLabel = labelOf(newer);
    const answer = published({ manifest: newerLabel, key: questionKey(labelOf, question, newerLabel) });
    const { session, calls } = host([{ event: "answer", data: { ...answer, ms: 1, timings: {} } }]);
    session.client.manifest = async () => { calls.push("manifest"); return { ...session.manifest, label: newerLabel, manifest: newer }; };
    const { turn } = await run(session, question);
    expect(calls).toEqual([`lookup ${key}`, `ask ${question}`, "manifest"]);
    expect([turn.verdict?.ok, session.manifest.label, session.answers.has(answer.answer.key)]).toEqual([true, newerLabel, true]);
  });
});

describe("Q's client speaks the host's routes", () => {
  it("asks with a simple request, reads an answer by key, and treats 404 as not known", async () => {
    const seen: { url: string; method: string; type: string | null; body: string | null }[] = [];
    const answer = published();
    const fake = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      seen.push({ url, method: init?.method ?? "GET", type: new Headers(init?.headers).get("content-type"), body: typeof init?.body === "string" ? init.body : null });
      if (url.endsWith("/ask")) return new Response('event: decided\ndata: {}\n\n', { headers: { "content-type": "text/event-stream" } });
      if (url.endsWith(`/answer/${answer.answer.key}`)) return Response.json(answer);
      return Response.json({ error: "no" }, { status: 404 });
    }) as typeof fetch;
    const client = new QClient("https://q.test", fake);
    expect(await client.lookup(answer.answer.key)).toEqual(answer);
    expect(await client.lookup(vectors.questions[2].key)).toBeUndefined();
    const stages: Stage[] = [];
    await client.ask("What is a holo?", (stage) => stages.push(stage));
    expect(stages).toEqual([{ event: "decided", data: {} }]);
    // text/plain needs no preflight: the first question costs one round trip, not two.
    expect(seen[seen.length - 1]).toEqual({ url: "https://q.test/ask", method: "POST", type: "text/plain", body: '{"question":"What is a holo?"}' });
    expect(seen[0].url).toBe(`https://q.test/answer/${answer.answer.key}`);
  });
});

describe("an answer is drawn as text, never as markup", () => {
  it("reads paragraphs, lists and code, closed or still being written", () => {
    expect(blocks("First.\nStill first.\n\n- one\n- two\n\n```\nnpx prism-code@latest init\n```\nLast.")).toEqual([
      { kind: "paragraph", text: "First.\nStill first." }, { kind: "list", items: ["one", "two"] },
      { kind: "code", text: "npx prism-code@latest init" }, { kind: "paragraph", text: "Last." },
    ]);
    expect(blocks("Run:\n```\nnpx prism")).toEqual([{ kind: "paragraph", text: "Run:" }, { kind: "code", text: "npx prism" }]);
  });
  it("reads bold, code, citations and http links, and leaves everything else as words", () => {
    expect(spans("A **holo** is built by `prism-code` [1][2], see https://uor.foundation/docs/.")).toEqual([
      { kind: "text", text: "A " }, { kind: "bold", text: "holo" }, { kind: "text", text: " is built by " }, { kind: "code", text: "prism-code" },
      { kind: "text", text: " " }, { kind: "cite", n: 1 }, { kind: "cite", n: 2 }, { kind: "text", text: ", see " },
      { kind: "link", text: "https://uor.foundation/docs/", href: "https://uor.foundation/docs/" }, { kind: "text", text: "." },
    ]);
    // The Foundation's pages link to each other by path: that is a page of this site, and nothing else is a link.
    expect(spans("Read [About](/about.md).")).toEqual([{ kind: "text", text: "Read " }, { kind: "link", text: "About", href: "https://uor.foundation/about.md" }, { kind: "text", text: "." }]);
    const hostile = '<img src=x onerror=alert(1)> [click](javascript:alert(1)) <script>alert(1)</script>';
    expect(spans(hostile)).toEqual([{ kind: "text", text: hostile }]);
  });
});

describe("braille is how Q moves", () => {
  const cell = () => "#";
  it("a sweep shows what it has passed, codes what is under it, and holds the rest in place", () => {
    const text = "A holo is a packaged app.";
    expect(sweep(text, 0, 0, cell)).toEqual({ shown: "", coded: "", hidden: text });
    expect(sweep(text, 0, 6, cell)).toEqual({ shown: "", coded: "# ####", hidden: " is a packaged app." });
    expect(sweep(text, 0, 20, cell)).toEqual({ shown: "A holo ", coded: "## # ########", hidden: " app." });
    expect(sweep(text, 0, text.length + FRONT, cell)).toEqual({ shown: text, coded: "", hidden: "" });
    // Whatever the front, the three parts are the text's length: nothing on the page moves.
    for (let front = 0; front <= text.length + FRONT; front++) {
      const { shown, coded, hidden } = sweep(text, 0, front, cell);
      expect(shown.length + coded.length + hidden.length).toBe(text.length);
    }
  });
  it("one sweep crosses every run of an answer in order", () => {
    // The second run starts where the first ended: the front reaches it only after passing the first.
    expect(sweep("second", 10, 8, cell)).toEqual({ shown: "", coded: "", hidden: "second" });
    expect(sweep("second", 10, 13, cell)).toEqual({ shown: "", coded: "###", hidden: "ond" });
  });
  it("the loader is eight braille cells, and a sweep is never slow", () => {
    expect([...SPINNER]).toHaveLength(8);
    expect([...SPINNER].every((c) => c >= "⠀" && c <= "⣿")).toBe(true);
    expect(sweepMs(40)).toBeLessThan(sweepMs(1200));
    expect(sweepMs(100000)).toBe(610);
  });
});

describe("Q on the site", () => {
  it("has a page and a Markdown twin", () => {
    expect(PAGES.find((p) => p.path === "/q/")?.md).toBe("/q.md");
    expect(qMarkdown()).toMatch(/^# Ask Q\n/);
  });
  it("tells another agent how to ask, the same way in every file an agent starts from", () => {
    const files = [qMarkdown(), agentsMarkdown(), frontDoor("# D\n", "- x")];
    // One request that any fetch tool can make, at Q's own address.
    for (const text of files) expect(text).toContain("GET https://q.uor.foundation/ask?q=");
    for (const text of files.slice(0, 2)) {
      expect(text).toContain(Q_FOR_AGENTS.mcp);
      expect(text).toContain(Q_FOR_AGENTS.stored);
      expect(text).toContain(Q_FOR_AGENTS.manual);
    }
    const q = JSON.parse(wellKnownJson()).q;
    expect(q.ask).toMatchObject({ method: "GET", url: "https://q.uor.foundation/ask?q={question}", auth: "none" });
    expect(q.mcp).toMatchObject({ url: "https://q.uor.foundation/mcp", transport: "streamable-http", auth: "none" });
    expect(q.mcp.tools).toContain("ask");
    // The example is a question Q suggests, so its answer is already computed.
    expect(decodeURIComponent(new URL(q.ask.example).searchParams.get("q")!)).toBe("What is a holo?");
  });
  it("draws the orb with Hologram OS's renderer, byte for byte", () => {
    expect(holoLabel(file("holo-orb.js"))).toBe(ORB_LABEL);
  });
});
