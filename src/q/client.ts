// Q's web protocol as a browser speaks it (docs/web.md in UOR-Foundation/uor-discord-agent).
// No DOM and no React here: this file is the protocol, tested against the labels Q's host computes.

export type Level = "build" | "some-true" | "open";
export type SourceName = "community" | "website" | "github" | "discord";
export type Outcome = "answer" | "answer with notice" | "not grounded";
export type Band = "low" | "medium" | "high";

export interface Source { n: number; label: string; url: string; source: SourceName; level: Level; cited?: boolean }

/** uor-agent/web-answer/1: one answer, with no question and no author in it. */
export interface WebAnswer {
  type: "web-answer";
  schema: "uor-agent/web-answer/1";
  key: string;
  manifest: string;
  outcome: Outcome;
  band: Band;
  level: Level | null;
  text: string;
  decision: { app: string; answer: string; commit: string } | null;
  sources: Required<Source>[];
  tools: number;
  kernel: string;
  community: string;
}
export interface Published { label: string; answer: WebAnswer }

/** uor-agent/web-manifest/1: everything an answer depends on besides the question. */
export interface Manifest {
  type: "web-manifest";
  schema: "uor-agent/web-manifest/1";
  kernel: { holo: string; commit: string | null };
  community: { holo: string; commit: string };
  corpus: string;
  prompt: string;
  model: string;
  retrieval: { embedder: string; retrieve: number; medium: string; high: string };
}
export interface ManifestReply {
  label: string;
  manifest: Manifest;
  suggestions: { question: string; key: string }[];
  answers: Record<string, Published>;
  limits: { question: number };
}

/** Computes the BLAKE3 kappa label of a JSON record, as @uor-foundation/uor-addr does (JCS and NFC). */
export type LabelOf = (record: unknown) => string;

/** The part of @uor-foundation/uor-addr a label needs. */
export interface Addressing { kappa: { jsonAddress(input: Uint8Array): string } }

/** A labeller from the library Q's host labels with, however the caller loads it (addr.ts in a browser). */
export const labeller = async (load: () => Promise<Addressing>): Promise<LabelOf> => {
  const { kappa } = await load();
  return (record: unknown) => kappa.jsonAddress(new TextEncoder().encode(JSON.stringify(record)));
};

/** A question as its key reads it: the same words, whatever the case or spacing. Exactly what Q's host does. */
export const normalize = (text: string) => text.normalize("NFC").toLowerCase().replace(/\s+/g, " ").trim();

/** The question key: the label of a question and the manifest it is asked under. Computed here, with nothing sent. */
export const questionKey = (labelOf: LabelOf, question: string, manifestLabel: string) => labelOf({ type: "web-question", question: normalize(question), manifest: manifestLabel });

/** One stage of an answer, as Q's host sends it. */
export type Stage =
  | { event: "queued"; data: { ahead: number } }
  | { event: "decided"; data: Record<string, never> }
  | { event: "sources"; data: { outcome: Outcome; sources: Source[] } }
  | { event: "text"; data: { delta: string } }
  | { event: "answer"; data: Published & { ms: number; timings: Record<string, number> } }
  | { event: "refused"; data: { decision: string; text: string; ms: number } }
  | { event: "failed"; data: { text: string } };

/** The events of a server-sent stream, each whole: an event ends at a blank line, wherever the bytes were cut. */
export async function* events(body: AsyncIterable<Uint8Array>): AsyncGenerator<Stage> {
  const decoder = new TextDecoder();
  let buffer = "";
  for await (const bytes of body) {
    buffer += decoder.decode(bytes, { stream: true });
    for (let end = buffer.indexOf("\n\n"); end >= 0; end = buffer.indexOf("\n\n")) {
      const block = buffer.slice(0, end);
      buffer = buffer.slice(end + 2);
      const event = /^event: (.*)$/m.exec(block)?.[1];
      const data = /^data: (.*)$/m.exec(block)?.[1];
      if (event && data) yield { event, data: JSON.parse(data) } as Stage;
    }
  }
}

/** A response body as an async iterable of its chunks, in browsers that do not yet iterate a stream. */
async function* chunks(stream: ReadableStream<Uint8Array>): AsyncGenerator<Uint8Array> {
  const reader = stream.getReader();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } finally {
    reader.releaseLock();
  }
}

export class QClient {
  constructor(readonly api: string, readonly request: typeof fetch = (input, init) => fetch(input, init)) {}

  async manifest(): Promise<ManifestReply> {
    const response = await this.request(`${this.api}/manifest`);
    if (!response.ok) throw new Error(`Q's manifest: ${response.status}`);
    return (await response.json()) as ManifestReply;
  }

  /** The answer already computed for a question key, or undefined. Only the key is sent. */
  async lookup(key: string): Promise<Published | undefined> {
    const response = await this.request(`${this.api}/answer/${key}`);
    if (response.status === 404) return undefined;
    if (!response.ok) throw new Error(`Q's answer by key: ${response.status}`);
    return (await response.json()) as Published;
  }

  /** One public source as Q stores it, so its label can be recomputed here. */
  async item(label: string): Promise<Record<string, unknown> | undefined> {
    const response = await this.request(`${this.api}/item/${label}`);
    return response.ok ? ((await response.json()) as Record<string, unknown>) : undefined;
  }

  /** The kernel Q's host runs, as bytes, by its label. */
  async kernel(label: string): Promise<Uint8Array> {
    const response = await this.request(`${this.api}/kernel/${label}`);
    if (!response.ok) throw new Error(`Q's kernel: ${response.status}`);
    return new Uint8Array(await response.arrayBuffer());
  }

  /**
   * Ask a new question. Sent as text/plain, a simple request, so the browser sends no preflight before it.
   * Each stage is given to `on` as it arrives.
   */
  async ask(question: string, on: (stage: Stage) => void, signal?: AbortSignal): Promise<void> {
    const response = await this.request(`${this.api}/ask`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ question }), signal });
    if (!response.ok || !response.body) {
      const said = await response.json().catch(() => ({})) as { error?: string };
      return on({ event: "failed", data: { text: said.error ?? "Q could not be reached. Try again." } });
    }
    for await (const stage of events(chunks(response.body))) on(stage);
  }
}

/** The decisions of Q's kernel a browser can ask again. kernel.ts opens the real one. */
export interface Decisions {
  readonly label: string;
  namespace(source: SourceName): Promise<"public" | "private">;
  expose(namespace: "public" | "private", surface: "web"): Promise<"serve" | "withhold">;
  level(left: Level, right: Level): Promise<Level>;
  prefer(left: SourceName, right: SourceName): Promise<SourceName>;
  ground(band: Band, citations: number): Promise<Outcome>;
}

export interface Check { name: string; ok: boolean }
export interface Verdict { ok: boolean; checks: Check[]; decisions: number }

/**
 * Check an answer here, in the visitor's browser: its labels by recomputing them, and every decision in it
 * by asking the kernel again. What this cannot establish is that the model's sentences follow from the sources.
 */
export async function verify(published: Published, expected: { key: string; manifest: string }, labelOf: LabelOf, kernel?: Decisions): Promise<Verdict> {
  const { answer } = published;
  const checks: Check[] = [
    { name: "The answer has the address it was sent with", ok: labelOf(answer) === published.label },
    { name: "It answers this question, under this manifest", ok: answer.key === expected.key && answer.manifest === expected.manifest },
  ];
  let decisions = 0;
  if (kernel) {
    checks.push({ name: "It was decided by the kernel running in this browser", ok: answer.kernel === kernel.label });
    // Decisions 11 and 17: every source is of a kind the kernel serves on the website.
    let served = true;
    for (const source of answer.sources) {
      served &&= (await kernel.expose(await kernel.namespace(source.source), "web")) === "serve";
      decisions += 2;
    }
    checks.push({ name: answer.sources.length ? "Every source is one the kernel serves on the website" : "It cites nothing, so nothing is claimed", ok: served && (answer.sources.length > 0 || answer.level === null) });
    // Decision 8: the more trusted source comes first.
    let ordered = true;
    for (let i = 1; i < answer.sources.length; i++) {
      const [before, after] = [answer.sources[i - 1].source, answer.sources[i].source];
      if (before === after) continue;
      ordered &&= (await kernel.prefer(before, after)) === before;
      decisions++;
    }
    if (answer.sources.length > 1) checks.push({ name: "The sources are in the kernel's order of trust", ok: ordered });
    // Decision 7: the claim level is the weakest of the sources', and open at most once a tool was used.
    if (answer.level !== null && answer.sources.length) {
      let level = answer.sources[0].level;
      for (const source of answer.sources.slice(1)) { level = await kernel.level(level, source.level); decisions++; }
      if (answer.tools > 0) { level = await kernel.level(level, "open"); decisions++; }
      checks.push({ name: `The claim level, ${answer.level}, is what the kernel combines from the sources`, ok: level === answer.level });
    }
    // Decision 6: the grounding outcome for this band and this many sources. Sources that did not answer are not shown, so there is nothing to ask then.
    if (answer.level !== null || answer.outcome === "not grounded") {
      checks.push({ name: `The grounding decision, ${answer.outcome}, is the kernel's`, ok: (await kernel.ground(answer.band, answer.sources.length)) === answer.outcome });
      decisions++;
    }
  }
  return { ok: checks.every((check) => check.ok), checks, decisions };
}

/** Check a source: the item Q's host sends for a label must have that label. */
export const sourceMatches = (labelOf: LabelOf, item: Record<string, unknown>, label: string) => labelOf(item) === label;
