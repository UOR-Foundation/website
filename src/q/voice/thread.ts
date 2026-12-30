// A spoken conversation with Q's host (docs/web.md in UOR-Foundation/q). Two things differ from a
// typed question. The answer is asked for in the spoken register, which has its own manifest, so a
// spoken answer and a written one never share a key. And a follow-up names the earlier answers it
// builds on by their keys: the host reads their words from its own store, never from this page,
// and the follow-up's key covers them, so an answer with history is still a function of its key
// and is never found under the key of the question alone.
import { events, normalize, verify, type Decisions, type LabelOf, type ManifestReply, type Published, type QClient, type Source, type Stage, type Verdict, type WebAnswer } from "../client";
import type { Path, Turn } from "../session";

/** An answer that came after others names them, oldest first. Absent when it stands alone. */
export type ThreadAnswer = WebAnswer & { after?: string[] };

/** How many earlier answers a follow-up may build on. Q's kernel admits the newest three. */
export const THREAD = 3;

/** The key of a question asked after these answers. With none, it is the plain question key. */
export const threadKey = (labelOf: LabelOf, question: string, manifestLabel: string, after: readonly string[] = []): string =>
  labelOf(after.length ? { type: "web-question", question: normalize(question), manifest: manifestLabel, after: [...after] } : { type: "web-question", question: normalize(question), manifest: manifestLabel });

/**
 * A spoken question as it may have been written. A recognizer ends the same words with a question
 * mark one time and nothing the next, and each spelling is another key. Each is only a key to look
 * up: nothing is asked of the model, and no words are sent, until none of them is known.
 */
export const spellings = (question: string): string[] => {
  const bare = question.replace(/[\s.?!\u2026]+$/u, "");
  return [...new Set([question, bare, `${bare}?`])].filter(Boolean);
};

/** The manifest of the spoken register, with its suggested questions and their answers. */
export async function spokenManifest(client: QClient): Promise<ManifestReply> {
  const response = await client.request(`${client.api}/manifest?register=spoken`);
  if (!response.ok) throw new Error(`Q's spoken manifest: ${response.status}`);
  return (await response.json()) as ManifestReply;
}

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

/** Ask aloud. Sent as text/plain, as every question is, so the browser sends no preflight. Aborting ends the host's work on it. */
export async function askSpoken(client: QClient, question: string, after: readonly string[], on: (stage: Stage) => void, signal?: AbortSignal): Promise<void> {
  const response = await client.request(`${client.api}/ask`, { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ question, register: "spoken", ...(after.length ? { after: [...after] } : {}) }), signal });
  if (!response.ok || !response.body) {
    const said = (await response.json().catch(() => ({}))) as { error?: string };
    return on({ event: "failed", data: { text: said.error ?? "Q could not be reached. Try again." } });
  }
  for await (const stage of events(chunks(response.body))) on(stage);
}

export interface Thread {
  client: QClient;
  labelOf: LabelOf;
  /** The spoken manifest. Replaced when Q's host answers under a newer one. */
  manifest: ManifestReply;
  /** Answers by key: those that came with the manifest, and every one heard since. */
  answers: Map<string, Published>;
  /** The keys of this conversation's answers, oldest first: what a follow-up may build on. */
  said: string[];
  kernel(): Decisions | undefined;
  now(): number;
}

/** What one spoken turn reports as it happens, beyond what the page shows of a turn. */
export interface Spoken {
  /** The answer's stages, for the page: the same patches a typed question gives. */
  update(patch: Partial<Turn>): void;
  /** Q's host has taken the question: sources are being looked for. */
  looking?(): void;
  /** The sources are found; the answer is being written. */
  reading?(sources: Source[]): void;
  /** The next words of the answer. Never a word the host could still take back. */
  words?(delta: string): void;
  /** The whole answer, checked. `streamed` says whether its words already came through `words`. */
  answered?(published: Published, verdict: Verdict, streamed: boolean): void;
  /** Not answered: refused, failed, or stopped. */
  ended?(text: string): void;
}

/**
 * One spoken question, from the words to the checked answer. The same three paths as a typed one:
 * already in this page, read back by its key, or newly written. Resolves to true when the answer
 * joined the conversation, so the next question may build on it.
 */
export async function converse(thread: Thread, question: string, spoken: Spoken, signal?: AbortSignal): Promise<boolean> {
  const began = thread.now();
  const elapsed = () => Math.round(thread.now() - began);
  const after = thread.said.slice(-THREAD);
  let key = threadKey(thread.labelOf, question, thread.manifest.label, after);

  const finish = async (published: Published, path: Path, streamed: boolean, asked: string = question): Promise<boolean> => {
    const answer = published.answer as ThreadAnswer;
    // The host says which earlier answers it admitted; the key is recomputed from exactly those,
    // and they must be among the ones this page offered.
    const admitted = answer.after ?? [];
    key = threadKey(thread.labelOf, asked, answer.manifest, admitted);
    const verdict = await verify(published, { key, manifest: thread.manifest.label }, thread.labelOf, thread.kernel());
    if (!admitted.every((earlier) => after.includes(earlier))) {
      verdict.checks.push({ name: "It builds only on answers from this conversation", ok: false });
      verdict.ok = false;
    } else if (admitted.length) verdict.checks.push({ name: `It builds on ${admitted.length === 1 ? "one earlier answer" : `${admitted.length} earlier answers`}, each named by its address`, ok: true });
    const kept = answer.tools === 0;
    if (kept) thread.answers.set(key, published);
    spoken.update({ phase: "done", status: "Answered", text: answer.text, sources: answer.sources, published, verdict, path, ms: elapsed() });
    spoken.answered?.(published, verdict, streamed);
    // Only an answer, with a claim level and no tool, is something to build on.
    const joins = kept && answer.level !== null && verdict.ok;
    if (joins) thread.said.push(key);
    return joins;
  };

  try {
    const written = spellings(question).map((spelling) => ({ spelling, key: threadKey(thread.labelOf, spelling, thread.manifest.label, after) }));
    const here = written.find((one) => thread.answers.has(one.key));
    if (here) return await finish(thread.answers.get(here.key)!, "page", false, here.spelling);
    const found = await Promise.all(written.map((one) => thread.client.lookup(one.key)));
    if (signal?.aborted) return false;
    const known = found.findIndex((answer) => answer !== undefined);
    if (known >= 0) return await finish(found[known]!, "key", false, written[known].spelling);

    let first: number | undefined;
    const seen = () => (first ??= elapsed());
    let text = "";
    let answered: Published | undefined;
    let ended = false;
    await askSpoken(thread.client, question, after, (stage) => {
      if (stage.event === "queued") spoken.update({ status: stage.data.ahead > 0 ? `Waiting: ${stage.data.ahead} ahead` : "Asking Q", firstMs: seen() });
      else if (stage.event === "decided") { spoken.update({ status: "Finding sources", firstMs: seen() }); spoken.looking?.(); }
      else if (stage.event === "sources") {
        spoken.update({ status: stage.data.sources.length ? `Reading ${stage.data.sources.length} ${stage.data.sources.length === 1 ? "source" : "sources"}` : "Nothing found to cite", sources: stage.data.sources });
        if (stage.data.sources.length) spoken.reading?.(stage.data.sources);
      } else if (stage.event === "text") { spoken.update({ phase: "speaking", status: "Answering", text: (text += stage.data.delta) }); spoken.words?.(stage.data.delta); }
      else if (stage.event === "answer") answered = stage.data;
      else if (stage.event === "refused") { ended = true; const said = stage.data.text || "Q does not answer that here."; spoken.update({ phase: "refused", status: "Not answered", text: said, ms: elapsed() }); spoken.ended?.(said); }
      else if (stage.event === "failed") { ended = true; spoken.update({ phase: "failed", status: "Failed", text: stage.data.text, ms: elapsed() }); spoken.ended?.(stage.data.text); }
    }, signal);
    if (!answered) {
      // The stream closed with neither an answer nor a reason: the connection was lost.
      if (!ended && !signal?.aborted) throw new Error("the stream ended early");
      return false;
    }
    if (answered.answer.manifest !== thread.manifest.label) {
      thread.manifest = await spokenManifest(thread.client);
      thread.answers.clear();
      for (const [known, published] of Object.entries(thread.manifest.answers)) thread.answers.set(known, published);
      // Earlier answers were made under the old manifest; the host no longer reads them back.
      thread.said.length = 0;
    }
    return await finish({ label: answered.label, answer: answered.answer }, "new", text.length > 0);
  } catch {
    if (signal?.aborted) return false;
    const said = "Q could not be reached. Try again in a moment.";
    spoken.update({ phase: "failed", status: "Failed", text: said, ms: elapsed() });
    spoken.ended?.(said);
    return false;
  }
}
