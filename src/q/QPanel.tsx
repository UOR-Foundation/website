import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Check, ChevronDown, CircleAlert } from "lucide-react";
import { DISCORD_URL } from "@/site/links";
import AnswerText from "./AnswerText";
import QOrb, { type OrbMode } from "./QOrb";
import { labeller, QClient, sourceMatches, type LabelOf, type Level, type Source } from "./client";
import { loadAddressing } from "./addr";
import { fetchKernel, type FetchedKernel } from "./kernel";
import { ask, start, type Path, type Session, type Turn } from "./session";
import { Q_API, Q_CHECK_LIMIT, Q_HOLO_URL, Q_PRIVACY, Q_REPOSITORY } from "./site";

const LEVELS: Record<Level, string> = {
  build: "proved in this project",
  "some-true": "reproduced from a named authority",
  open: "said or measured, not established",
};
const PATHS: Record<Path, string> = {
  page: "already in this page",
  key: "read back by its address; your words were not sent",
  new: "newly written",
};
const seconds = (ms: number) => (ms < 10 ? "under 0.01 s" : `${(ms / 1000).toFixed(ms < 1000 ? 2 : 1)} s`);
const short = (label: string) => `${label.slice(0, 15)}…`;
const where = (url: string) => { try { const u = new URL(url); return u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, ""); } catch { return url; } };

type Ready = { state: "ready"; session: Session } | { state: "loading" } | { state: "down" };
type KernelState = FetchedKernel | "loading" | "failed";

/** One source: where it is, what kind of claim it carries, and its passage on request, checked by its address. */
function SourceRow({ source, client, labelOf }: { source: Source; client: QClient; labelOf: LabelOf }) {
  const [passage, setPassage] = useState<{ text: string; ok: boolean } | "loading" | "missing" | null>(null);
  const open = async () => {
    if (passage) return setPassage(null);
    setPassage("loading");
    const item = await client.item(source.label).catch(() => undefined);
    setPassage(item ? { text: String(item.text ?? ""), ok: sourceMatches(labelOf, item, source.label) } : "missing");
  };
  return (
    <li className={source.cited === false ? "opacity-60" : ""}>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="font-mono text-xs text-[hsl(var(--fd-dim))]">{source.n}</span>
        <a href={source.url} target="_blank" rel="noreferrer" className="min-w-0 break-all underline decoration-[hsl(var(--fd-line-strong))] underline-offset-4 hover:decoration-[hsl(var(--fd-fg))]">{where(source.url)}</a>
        <span className="text-[hsl(var(--fd-dim))]" title={LEVELS[source.level]}>{source.source} · {source.level}</span>
        <button type="button" onClick={open} aria-expanded={passage !== null} className="font-mono text-xs text-[hsl(var(--fd-dim))] underline-offset-4 hover:text-[hsl(var(--fd-fg))] hover:underline" title="Show the passage and check its address">{short(source.label)}</button>
      </div>
      {passage === "loading" && <p className="mt-2 text-[hsl(var(--fd-dim))]">Reading the passage…</p>}
      {passage === "missing" && <p className="mt-2 text-[hsl(var(--fd-dim))]">Q no longer serves this passage.</p>}
      {passage && typeof passage === "object" && (
        <div className="mt-2 rounded-xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] p-4">
          <p className="mb-2 flex items-center gap-1.5 text-[hsl(var(--fd-dim))]">{passage.ok ? <Check className="h-3.5 w-3.5" aria-hidden /> : <CircleAlert className="h-3.5 w-3.5" aria-hidden />}{passage.ok ? "This passage has exactly the address the answer cites." : "This passage does not have the address the answer cites."}</p>
          <p className="max-h-56 overflow-y-auto whitespace-pre-line text-[hsl(var(--fd-fg)/0.85)]">{passage.text}</p>
        </div>
      )}
    </li>
  );
}

function TurnView({ turn, client, labelOf, kernel, latest }: { turn: Turn; client: QClient; labelOf: LabelOf; kernel: KernelState; latest: boolean }) {
  const [checks, setChecks] = useState(false);
  const answer = turn.published?.answer;
  const working = turn.phase === "thinking" || turn.phase === "speaking";
  return (
    <article className="border-t border-[hsl(var(--fd-line))] pt-6 first:border-t-0 first:pt-0">
      <h3 className="fd-head text-xl font-medium text-[hsl(var(--fd-fg))]">{turn.question}</h3>
      <div className="mt-4" aria-live={latest ? "polite" : "off"} aria-busy={working}>
        {turn.text ? <AnswerText text={turn.text} sources={turn.sources} /> : <p className="text-[hsl(var(--fd-dim))]">{turn.status}…</p>}
        {turn.text && working && <p className="mt-3 text-sm text-[hsl(var(--fd-dim))]">{turn.status}…</p>}
      </div>
      {answer?.outcome === "answer with notice" && answer.level !== null && <p className="mt-4 text-sm italic text-[hsl(var(--fd-dim))]">Low confidence: the sources only partly match the question.</p>}
      {answer?.decision && <p className="mt-4 text-sm text-[hsl(var(--fd-dim))]">Decision: {answer.decision.app} → {answer.decision.answer}, proved in {answer.decision.commit.slice(0, 7)} of UOR-Foundation/community. The inputs are Q's reading of your question.</p>}
      {turn.sources.length > 0 && (
        <ol className="mt-5 space-y-2 text-sm">
          {turn.sources.map((source) => <SourceRow key={source.label} source={source} client={client} labelOf={labelOf} />)}
        </ol>
      )}
      {turn.phase === "done" && answer && (
        <div className="mt-5 space-y-1.5 text-sm text-[hsl(var(--fd-dim))]">
          <p>
            {answer.level && <><span title={LEVELS[answer.level]}>Claim level: {answer.level} ({LEVELS[answer.level]})</span> · </>}
            {turn.ms !== undefined && <>{seconds(turn.ms)}, {PATHS[turn.path ?? "new"]}</>}
          </p>
          {turn.verdict && (
            <div>
              <button type="button" onClick={() => setChecks(!checks)} aria-expanded={checks} className="inline-flex items-center gap-1.5 hover:text-[hsl(var(--fd-fg))]">
                {turn.verdict.ok ? <Check className="h-3.5 w-3.5" aria-hidden /> : <CircleAlert className="h-3.5 w-3.5" aria-hidden />}
                {turn.verdict.ok ? "Checked in your browser" : "A check failed in your browser"}
                {turn.verdict.decisions > 0 ? `: ${turn.verdict.decisions} ${turn.verdict.decisions === 1 ? "decision" : "decisions"} asked again of Q's kernel` : kernel === "loading" ? ": addresses only, the kernel is still loading" : ": addresses only, the kernel could not be loaded"}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${checks ? "rotate-180" : ""}`} aria-hidden />
              </button>
              {checks && (
                <ul className="mt-2 space-y-1 pl-5">
                  {turn.verdict.checks.map((check) => <li key={check.name} className="flex items-start gap-1.5">{check.ok ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden /> : <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />}<span>{check.name}{check.ok ? "" : ": no"}</span></li>)}
                  <li className="pt-1">{Q_CHECK_LIMIT}</li>
                  {typeof kernel === "object" && <li className="font-mono text-xs">kernel {short(kernel.kernel.label)} · {kernel.kernel.vectors} examples replayed here · {kernel.published ? "the bytes Q's repository publishes" : "not the published kernel: a preview or a rollout"}</li>}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/** Q: the orb, the question box and the answers. The same component fills the /q/ page and the corner panel. */
export default function QPanel({ compact = false, autoFocus = false }: { compact?: boolean; autoFocus?: boolean }) {
  const client = useMemo(() => new QClient(Q_API), []);
  const [ready, setReady] = useState<Ready>({ state: "loading" });
  const [labelOf, setLabelOf] = useState<LabelOf | null>(null);
  const [kernel, setKernel] = useState<KernelState>("loading");
  const kernelRef = useRef<KernelState>("loading");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [pulse, setPulse] = useState(0);
  const box = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  // The manifest and the labeller first: with them a question can be named. The kernel follows in the background.
  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const [manifest, label] = await Promise.all([client.manifest(), labeller(loadAddressing)]);
        if (gone) return;
        const session: Session = { client, labelOf: label, manifest, answers: new Map(Object.entries(manifest.answers)), kernel: () => (typeof kernelRef.current === "object" ? kernelRef.current.kernel : undefined), now: () => performance.now() };
        setLabelOf(() => label);
        setReady({ state: "ready", session });
        try {
          const opened = await fetchKernel(manifest.manifest.kernel.holo, Q_HOLO_URL, (wanted) => client.kernel(wanted));
          if (!gone) { kernelRef.current = opened; setKernel(opened); }
        } catch {
          if (!gone) { kernelRef.current = "failed"; setKernel("failed"); }
        }
      } catch {
        if (!gone) setReady({ state: "down" });
      }
    })();
    return () => { gone = true; };
  }, [client]);

  useEffect(() => { if (autoFocus) box.current?.focus(); }, [autoFocus]);

  const last = turns[turns.length - 1];
  const busy = last?.phase === "thinking" || last?.phase === "speaking";
  const mode: OrbMode = last?.phase === "thinking" ? "thinking" : last?.phase === "speaking" ? "speaking" : typing && input.trim() ? "listening" : "idle";

  const submit = (question: string) => {
    if (ready.state !== "ready" || busy || !question.trim()) return;
    const index = turns.length;
    setTurns((all) => [...all, start(question.trim())]);
    setInput("");
    void ask(ready.session, question.trim(), (patch) => {
      setTurns((all) => all.map((turn, i) => (i === index ? { ...turn, ...patch } : turn)));
      if (patch.text !== undefined) setPulse((n) => n + 1);
    });
    requestAnimationFrame(() => end.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  };
  const onSubmit = (event: FormEvent) => { event.preventDefault(); submit(input); };

  const limit = ready.state === "ready" ? ready.session.manifest.limits.question : 1000;
  const suggestions = ready.state === "ready" ? ready.session.manifest.suggestions : [];
  const known = (key: string) => ready.state === "ready" && ready.session.answers.has(key);

  return (
    <div className={`mx-auto flex w-full flex-col ${compact ? "gap-5" : "max-w-3xl gap-8"}`}>
      <div className="flex flex-col items-center gap-3">
        <QOrb mode={mode} pulse={pulse} className={compact ? "w-[132px]" : "w-[min(62vw,340px)]"} />
        <p role="status" className="fd-mono min-h-[1.5em] text-sm uppercase tracking-[0.2em] text-[hsl(var(--fd-dim))]">
          {ready.state === "loading" ? "Waking Q" : ready.state === "down" ? "Q is not reachable" : mode === "thinking" ? last?.status : mode === "speaking" ? "Answering" : mode === "listening" ? "Listening" : "Ask Q"}
        </p>
      </div>

      {ready.state === "down" ? (
        <p className="text-center text-[hsl(var(--fd-dim))]">Q cannot be reached from this page right now. It also answers on <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-[hsl(var(--fd-fg))]">Discord</a>.</p>
      ) : (
        <>
          <form onSubmit={onSubmit} className="flex items-center gap-2 rounded-full border border-[hsl(var(--fd-line-strong))] bg-[hsl(var(--fd-panel))] py-1.5 pl-5 pr-1.5 focus-within:border-[hsl(var(--fd-fg))]">
            <label htmlFor="q-question" className="sr-only">Your question for Q</label>
            <input
              id="q-question" ref={box} value={input} maxLength={limit} autoComplete="off" enterKeyHint="send"
              onChange={(event) => setInput(event.target.value)} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)}
              placeholder="Ask about UOR, Prism or the Foundation" disabled={ready.state !== "ready"}
              className="min-w-0 flex-1 bg-transparent py-2 text-[17px] text-[hsl(var(--fd-fg))] outline-none placeholder:text-[hsl(var(--fd-dim))]"
            />
            <button type="submit" disabled={ready.state !== "ready" || busy || !input.trim()} aria-label="Ask" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[hsl(var(--fd-fg))] text-[hsl(var(--fd-bg))] transition-opacity disabled:opacity-30">
              <ArrowUp className="h-5 w-5" aria-hidden />
            </button>
          </form>

          {turns.length === 0 && suggestions.length > 0 && (
            <ul className="flex flex-wrap justify-center gap-2" aria-label="Suggested questions">
              {suggestions.map(({ question, key }) => (
                <li key={key}>
                  <button type="button" onClick={() => submit(question)} title={known(key) ? "Answered in this page, with no request" : undefined} className="rounded-full border border-[hsl(var(--fd-line))] px-4 py-2 text-sm text-[hsl(var(--fd-dim))] transition-colors hover:border-[hsl(var(--fd-fg))] hover:text-[hsl(var(--fd-fg))]">{question}</button>
                </li>
              ))}
            </ul>
          )}

          {turns.length > 0 && labelOf && (
            <div className="space-y-6">
              {turns.map((turn, i) => <TurnView key={i} turn={turn} client={client} labelOf={labelOf} kernel={kernel} latest={i === turns.length - 1} />)}
              <div ref={end} />
            </div>
          )}
        </>
      )}

      <p className={`text-sm text-[hsl(var(--fd-dim))] ${compact ? "" : "text-center"}`}>{Q_PRIVACY} <a href={Q_REPOSITORY} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-[hsl(var(--fd-fg))]">How Q works</a></p>
    </div>
  );
}
