import { useEffect, useRef, useState } from "react";
import { mountOrb, type OrbHandle, type OrbMode } from "./holo-orb.js";
import still from "@/assets/q/q-orb-512.webp";

export type { OrbMode };

/**
 * The Q orb: Hologram OS's raymarched volume, drawn by a worker on the GPU at the screen's own pixel
 * density. A still of the same orb is there from the first paint and stays wherever the browser
 * cannot draw the live one. Decorative: what Q is doing is always also said in words nearby.
 */
export default function QOrb({ mode, pulse, level: heard, paused = false, className = "" }: { mode: OrbMode; /** Counts up with each piece of the answer, so the orb moves as Q speaks. */ pulse?: number; /** In a spoken conversation: how loud the voice that has the floor is right now, 0 to 1. The orb then follows the real sound. */ level?: () => number; /** True while the orb cannot be seen: it stops drawing and keeps its last frame. */ paused?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const handle = useRef<OrbHandle | null>(null);
  const level = useRef(0);
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!canvas.current) return;
    const orb = mountOrb(canvas.current, { debug: true });
    handle.current = orb;
    // The worker reports a painted frame; the WebGL floor paints at once. With neither, the still stays.
    orb.onLevel = () => setLive(true);
    const settle = window.setTimeout(() => { if (orb.mode === "webgl") setLive(true); }, 700);
    return () => { window.clearTimeout(settle); handle.current = null; orb.stop(); };
  }, []);

  // Out of sight, the orb rests. The renderer wakes itself when the tab returns, so the rest is asked for again then.
  useEffect(() => {
    const rest = () => { if (paused) handle.current?.pause?.(); else if (!document.hidden) handle.current?.resume?.(); };
    rest();
    document.addEventListener("visibilitychange", rest);
    return () => document.removeEventListener("visibilitychange", rest);
  }, [paused]);

  // Speaking follows the answer itself: each piece lifts the level, which then falls away.
  useEffect(() => { if (mode === "speaking") level.current = 1; }, [pulse, mode]);
  useEffect(() => {
    const orb = handle.current;
    if (!orb?.signal) return;
    if (heard && (mode === "listening" || mode === "speaking")) {
      const follow = window.setInterval(() => orb.signal?.({ mode, level: heard() }), 40);
      return () => window.clearInterval(follow);
    }
    if (mode !== "speaking") return orb.signal({ mode });
    const beat = window.setInterval(() => {
      level.current *= 0.82;
      orb.signal?.({ mode, level: 0.15 + 0.75 * level.current });
    }, 40);
    return () => window.clearInterval(beat);
  }, [mode, heard]);

  return (
    <div aria-hidden="true" className={`relative aspect-square select-none ${className}`}>
      <img src={still} alt="" draggable={false} className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${live ? "opacity-0" : "opacity-100"}`} />
      {/* The renderer draws the sphere across 70% of its canvas and its glow beyond. The canvas is larger than the box by that ratio, so the live sphere sits exactly where the still's does. */}
      <canvas ref={canvas} className="pointer-events-none absolute left-[-21.4%] top-[-21.4%] h-[142.8%] w-[142.8%] max-w-none" />
    </div>
  );
}
