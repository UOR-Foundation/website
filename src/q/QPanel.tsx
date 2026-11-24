import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowUp, Check, ChevronDown, CircleAlert, Copy } from "lucide-react";
import { DISCORD_URL } from "@/site/links";
import AnswerText from "./AnswerText";
import { Decoded, Spinner } from "./Braille";
import { still, useSweep } from "./sweep";
import QOrb, { type OrbMode } from "./QOrb";
import { loadAddressing } from "./addr";
import { labeller, QClient, sourceMatches, type LabelOf, type Level, type Source } from "./client";
import { fetchKernel, type FetchedKernel } from "./kernel";
import { ask, start, type Path, type Session, type Turn } from "./session";
import { VoiceButton, VoiceLine } from "./voice/QVoice";
import { useVoice } from "./voice/useVoice";
import { Q_API, Q_CHECK_LIMIT, Q_GREETING, Q_HOLO_URL, Q_PRIVACY, Q_REPOSITORY } from "./site";

/** A claim level in one word, and in full where the detail is shown. */
const LEVEL: Record<Level, { word: string; means: string }> = {
  build: { word: "Proved", means: "proved in this project" },
  "some-true": { word: "Sourced", means: "reproduced from a named authority" },
  open: { word: "Open", means: "said or measured, not established" },
};
const PATHS: Record<Path, string> = {
  page: "It was already in this page.",
  key: "Read back by its address: your words were not sent.",
  new: "Newly written.",
};
const seconds = (ms: number) => `${(Math.max(ms, 10) / 1000).toFixed(ms < 1000 ? 2 : 1)} s`;
const short = (label: string) => `${label.slice(0, 15)}…`;
// Where a source is, short enough to read: the host and path, with a commit shown by its first seven characters.
const where = (url: string) => { try { const u = new URL(url); return u.host.replace(/^www\./, "") + u.pathname.replace(/\/$/, "").replace(/\/([0-9a-f]{7})[0-9a-f]{33}(?=\/)/, "/$1"); } catch { return url; } };

type Ready = { state: "ready"; session: Session } | { state: "loading" } | { state: "down" };
type KernelState = FetchedKernel | "loading" | "failed";
const quiet = "text-[hsl(var(--fd-dim))] transition-colors hover:text-[hsl(var(--fd-fg))]";

/** One source in the proof: its level, its address, and on request its passage, checked against that address. */
function Proved({ source, client, labelOf }: { source: Source; client: QClient; labelOf: LabelOf }) {
  const [passage, setPassage] = useState<{ text: string; ok: boolean } | "loading" | "missing" | null>(null);
  const open = async () => {
    if (passage) return setPassage(null);
    setPassage("loading");
    const item = await client.item(source.label).catch(() => undefined);
    setPassage(item ? { text: String(item.text ?? ""), ok: sourceMatches(labelOf, item, source.label) } : "missing");
  };
  return (
    <li>
      <span className="font-mono">{source.n}</span> <a href={source.url} target="_blank" rel="noreferrer" className={`break-all ${quiet}`}>{where(source.url)}</a>
      <span title={LEVEL[source.level].means}> · {source.level} · </span>
      <button type="button" onClick={open} aria-expanded={passage !== null} className={`font-mono ${quiet}`}>{short(source.label)}</button>
      {passage === "loading" && <p className="mt-1"><Spinner className="mr-2" />Reading the passage</p>}
      {passage === "missing" && <p className="mt-1">Q no longer serves this passage.</p>}
      {passage && typeof passage === "object" && (
        <div className="mt-2 border-l border-[hsl(var(--fd-line))] pl-4">
          <p>{passage.ok ? "This passage has exactly the address the answer cites." : "This passage does not have the address the answer cites."}</p>
          <p className="mt-2 max-h-48 overflow-y-auto whitespace-pre-line text-[hsl(var(--fd-fg)/0.8)]">{passage.text}</p>
        </div>
      )}
    </li>
  );
}

/** One exchange: the question as the visitor's, the answer as Q's, and one quiet line that opens into the proof. */
function Exchange({ turn, client, labelOf, kernel, latest, compact, citing = [] }: { turn: Turn; client: QClient; labelOf: LabelOf; kernel: KernelState; latest: boolean; compact: boolean; /** The sources the sentence Q is saying aloud cites. */ citing?: number[] }) {
  const [proof, setProof] = useState(false);
  const [copied, setCopied] = useState(false);
  const answer = turn.published?.answer;
  const cited = turn.phase === "done" ? turn.sources.filter((source) => source.cited !== false) : [];
  const verdict = turn.verdict;
  // An answer that arrives whole, from this page or by its address, is decoded into view. One written
  // word by word was already seen arriving, so it is left as it is.
  const streamed = useRef(false);
  if (turn.phase === "speaking") streamed.current = true;
  const front = useSweep(turn.text.length, turn.phase === "done" && !streamed.current);
  const copy = async () => { await navigator.clipboard.writeText(turn.text).catch(() => {}); setCopied(true); window.setTimeout(() => setCopied(false), 1400); };
  return (
    <article>
      <div className="flex justify-end">
        <h2 className="max-w-[85%] rounded-[21px] bg-[hsl(var(--fd-fg)/0.07)] px-[21px] py-[8px] text-base font-normal leading-[1.618] tracking-normal">{turn.question}</h2>
      </div>
      <div className="mt-[21px]" aria-live={latest ? "polite" : "off"} aria-busy={turn.phase === "thinking" || turn.phase === "speaking"}>
        {/* The answer is shown whole as soon as it is written. Said aloud, it is read from the top, and the sentence said after it is shown under it. */}
        {turn.text ? <AnswerText text={turn.text} sources={turn.sources} front={front} /> : <p className="leading-[1.618] text-[hsl(var(--fd-dim))]"><Spinner className="mr-[13px]" />{turn.status}</p>}
        {turn.closing && <p className="mt-[13px] leading-[1.618] text-[hsl(var(--fd-dim))]">{turn.closing}</p>}
      </div>

      {cited.length > 0 && (
        <ol className="mt-[21px] flex flex-wrap gap-[8px] text-[13px] leading-[21px]">
          {cited.map((source) => (
            <li key={source.label}>
              <a href={source.url} target="_blank" rel="noreferrer" className={`inline-flex max-w-full items-baseline gap-[8px] rounded-full border px-[13px] py-[3px] transition-colors hover:border-[hsl(var(--fd-line-strong))] hover:text-[hsl(var(--fd-fg))] ${citing.includes(source.n) ? "border-[hsl(var(--fd-line-strong))] text-[hsl(var(--fd-fg))]" : "border-[hsl(var(--fd-line))] text-[hsl(var(--fd-dim))]"}`}>
                <span className="font-mono text-[11px]">{source.n}</span><span className="truncate">{where(source.url)}</span>
              </a>
            </li>
          ))}
        </ol>
      )}

      {turn.phase === "done" && answer && verdict && (
        <div className="mt-[13px] text-[13px] leading-[21px] text-[hsl(var(--fd-dim))]">
          <div className="-ml-[8px] flex items-center">
            <button type="button" onClick={copy} aria-label="Copy the answer" title="Copy" className={`grid h-[34px] w-[34px] place-items-center rounded-[13px] hover:bg-[hsl(var(--fd-fg)/0.06)] ${quiet}`}>{copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}</button>
            <button type="button" onClick={() => setProof(!proof)} aria-expanded={proof} title="Checked in your browser by Q's own kernel" className={`inline-flex h-[34px] items-center gap-[8px] whitespace-nowrap rounded-[13px] px-[8px] hover:bg-[hsl(var(--fd-fg)/0.06)] ${quiet}`}>
              {verdict.ok ? <Check className="h-4 w-4" aria-hidden /> : <CircleAlert className="h-4 w-4" aria-hidden />}
              <span>
                {!verdict.ok ? "A check failed" : verdict.decisions > 0 ? (compact ? "Verified" : "Verified in your browser") : "Address verified"}
                {answer.level && ` · ${LEVEL[answer.level].word}`}
                {answer.outcome === "answer with notice" && answer.level && " · low confidence"}
                {turn.ms !== undefined && ` · ${seconds(turn.ms)}`}
              </span>
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${proof ? "rotate-180" : ""}`} aria-hidden />
            </button>
          </div>
          {proof && (
            <div className="mt-[13px] space-y-[13px] border-l border-[hsl(var(--fd-line))] pl-[21px]">
              <ul className="space-y-1">
                {verdict.checks.map((check) => <li key={check.name}>{check.ok ? "✓" : "✕"} {check.name}</li>)}
              </ul>
              {answer.decision && <p>Decision: {answer.decision.app} → {answer.decision.answer}, proved in {answer.decision.commit.slice(0, 7)} of UOR-Foundation/community. The inputs are Q's reading of your question.</p>}
              {answer.level && <p>Claim level {answer.level}: {LEVEL[answer.level].means}. {answer.outcome === "answer with notice" ? "The sources only partly match the question. " : ""}{PATHS[turn.path ?? "new"]}</p>}
              {turn.sources.length > 0 && <ol className="space-y-1">{turn.sources.map((source) => <Proved key={source.label} source={source} client={client} labelOf={labelOf} />)}</ol>}
              <p>
                {typeof kernel === "object"
                  ? <>Kernel <span className="font-mono">{short(kernel.kernel.label)}</span>, {kernel.kernel.vectors} examples replayed here{kernel.published ? "" : "; not the published kernel (a preview or a rollout)"}. </>
                  : kernel === "loading" ? "The kernel is still loading: addresses only. " : "The kernel could not be loaded: addresses only. "}
                {Q_CHECK_LIMIT}
              </p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

/**
 * Q. Before the first question: the orb, the question box, a few questions to start from. After it: the
 * exchange, with the question box held at the bottom and the orb living inside it. The same component fills
 * the /q/ page and the corner panel, and fills whatever height its parent gives it.
 */
export default function QPanel({ compact = false, autoFocus = false, active = true }: { compact?: boolean; autoFocus?: boolean; /** False while the frame that holds this is closed: the orb rests and nothing takes the focus. */ active?: boolean }) {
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
  const newest = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);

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

  useEffect(() => { if (autoFocus && active) box.current?.focus({ preventScroll: true }); }, [autoFocus, active]);

  // A turn the voice begins is added here like a typed one, and changed as its answer takes shape.
  const begin = (question: string) => {
    let index = -1;
    setTurns((all) => { index = all.length; return [...all, start(question)]; });
    return (patch: Partial<Turn>) => setTurns((all) => all.map((turn, i) => (i === index ? { ...turn, ...patch } : turn)));
  };
  const asked = useRef(0);
  asked.current = turns.length;
  const voice = useVoice(ready.state === "ready" ? { client, labelOf: ready.session.labelOf, kernel: ready.session.kernel, begin, fresh: () => asked.current === 0 } : null, active);

  const last = turns[turns.length - 1];
  const busy = last?.phase === "thinking" || last?.phase === "speaking";
  // In a spoken conversation the orb follows who has the floor, and how loud they are.
  const mode: OrbMode = voice.on ? voice.orb : last?.phase === "thinking" ? "thinking" : last?.phase === "speaking" ? "speaking" : typing && input.trim() ? "listening" : "idle";
  const empty = turns.length === 0;

  // A new question goes to the top of the view with its answer under it, and the view is then left
  // where it is: the answer is read from its first line, and scrolling on is the reader's. For the
  // question to reach the top, the newest exchange is as tall as the view between the header and the
  // question box, whose height is measured because a line can appear under it.
  const asks = turns.length;
  const measure = () => { if (frame.current && foot.current) frame.current.style.setProperty("--q-foot", `${foot.current.offsetHeight}px`); };
  useLayoutEffect(() => {
    const element = foot.current;
    if (!element || typeof ResizeObserver !== "function") return;
    const seen = new ResizeObserver(measure);
    seen.observe(element);
    return () => seen.disconnect();
  }, []);
  // Where the first exchange already stands: under the page's header, or under the panel's two controls.
  const top = compact ? 55 : 98;
  useEffect(() => {
    const element = newest.current;
    if (!asks || !element) return;
    // The box as it stands now, so the view can scroll exactly as far as the question has to go.
    measure();
    // Whatever scrolls this: the panel that holds it, or the window.
    let scroller: HTMLElement | null = element.parentElement;
    while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    const by = element.getBoundingClientRect().top - (scroller?.getBoundingClientRect().top ?? 0) - top;
    (scroller ?? window).scrollBy({ top: by, behavior: still() ? "auto" : "smooth" });
  }, [asks, top]);

  const submit = (question: string) => {
    if (ready.state !== "ready" || !question.trim()) return;
    // In a voice conversation a typed question is answered aloud, and at once: whatever Q was saying gives way to it.
    if (voice.ask(question.trim())) {
      setInput("");
      box.current?.focus();
      return;
    }
    if (busy) return;
    setInput("");
    written(question.trim());
  };
  /** A question asked the written way: there is no voice conversation. */
  const written = (question: string) => {
    if (ready.state !== "ready") return;
    const index = asked.current;
    setTurns((all) => [...all, start(question)]);
    box.current?.focus();
    void ask(ready.session, question.trim(), (patch) => {
      setTurns((all) => all.map((turn, i) => (i === index ? { ...turn, ...patch } : turn)));
      if (patch.text !== undefined) setPulse((n) => n + 1);
    });
  };
  const onSubmit = (event: FormEvent) => { event.preventDefault(); submit(input); };

  const limit = ready.state === "ready" ? ready.session.manifest.limits.question : 1000;
  const suggestions = ready.state === "ready" ? ready.session.manifest.suggestions.slice(0, compact ? 3 : 4) : [];

  // A few questions to start from, each enclosed in its own pill. In the side panel the pills take the
  // question box's lines, so the column has no edge of its own: the same left and right edges, words that
  // begin on the line the typed words begin on, and an arrow, shown on the pill in hand, on the line the send
  // button sits on. A pill is 34 tall with a 17 corner and 8 between pills. On the page, where the box is wide,
  // they are as wide as their words and sit in a centred row under it.
  const starters = (place: string) => empty && suggestions.length > 0 && (
    <ul className={`${place} flex gap-[8px] ${compact ? "flex-col" : "flex-wrap justify-center"}`} aria-label="Suggested questions">
      {suggestions.map(({ question, key }) => (
        <li key={key} className="max-w-full">
          <button type="button" onClick={() => submit(question)} className={`group flex min-h-[34px] items-center justify-between gap-[13px] rounded-[17px] border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-fg)/0.04)] py-[5.5px] pl-[21px] text-left text-base leading-[1.3] text-[hsl(var(--fd-dim))] outline-none transition-colors hover:border-[hsl(var(--fd-line-strong))] hover:bg-[hsl(var(--fd-fg)/0.09)] hover:text-[hsl(var(--fd-fg))] focus-visible:border-[hsl(var(--fd-line-strong))] focus-visible:bg-[hsl(var(--fd-fg)/0.09)] focus-visible:text-[hsl(var(--fd-fg))] ${compact ? "w-full pr-[19.5px]" : "pr-[21px]"}`}>
            <span>{question}</span>
            {compact && <ArrowUp className="h-4 w-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden />}
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    // Proportions follow the golden ratio. Sizes and gaps step through 8, 13, 21, 34, 55, 89 and 233, text
    // runs at a line height of 1.618, and each division of the space is 1 to 1.618. On the page the block sits
    // with that much more room below it than above. In the side panel the question box is held at the bottom
    // from the start, as it is in a conversation, with the starters as pills just above it; the orb and its
    // greeting sit in the open space over them, again with 1.618 times as much room below as above.
    <div ref={frame} className="mx-auto flex w-full max-w-[754px] flex-1 flex-col">
      {/* What the orb shows, in words, for a reader who cannot see it. */}
      <p role="status" className="sr-only">{ready.state === "loading" ? "Waking Q" : ready.state === "down" ? "Q is not reachable" : voice.on ? voice.status : busy ? last?.status : "Q is ready"}</p>

      {empty && !compact && <div aria-hidden="true" className="flex-[1]" />}
      {empty ? (
        <div className={compact ? "flex flex-1 flex-col pt-[55px]" : ""}>
          {compact && <div aria-hidden="true" className="min-h-[13px] flex-[1]" />}
          <div>
            {/* The orb is the wider part of the column at the golden section, and never taller than a quarter of a short window. */}
            <QOrb mode={mode} pulse={pulse} level={voice.on ? voice.level : undefined} paused={!active} className={`mx-auto ${compact ? "w-[61.8%] max-w-[min(233px,26vh)]" : "w-[min(55vw,233px)]"}`} />
            {voice.view.greeting
              // Q's greeting, whole, from the moment it is heard: the words under the orb are the words being said.
              ? <p aria-live="polite" className={`mx-auto mt-[34px] max-w-[34rem] text-balance text-center leading-[1.618] text-[hsl(var(--fd-fg))] ${compact ? "text-base" : "text-[17px]"}`}><Decoded text={voice.view.greeting} /></p>
              : <p aria-hidden="true" className={`fd-head mt-[34px] text-center font-medium leading-[1.3] tracking-[-0.02em] text-[hsl(var(--fd-fg))] ${compact ? "text-[21px]" : "text-[26px]"}`}><Decoded text={Q_GREETING} /></p>}
          </div>
          {compact && <div aria-hidden="true" className="min-h-[21px] flex-[1.618]" />}
        </div>
      ) : (
        <div className={`flex-1 space-y-[55px] ${compact ? "pt-[55px]" : "pt-[34px]"}`}>
          {labelOf && turns.map((turn, i) => {
            const latest = i === turns.length - 1;
            return (
              <div key={i} ref={latest ? newest : undefined} style={latest ? { minHeight: `calc(100dvh - ${top}px - var(--q-foot, 110px))` } : undefined}>
                <Exchange turn={turn} client={client} labelOf={labelOf} kernel={kernel} latest={latest} compact={compact} citing={latest ? voice.view.citing : undefined} />
              </div>
            );
          })}
        </div>
      )}

      <div ref={foot} className={empty ? (compact ? "pb-[21px]" : "mt-[34px]") : "sticky bottom-0 bg-gradient-to-t from-[hsl(var(--fd-bg))] from-70% to-transparent pb-[21px] pt-[34px]"}>
        {compact && starters("mb-[13px]")}
        {ready.state === "down" ? (
          <p className="text-center text-[hsl(var(--fd-dim))]">Q is resting. It also answers on <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-[hsl(var(--fd-fg))]">Discord</a>.</p>
        ) : (
          // The box is 55 tall. What sits at its ends is centred in its round caps: the 34 orb 10.5 in, the 42 button 6.5 in. Words start 21 in.
          <form onSubmit={onSubmit} className={`flex h-[55px] items-center gap-[13px] rounded-full border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] pr-[6.5px] shadow-[0_8px_34px_rgb(0_0_0/0.34)] transition-colors focus-within:border-[hsl(var(--fd-line-strong))] ${empty ? "pl-[21px]" : "pl-[10.5px]"}`}>
            {empty ? ready.state === "loading" && <Spinner className="shrink-0 text-[hsl(var(--fd-dim))]" /> : <QOrb mode={mode} pulse={pulse} level={voice.on ? voice.level : undefined} paused={!active} className="w-[34px] shrink-0" />}
            <label htmlFor={compact ? "q-question-corner" : "q-question"} className="sr-only">Your question for Q</label>
            <input
              id={compact ? "q-question-corner" : "q-question"} ref={box} value={input} maxLength={limit} autoComplete="off" enterKeyHint="send"
              onChange={(event) => setInput(event.target.value)} onFocus={() => setTyping(true)} onBlur={() => setTyping(false)}
              placeholder="Ask Q" disabled={ready.state !== "ready"}
              className="min-w-0 flex-1 bg-transparent text-base text-[hsl(var(--fd-fg))] outline-none placeholder:text-[hsl(var(--fd-dim))]"
            />
            <VoiceButton on={voice.on} loading={voice.view.loading} toggle={voice.toggle} disabled={ready.state !== "ready"} />
            <button type="submit" disabled={ready.state !== "ready" || (busy && !voice.on) || !input.trim()} aria-label="Ask" className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-[hsl(var(--fd-fg))] text-[hsl(var(--fd-bg))] transition-opacity disabled:opacity-20">
              <ArrowUp className="h-5 w-5" aria-hidden />
            </button>
          </form>
        )}

        <VoiceLine view={voice.view} className="mt-[13px]" />
        {!compact && starters("mt-[21px]")}

        {empty && !voice.view.mic && <p className="mt-[13px] text-balance text-center text-[13px] leading-[21px] text-[hsl(var(--fd-dim)/0.7)]">{Q_PRIVACY} <a href={Q_REPOSITORY} target="_blank" rel="noreferrer" className="whitespace-nowrap underline underline-offset-4 hover:text-[hsl(var(--fd-fg))]">How Q works</a></p>}
      </div>
      {empty && !compact && <div aria-hidden="true" className="flex-[1.618]" />}
    </div>
  );
}
