import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from "react";
import { CELLS, FRAME_MS, LOADER, SWEEP_LEAST_MS, SWEEP_MOST_MS, WIDTH } from "./motion.generated";

// How the site moves. Two motions, both braille: a wait (one cell, a dot circling) and a decode (text
// drawn as its own bytes, turned into letters by a front that sweeps across it). Their frames and numbers
// come from the Motion holo in motion/, whose model Lean's kernel proves; this file only applies them.
// The three functions below restate the model's `shown`, `coded` and `duration`, and a test replays the
// holo against them.

const clamp = (n: number, most: number) => Math.max(0, Math.min(most, n));

/** How many characters of a line a sweep has decoded. The line starts at `start`; the front stands at `front`. */
export const shown = (length: number, start: number, front: number) => clamp(front - start - WIDTH, length);

/** How many characters of a line the front has reached: the decoded ones and the few still in braille. */
export const coded = (length: number, start: number, front: number) => clamp(front - start, length);

/** Milliseconds a sweep over this many characters lasts: quick for a line, never slow for a page. */
export const duration = (length: number) => Math.min(SWEEP_MOST_MS, SWEEP_LEAST_MS + length);

/** The loader's cell at a tick. */
export const frame = (tick: number) => LOADER[tick % LOADER.length];

/**
 * The cell a character is drawn as while it is still code: its first UTF-8 byte, whose eight bits are the
 * cell's eight dots. White space stays white space, so words keep their shape.
 */
export function cellOf(ch: string): string {
  if (/\s/.test(ch)) return ch;
  const point = ch.codePointAt(0) ?? 0;
  const byte = point < 0x80 ? point : point < 0x800 ? 0xc0 | (point >> 6) : point < 0x10000 ? 0xe0 | (point >> 12) : 0xf0 | (point >> 18);
  return CELLS[byte];
}

export interface Swept { shown: string; coded: string; hidden: string }

/**
 * One run of text under a decode sweep, as three strings: what the front has passed, the cells under it,
 * and what it has not reached. `cell` replaces the byte cells, for a test.
 */
export function sweep(text: string, start: number, front: number, cell: (index: number, ch: string) => string = (_, ch) => cellOf(ch)): Swept {
  const a = shown(text.length, start, front);
  const b = coded(text.length, start, front);
  return { shown: text.slice(0, a), coded: [...text.slice(a, b)].map((ch, i) => (/\s/.test(ch) ? ch : cell(start + a + i, ch))).join(""), hidden: text.slice(b) };
}

/** True for a reader who asked for less motion: nothing here moves for them. */
export const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// One clock for every loader on the page, so they turn together and an idle page runs no timer.
let ticks = 0;
let timer: number | undefined;
const waiting = new Set<() => void>();
function subscribe(wake: () => void) {
  waiting.add(wake);
  if (timer === undefined && !still()) timer = window.setInterval(() => { ticks += 1; waiting.forEach((w) => w()); }, FRAME_MS);
  return () => {
    waiting.delete(wake);
    if (waiting.size === 0 && timer !== undefined) { window.clearInterval(timer); timer = undefined; }
  };
}

/** The loader's tick, shared by every loader on the page. It stands at zero for a reader who asked for less motion. */
export const useTick = () => useSyncExternalStore(subscribe, () => ticks, () => 0);

/**
 * Where a decode sweep stands over `length` characters. Undefined means the text is shown as it is: before
 * `armed`, after the sweep, and always for a reader who asked for less motion. While armed and not yet
 * running the front is at zero, so the text holds its place unseen. Once `run` is true the front moves
 * from the first character past the last.
 */
export function useSweep(length: number, run: boolean, armed = run): number | undefined {
  const [front, setFront] = useState<number | undefined>(undefined);
  // Before the first paint, so the text is never seen whole and then swept.
  useLayoutEffect(() => {
    if (!armed || still() || length === 0) return setFront(undefined);
    setFront(0);
    if (!run) return;
    const started = performance.now();
    const lasts = duration(length);
    let raf = requestAnimationFrame(function step(now: number) {
      const progress = (now - started) / lasts;
      if (progress >= 1) return setFront(undefined);
      setFront(Math.floor(progress * (length + WIDTH)));
      raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [run, armed, length]);
  return front;
}

/** True once the element has been on screen. True at once where a browser cannot say. */
export function useSeen(ref: RefObject<Element>, watch = true): boolean {
  const [seen, setSeen] = useState(!watch);
  useLayoutEffect(() => {
    if (!watch || seen) return;
    const el = ref.current;
    if (!el || typeof IntersectionObserver !== "function") return setSeen(true);
    const io = new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) setSeen(true); }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, watch, seen]);
  return seen;
}
