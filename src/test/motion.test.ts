import { beforeAll, describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { OUT, gate, openMotion, render, type Report } from "../../scripts/sync-motion.mjs";
import { CELLS, DELAY_MS, FRAME_MS, LOADER, SWEEP_LEAST_MS, SWEEP_MOST_MS, WIDTH } from "@/motion/motion.generated";
import { cellOf, coded, duration, frame, shown, sweep } from "@/motion/sweep";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AnswerText from "@/q/AnswerText";

// How the site moves is defined once, in the Motion app in motion/. These tests run its gates, open the
// holo it builds, and hold the site to what that holo answers. Proved means Lean's kernel proved it in the
// check below; everything else here is tested.

const pair = (n: number) => [n >> 8, n & 255];
const read = (bytes: Uint8Array, offset: number) => bytes[offset] * 256 + bytes[offset + 1];
const text = (bytes: Uint8Array) => new TextDecoder("utf-8", { fatal: true }).decode(bytes);

let check: Report;
let build: Report;
let ask: (...request: number[]) => Promise<Uint8Array>;
let vectors: number;

beforeAll(async () => {
  check = gate("check");
  build = gate("build");
  ({ ask, vectors } = await openMotion());
}, 180_000);

describe("the Motion app", () => {
  it("checks: every theorem is proved and the register holds", () => {
    expect(check.ok).toBe(true);
    expect(check.summary.theoremsDeclared).toBeGreaterThanOrEqual(15);
    expect(check.summary.theoremsVerified).toBe(check.summary.theoremsDeclared);
    expect(check.summary.contractViolations).toBe(0);
    expect(check.summary.idsRegistered).toBe(check.summary.scenarios);
  });
  it("builds, and the holo replays every acceptance vector", () => {
    expect(build.ok).toBe(true);
    expect(build.summary.vectorsTotal).toBeGreaterThanOrEqual(69);
    expect(build.summary.vectorsPassed).toBe(build.summary.vectorsTotal);
    expect(vectors).toBe(build.summary.vectorsTotal);
  });
  it("refuses what is not a motion", async () => {
    for (const request of [[], [0], [6], [1], [1, 0, 0], [3, 0, 1], [5, 0]]) expect(text(await ask(...request))).toBe("invalid request");
  });
});

describe("the site draws what the holo answers", () => {
  it("the generated table is the holo's answers, byte for byte", async () => {
    expect(readFileSync(OUT, "utf8").replace(/\r\n/g, "\n")).toBe(await render(ask));
  });
  it("the loader is the holo's cell at every tick", async () => {
    expect([...LOADER]).toHaveLength(8);
    for (let tick = 0; tick < 256; tick++) expect(frame(tick)).toBe(text(await ask(1, tick)));
  });
  it("every byte's cell is its braille pattern, U+2800 plus the byte, as the holo encodes it", async () => {
    expect([...CELLS]).toHaveLength(256);
    for (let byte = 0; byte < 256; byte++) {
      expect(CELLS[byte]).toBe(String.fromCodePoint(0x2800 + byte));
      expect(CELLS[byte]).toBe(text(await ask(2, byte)));
    }
  });
  it("a sweep shows and codes exactly what the model says, at every boundary and across a sample", async () => {
    const cases: [number, number, number][] = [];
    for (const length of [0, 1, 5, WIDTH - 1, WIDTH, WIDTH + 1, 40, 2000, 65535])
      for (const start of [0, 1, 7, 100, 65535 - 40])
        for (const offset of [-1, 0, 1, WIDTH - 1, WIDTH, WIDTH + 1, length - 1, length, length + 1, length + WIDTH - 1, length + WIDTH, length + WIDTH + 1])
          cases.push([length, start, Math.max(0, Math.min(65535, start + offset))]);
    // A fixed pseudo-random sample, the same on every run.
    let seed = 89;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) % 65536;
    for (let i = 0; i < 2000; i++) cases.push([next(), next(), next()]);
    for (const [length, start, front] of cases) {
      const answer = await ask(3, ...pair(length), ...pair(start), ...pair(front));
      expect([shown(length, start, front), coded(length, start, front)], `length ${length}, start ${start}, front ${front}`).toEqual([read(answer, 0), read(answer, 2)]);
    }
  });
  it("a sweep lasts what the model says", async () => {
    for (const length of [...Array(700).keys(), 5000, 65535]) expect(duration(length), `length ${length}`).toBe(read(await ask(4, ...pair(length)), 0));
    expect([duration(0), duration(100000)]).toEqual([SWEEP_LEAST_MS, SWEEP_MOST_MS]);
  });
  it("the pace is the model's: 8 frames of 89 ms, a front of 13, a wait unseen for 144 ms", async () => {
    expect([...(await ask(5))]).toEqual([LOADER.length, FRAME_MS, WIDTH, DELAY_MS, ...pair(SWEEP_LEAST_MS), ...pair(SWEEP_MOST_MS)]);
    expect([LOADER.length, FRAME_MS, WIDTH, DELAY_MS, SWEEP_LEAST_MS, SWEEP_MOST_MS]).toEqual([8, 89, 13, 144, 233, 610]);
  });
});

describe("text under a sweep", () => {
  it("a character is drawn as its own first byte, and white space stays", () => {
    expect([..."self-verifying"].map(cellOf).join("")).toBe("⡳⡥⡬⡦⠭⡶⡥⡲⡩⡦⡹⡩⡮⡧");
    expect([cellOf(" "), cellOf("\n")]).toEqual([" ", "\n"]);
    // Beyond ASCII the first byte of the character's UTF-8 encoding: é is C3 A9, 中 is E4 B8 AD, 🙂 is F0 9F 99 82.
    expect(["é", "中", "🙂"].map(cellOf)).toEqual([CELLS[0xc3], CELLS[0xe4], CELLS[0xf0]]);
  });
  it("never changes the length of a line, whatever the front", () => {
    const line = "Identity from the bytes.";
    for (let front = 0; front <= line.length + WIDTH + 2; front++) {
      const parts = sweep(line, 0, front);
      expect(parts.shown.length + parts.coded.length + parts.hidden.length).toBe(line.length);
      expect(line.startsWith(parts.shown) && line.endsWith(parts.hidden)).toBe(true);
    }
    expect(sweep(line, 0, line.length + WIDTH)).toEqual({ shown: line, coded: "", hidden: "" });
  });
});

describe("an answer under a sweep", () => {
  const answer = "A holo is **one file**.\n\n- It carries `its proof`.\n- Anyone can check it [1].";
  const words = "A holo is one file.It carries its proof.Anyone can check it 1.";
  const draw = (front?: number) => renderToStaticMarkup(createElement(AnswerText, { text: answer, sources: [], front }));
  const letters = (html: string) => html.replace(/<[^>]+>/g, "");
  it("keeps every letter in the page, in order, wherever the front stands", () => {
    for (let front = 0; front <= words.length + WIDTH + 1; front++) expect(letters(draw(front)), `front ${front}`).toBe(words);
  });
  it("holds what the front has not reached unseen, and nothing once the sweep is over", () => {
    expect(draw(0)).toContain('class="fd-unseen"');
    expect(draw(words.length + WIDTH)).not.toContain("fd-unseen");
    expect(draw(undefined)).not.toContain("fd-unseen");
    // The cells are drawn in a layer after each run, never between two letters.
    expect(draw(20)).not.toMatch(/fd-dots|fd-cell/);
    expect(draw(20)).toContain('<span aria-hidden="true" class="fd-layer"></span>');
  });
});

describe("every wait and reveal on the site is the same motion", () => {
  const source = (path: string) => readFileSync(join(__dirname, "..", path), "utf8");
  const walk = (dir: string): string[] => readdirSync(join(__dirname, "..", dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
  it("every lazy route waits with the braille cell", () => {
    const fallbacks = source("App.tsx").match(/fallback=\{[^}]*\}/g) ?? [];
    expect(fallbacks.length).toBeGreaterThanOrEqual(7);
    expect(fallbacks.every((f) => f.startsWith("fallback={<RouteWait "))).toBe(true);
  });
  it("no routed page spins, pulses or fades in by another means", () => {
    // The playground is not routed, and Q's orb is its own renderer.
    const routed = ["about", "agent", "blog", "docs", "framework", "motion", "q", "site"].flatMap(walk).filter((f) => /\.tsx?$/.test(f) && !f.endsWith(".generated.ts"));
    expect(routed.length).toBeGreaterThan(20);
    for (const file of routed) expect(source(file), file).not.toMatch(/animate-(spin|pulse|bounce|ping)|Loader2|fd-reveal/);
    expect(source("index.css")).not.toMatch(/fd-reveal/);
  });
  it("Q and the home page move through the site's motion, under the names they already import", async () => {
    const q = await import("@/q/sweep");
    expect([q.SPINNER, q.SPINNER_MS, q.FRONT, q.CELLS]).toEqual([LOADER, FRAME_MS, WIDTH, CELLS]);
    expect(q.sweepMs(40)).toBe(duration(40));
    expect(source("q/Braille.tsx")).toMatch(/from "@\/motion\/Braille"/);
    expect(source("site/BrailleWord.tsx")).toMatch(/from "@\/motion\/Braille"/);
  });
});
