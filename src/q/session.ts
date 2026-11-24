// One question, from the moment it is asked to the checked answer. No DOM here, so the order of the
// three paths is tested: the answer already in the page, the answer read back by its key, a new answer.
import { questionKey, verify, type Decisions, type LabelOf, type ManifestReply, type Published, type QClient, type Source, type Verdict } from "./client";

/** How an answer was reached. */
export type Path = "page" | "key" | "new";

export interface Turn {
  question: string;
  phase: "thinking" | "speaking" | "done" | "refused" | "failed";
  /** What Q is doing, in words, for a reader who cannot see the orb. */
  status: string;
  text: string;
  sources: Source[];
  published?: Published;
  verdict?: Verdict;
  path?: Path;
  /** Milliseconds to the first thing Q's host said about this question, and to the whole answer. */
  firstMs?: number;
  ms?: number;
  /** While Q says the answer aloud: how many of its characters have been said, and so are shown. Absent, all of it is shown. */
  front?: number;
  /** What Q said after the answer, about how far it is established: shown because it was said. */
  closing?: string;
}

export interface Session {
  client: Pick<QClient, "lookup" | "ask" | "manifest">;
  labelOf: LabelOf;
  /** The manifest the keys are computed under. Replaced when Q's host answers under a newer one. */
  manifest: ManifestReply;
  /** Answers by question key: the ones that came with the manifest, and every one seen since. */
  answers: Map<string, Published>;
  /** The kernel, once it is open in this browser. */
  kernel(): Decisions | undefined;
  now(): number;
}

export const start = (question: string): Turn => ({ question, phase: "thinking", status: "Looking for this question", text: "", sources: [] });

/** Answer one question, giving each change to `update` as it happens. */
export async function ask(session: Session, question: string, update: (patch: Partial<Turn>) => void): Promise<void> {
  const began = session.now();
  const elapsed = () => Math.round(session.now() - began);
  let key = questionKey(session.labelOf, question, session.manifest.label);

  const finish = async (published: Published, path: Path) => {
    session.answers.set(key, published);
    const verdict = await verify(published, { key, manifest: session.manifest.label }, session.labelOf, session.kernel());
    update({ phase: "done", status: "Answered", text: published.answer.text, sources: published.answer.sources, published, verdict, path, ms: elapsed() });
  };

  try {
    // 1. Already in this page: no request at all.
    const here = session.answers.get(key);
    if (here) return await finish(here, "page");
    // 2. Asked before by anyone: one request that carries the key, not the question.
    const known = await session.client.lookup(key);
    if (known) return await finish(known, "key");
    // 3. New: the question goes to Q's host, and the answer's stages come back as they happen.
    let first: number | undefined;
    const seen = () => (first ??= elapsed());
    let text = "";
    let answered: Published | undefined;
    await session.client.ask(question, (stage) => {
      if (stage.event === "queued") update({ status: stage.data.ahead > 0 ? `Waiting: ${stage.data.ahead} ahead` : "Asking Q", firstMs: seen() });
      else if (stage.event === "decided") update({ status: "Finding sources", firstMs: seen() });
      else if (stage.event === "sources") update({ status: stage.data.sources.length ? `Reading ${stage.data.sources.length} ${stage.data.sources.length === 1 ? "source" : "sources"}` : "Nothing found to cite", sources: stage.data.sources });
      else if (stage.event === "text") update({ phase: "speaking", status: "Answering", text: (text += stage.data.delta) });
      else if (stage.event === "answer") answered = stage.data;
      else if (stage.event === "refused") update({ phase: "refused", status: "Not answered", text: stage.data.text || "Q does not answer that here.", ms: elapsed() });
      else if (stage.event === "failed") update({ phase: "failed", status: "Failed", text: stage.data.text, ms: elapsed() });
    });
    if (!answered) return;
    // Q's host may have moved to a newer manifest since this page read it: keys are computed under the new one from here on.
    if (answered.answer.manifest !== session.manifest.label) {
      session.manifest = await session.client.manifest();
      session.answers.clear();
      for (const [known, published] of Object.entries(session.manifest.answers)) session.answers.set(known, published);
      key = questionKey(session.labelOf, question, session.manifest.label);
    }
    // An answer that used a tool can differ next time, so it is shown and checked but not kept.
    const kept = answered.answer.tools === 0;
    await finish({ label: answered.label, answer: answered.answer }, "new");
    if (!kept) session.answers.delete(key);
  } catch {
    update({ phase: "failed", status: "Failed", text: "Q could not be reached. Try again in a moment.", ms: elapsed() });
  }
}
