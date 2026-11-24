import { useEffect, useRef, useState, type ReactNode } from "react";
import { DELAY_MS, SWEEP_MOST_MS } from "./motion.generated";
import { cellOf, coded, frame, shown, still, useSeen, useSweep, useTick } from "./sweep";

// The site's two motions as components. Real text is always in the page for a screen reader; the braille
// drawn over it is decoration and hidden from one.

/** The wait: one braille cell, wherever something is awaited. One character wide, so nothing beside it moves. */
export function Wait({ className = "", late = false }: { className?: string; /** Stay unseen for a moment, so a fast load shows nothing. */ late?: boolean }) {
  const tick = useTick();
  const [due, setDue] = useState(!late);
  useEffect(() => {
    if (!late) return;
    const id = window.setTimeout(() => setDue(true), DELAY_MS);
    return () => window.clearTimeout(id);
  }, [late]);
  return <span aria-hidden="true" className={`fd-mono inline-block w-[1ch] text-center ${className}`} style={due ? undefined : { visibility: "hidden" }}>{frame(tick)}</span>;
}

/** A whole page that is still loading: the wait, alone, in the middle. */
export function RouteWait({ className = "" }: { className?: string }) {
  return <div role="status" aria-label="Loading" className={`${className} grid place-items-center`}><Wait late className="text-[21px] text-[hsl(var(--fd-dim))]" /></div>;
}

/** Characters drawn as their bytes. Each keeps its own box with the cell laid over it, so the line does not move. */
function Cells({ text }: { text: string }): ReactNode {
  return [...text].map((ch, i) => (/\s/.test(ch) ? ch : <span key={i} className="fd-cell"><span className="fd-cell-ch">{ch}</span><span aria-hidden="true" className="fd-cell-dots">{cellOf(ch)}</span></span>));
}

/** A run of text as a sweep leaves it: decoded, in braille under the front, and unseen beyond it. */
export function Swept({ text, start, front }: { text: string; start: number; front: number | undefined }) {
  if (front === undefined) return <>{text}</>;
  const a = shown(text.length, start, front);
  const b = coded(text.length, start, front);
  return <>{text.slice(0, a)}<Cells text={text.slice(a, b)} />{b < text.length && <span className="fd-unseen">{text.slice(b)}</span>}</>;
}

/** Text that decodes from its bytes once: as it appears, or when it is first scrolled into view. */
export function Decoded({ text, when = "mount" }: { text: string; when?: "mount" | "seen" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useSeen(ref, when === "seen");
  const front = useSweep(text.length, seen, true);
  return <span ref={ref}><Swept text={text} start={0} front={front} /></span>;
}

const REST_MS = 2584;
const HOLD_MS = 987;
const CYCLE_MS = REST_MS + SWEEP_MOST_MS + HOLD_MS + SWEEP_MOST_MS;

/**
 * A word that keeps turning into its bytes and back: it rests as letters, a front encodes it left to right,
 * it holds as code, and a second front decodes it. It stands still off screen and for a reader who asked
 * for less motion.
 */
export function Cycled({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const n = text.length;
  // The characters from `from` up to `to` are in braille.
  const [[from, to], setCoded] = useState<[number, number]>([n, n]);
  useEffect(() => {
    if (still()) return;
    let raf = 0;
    let timeout = 0;
    let started = performance.now();
    const set = (a: number, b: number) => setCoded((now) => (now[0] === a && now[1] === b ? now : [a, b]));
    const stop = () => { cancelAnimationFrame(raf); window.clearTimeout(timeout); };
    const step = () => {
      const t = (performance.now() - started) % CYCLE_MS;
      const encoding = t - REST_MS;
      const holding = encoding - SWEEP_MOST_MS;
      const decoding = holding - HOLD_MS;
      let rest = 0;
      if (encoding < 0) { set(n, n); rest = -encoding; }
      else if (holding < 0) set(0, coded(n, 0, Math.ceil((encoding / SWEEP_MOST_MS) * n)));
      else if (decoding < 0) { set(0, n); rest = -decoding; }
      else set(coded(n, 0, Math.ceil((decoding / SWEEP_MOST_MS) * n)), n);
      if (rest > 0) timeout = window.setTimeout(step, rest);
      else raf = requestAnimationFrame(step);
    };
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") { step(); return stop; }
    const io = new IntersectionObserver((entries) => {
      stop();
      if (entries.some((e) => e.isIntersecting)) { started = performance.now(); step(); } else set(n, n);
    });
    io.observe(el);
    return () => { io.disconnect(); stop(); };
  }, [n]);
  return <span ref={ref} className="fd-braille">{text.slice(0, from)}<Cells text={text.slice(from, to)} />{text.slice(to)}</span>;
}
