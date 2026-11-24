// Types for holo-orb.js, Hologram OS's Q orb, copied byte for byte (see site.ts ORB_SOURCE and ORB_LABEL).
export type OrbMode = "idle" | "listening" | "thinking" | "speaking";

export interface OrbHandle {
  /** "webgpu-worker", "webgl" for the wireframe floor, or "none" when the browser can draw neither. */
  mode: string;
  fallback: boolean;
  stop(): void;
  pause?(): void;
  resume?(): void;
  /** Q's state, and a live level from 0 to 1 while listening or speaking (leave it out for the orb's own cadence). */
  signal?(state: { mode: OrbMode; level?: number }): void;
  /** With `debug`, called every fifteenth frame the worker paints. */
  onLevel?: (level: number, mode: number) => void;
}

export function mountOrb(canvas: HTMLCanvasElement, options?: { debug?: boolean }): OrbHandle;
export default mountOrb;
