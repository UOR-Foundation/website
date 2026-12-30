/** Types for sync-motion.mjs, for the test that holds the site to the holo. */
export const MOTION: string;
export const HOLO: string;
export const OUT: string;
export interface Report { ok: boolean; summary: { theoremsDeclared: number; theoremsVerified: number; contractViolations: number; idsRegistered: number; scenarios: number; vectorsPassed?: number; vectorsTotal?: number; address?: string } }
export function gate(command: "check" | "build" | "verify"): Report;
export function openMotion(): Promise<{ ask: (...request: number[]) => Promise<Uint8Array>; vectors: number }>;
export function render(ask: (...request: number[]) => Promise<Uint8Array>): Promise<string>;
