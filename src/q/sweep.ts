import { useLayoutEffect, useState } from "react";

// Braille as motion: the site already writes a word into braille and back on the home page. Q uses the
// same alphabet for the two things that move: waiting, and an answer arriving whole from its address.

/** The loader: ten braille cells, one dot circling, at twelve frames a second. */
export const SPINNER = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
export const SPINNER_MS = 83;

/** Cells an answer is written in while it is still being decoded. */
export const CELLS = "⠁⠃⠉⠙⠑⠋⠛⠓⠊⠚⠅⠇⠍⠝⠕⠏⠟⠗⠎⠞⠥⠧⠺⠭⠽⠵⠿⡿⣟⣯⣷⣾⣽⣻";

/** How many characters are in braille at once: the width of the decoding front. */
export const FRONT = 14;

export interface Swept { shown: string; coded: string; hidden: string }

/**
 * One run of text under a decode sweep. The text starts at `start` in the whole answer and the front
 * stands at `front`: what the front has passed is shown, the few characters under it are braille cells,
 * and the rest is there but not yet visible, so the lines never move. Spaces stay spaces.
 */
export function sweep(text: string, start: number, front: number, cell: (index: number) => string): Swept {
  const shownTo = Math.max(0, Math.min(text.length, front - FRONT - start));
  const codedTo = Math.max(shownTo, Math.min(text.length, front - start));
  const coded = [...text.slice(shownTo, codedTo)].map((ch, i) => (/\s/.test(ch) ? ch : cell(start + shownTo + i))).join("");
  return { shown: text.slice(0, shownTo), coded, hidden: text.slice(codedTo) };
}

/** How long a sweep over this many characters takes: quick for a line, never slow for a page. */
export const sweepMs = (length: number) => Math.min(650, 220 + length * 0.5);

/** True for a reader who asked for less motion: nothing here moves for them. */
export const still = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Where a decode sweep stands over `length` characters while `run` is true: a position that moves from the
 * first character past the last, then undefined once everything is shown. Undefined from the start for a
 * reader who asked for less motion.
 */
export function useSweep(length: number, run: boolean): number | undefined {
  const [front, setFront] = useState<number | undefined>(undefined);
  // Before the first paint, so the text is never seen whole and then swept.
  useLayoutEffect(() => {
    if (!run || still() || length === 0) return setFront(undefined);
    setFront(0);
    const started = performance.now();
    const duration = sweepMs(length);
    let raf = requestAnimationFrame(function tick(now: number) {
      const progress = (now - started) / duration;
      if (progress >= 1) return setFront(undefined);
      setFront(Math.floor(progress * (length + FRONT)));
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [run, length]);
  return front;
}
