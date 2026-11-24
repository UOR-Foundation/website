import { useEffect, useState } from "react";
import { CELLS, SPINNER, SPINNER_MS, still, sweep, useSweep } from "./sweep";

const cell = () => CELLS[(Math.random() * CELLS.length) | 0];

/** Q's loader, wherever something is awaited. One cell wide, so the words beside it never move. */
export function Spinner({ className = "" }: { className?: string }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    if (still()) return;
    const id = window.setInterval(() => setFrame((n) => (n + 1) % SPINNER.length), SPINNER_MS);
    return () => window.clearInterval(id);
  }, []);
  return <span aria-hidden="true" className={`fd-mono inline-block w-[1ch] text-center ${className}`}>{SPINNER[frame]}</span>;
}

/** A run of text as a sweep leaves it: shown, in braille under the front, and not yet visible beyond it. */
export function Swept({ text, start, front }: { text: string; start: number; front: number | undefined }) {
  if (front === undefined) return <>{text}</>;
  const { shown, coded, hidden } = sweep(text, start, front, cell);
  return <>{shown}{coded && <span aria-hidden="true" className="opacity-60">{coded}</span>}{hidden && <span className="opacity-0">{hidden}</span>}</>;
}

/** A line that decodes from braille once, when it first appears. */
export function Decoded({ text }: { text: string }) {
  const front = useSweep(text.length, true);
  return <span aria-label={text}><span aria-hidden="true"><Swept text={text} start={0} front={front} /></span></span>;
}
