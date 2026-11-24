import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { DELAY_MS, SWEEP_MOST_MS } from "./motion.generated";
import { cellOf, coded, frame, shown, still, useSeen, useSweep, useTick } from "./sweep";

// The site's two motions as components. Real text is always in the page for a screen reader; the braille
// drawn over it is decoration and hidden from one.

// Cells are placed by measuring letters, which only a browser can do; where a page is rendered to text there is nothing to place.
const useDraw = typeof window === "undefined" ? useEffect : useLayoutEffect;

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

/**
 * Text with one stretch of it, from `from` up to `to`, drawn as its bytes. The letters never leave the
 * line: the stretch is the same text, only unseen, and each of its characters gets its cell in a layer
 * laid over it, placed by measuring where the letter stands. An element between two letters would change
 * the space between them (measured: a third of a pixel at one pair), so the layer sits after the text and
 * is always there. `rest` is how the text after the stretch is shown.
 */
function Drawn({ text, from, to, rest }: { text: string; from: number; to: number; rest: "seen" | "unseen" }) {
  const stretch = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLSpanElement>(null);
  useDraw(() => {
    const over = layer.current;
    if (!over) return;
    const letters = stretch.current?.firstChild;
    if (!letters || letters.nodeType !== Node.TEXT_NODE) { if (over.firstChild) over.replaceChildren(); return; }
    const origin = over.getBoundingClientRect();
    const range = document.createRange();
    const cells: HTMLSpanElement[] = [];
    let at = 0;
    for (const ch of letters.textContent ?? "") {
      const next = at + ch.length;
      if (!/\s/.test(ch)) {
        range.setStart(letters, at);
        range.setEnd(letters, next);
        const box = range.getBoundingClientRect();
        if (box.width > 0 || box.height > 0) {
          const cell = document.createElement("span");
          cell.className = "fd-dots";
          cell.textContent = cellOf(ch);
          cell.style.left = `${box.left + box.width / 2 - origin.left}px`;
          cell.style.top = `${box.top + box.height / 2 - origin.top}px`;
          cells.push(cell);
        }
      }
      at = next;
    }
    over.replaceChildren(...cells);
  });
  return (
    <>
      {text.slice(0, from)}
      {from < to && <span ref={stretch} className="fd-unseen">{text.slice(from, to)}</span>}
      {to < text.length && (rest === "seen" ? text.slice(to) : <span className="fd-unseen">{text.slice(to)}</span>)}
      <span ref={layer} aria-hidden="true" className="fd-layer" />
    </>
  );
}

/** A run of text as a sweep leaves it: decoded, in braille under the front, and unseen beyond it. */
export function Swept({ text, start, front }: { text: string; start: number; front: number | undefined }) {
  const a = front === undefined ? text.length : shown(text.length, start, front);
  const b = front === undefined ? text.length : coded(text.length, start, front);
  return <Drawn text={text} from={a} to={b} rest="unseen" />;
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
  return <span ref={ref} className="fd-braille"><Drawn text={text} from={from} to={to} rest="seen" /></span>;
}
