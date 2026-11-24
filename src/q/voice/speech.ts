// An answer as it is said aloud. Q's host sends the words as they are written; this file cuts them
// into things to say, one clause first and then sentence by sentence, and takes out what is read
// with the eyes: citation numbers, emphasis marks, code fences, addresses. No audio and no DOM here.
//
// Only words Q's host has sent are ever spoken, and the host sends none it could still take back.
import type { Level } from "../client";
import { blocks, spans } from "../text";

/** One thing to say. */
export interface Saying {
  /** The words, as a voice says them. */
  text: string;
  /** The sources this part of the answer cites, by number. */
  cites: number[];
  /** How far into the written answer this reaches, so the page can follow the voice. */
  end: number;
}

/** A piece of written answer as words to say, and the sources it cites. */
export function sayable(written: string): { text: string; cites: number[] } {
  const cites: number[] = [];
  const text = written
    .replace(/\[(\d+)\]/g, (_, n: string) => { if (!cites.includes(Number(n))) cites.push(Number(n)); return ""; })
    // A link is said by its words; a bare address is not said at all.
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^\s)]*\)/g, "$1")
    .replace(/<?https?:\/\/[^\s<>)\]]+>?/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/^\s*[-*] /gm, "")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return { text, cites };
}

// Where a sentence ends: its mark, any closing quote or bracket, any citation that follows it, then
// white space. The white space must have arrived, so "3.14" and a sentence still being written wait.
const SENTENCE = /[.!?…]+["')\]]*(?: ?\[\d+\])*(?=\s)|\n+/g;
const CLAUSE = /[,;:—–]+(?: ?\[\d+\])*(?=\s)/g;
const ABBREVIATION = /(?:\b(?:e\.g|i\.e|vs|etc|cf|no|dr|mr|ms|mrs)|\b[A-Za-z])\.$/i;

/** The shortest thing worth saying on its own, and the shortest opening clause worth starting on. */
const MIN = 16;
const MIN_CLAUSE = 24;

/**
 * Cuts an answer into sayings as it arrives. The first is cut at a clause when one is long enough,
 * so Q begins to speak sooner; the rest are whole sentences. Code between fences is never said.
 */
export function splitter() {
  let written = "";
  let done = 0;
  let first = true;

  const cut = (limit: number, last: boolean): Saying[] => {
    const out: Saying[] = [];
    for (;;) {
      const rest = written.slice(done, limit);
      // A fence that has opened and not closed: nothing past it is said until it closes.
      const fence = rest.indexOf("```");
      const closes = fence >= 0 ? rest.indexOf("```", fence + 3) : -1;
      const reach = fence >= 0 && closes < 0 && !last ? fence : rest.length;
      let end = -1;
      const find = (pattern: RegExp, min: number) => {
        pattern.lastIndex = 0;
        for (let match = pattern.exec(rest); match; match = pattern.exec(rest)) {
          const stop = match.index + match[0].length;
          if (stop > reach) return;
          const piece = rest.slice(0, stop);
          if (fence >= 0 && closes >= 0 && stop > fence && stop < closes + 3) continue;
          if (ABBREVIATION.test(piece.trimEnd().replace(/(?: ?\[\d+\])*$/, "")) && !/\n$/.test(piece)) continue;
          if (sayable(strip(piece)).text.length >= min) { end = stop; return; }
        }
      };
      if (first) find(CLAUSE, MIN_CLAUSE);
      const clause = end;
      end = -1;
      find(SENTENCE, MIN);
      // A sentence that ends before the clause would is the better place to stop.
      if (clause >= 0 && (end < 0 || clause < end)) end = clause;
      if (end < 0) {
        if (!last) return out;
        end = rest.length;
        if (end === 0) return out;
      }
      const piece = rest.slice(0, end);
      done += end;
      const { text, cites } = sayable(strip(piece));
      if (text) { out.push({ text, cites, end: done }); first = false; }
      else if (cites.length && out.length) out[out.length - 1].cites.push(...cites.filter((n) => !out[out.length - 1].cites.includes(n)));
      if (last && done >= limit) return out;
    }
  };
  // Code between fences is shown, not said.
  const strip = (piece: string) => piece.replace(/```[\s\S]*?```/g, " ").replace(/```[\s\S]*$/, " ");

  return {
    /** Give the next words; get back whatever can now be said. */
    push(delta: string): Saying[] { written += delta; return cut(written.length, false); },
    /** The answer is whole: whatever is left is said. */
    end(): Saying[] { return cut(written.length, true); },
  };
}

/**
 * How many characters of a written answer the page draws: the same count AnswerText keeps, where a
 * citation is its number, a link its words and marks of emphasis nothing. The voice's place in the
 * written answer becomes, through this, its place in what the page shows.
 */
export function shown(written: string): number {
  const inline = (line: string) => spans(line).reduce((count, span) => count + (span.kind === "cite" ? String(span.n).length : span.text.length), 0);
  return blocks(written).reduce((count, block) => count + (block.kind === "code" ? block.text.length : block.kind === "list" ? block.items.reduce((sum, item) => sum + inline(item), 0) : inline(block.text)), 0);
}

/** A whole answer, already written, as its sayings. */
export function sayings(text: string): Saying[] {
  const parts = splitter();
  return [...parts.push(text), ...parts.end()];
}

/**
 * How sure the answer may sound, said in a few words after it. These are the kernel's claim levels,
 * in the words the page uses for them; the visitor hears the level, not only sees it.
 */
export const CLOSING: Record<Level, string> = {
  build: "That one is proved.",
  "some-true": "That comes from a named source.",
  open: "That is discussion, not established fact.",
};
export const LOW_CONFIDENCE = "I am not fully sure: the sources only partly match your question.";

/** What Q says while an answer is being found. Each is true of the stage it is said at. */
export const LOOKING = "Let me look.";
const NUMBER = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
export const reading = (sources: number) => (sources === 1 ? "One source. Reading." : `${NUMBER[sources] ?? sources} sources. Reading.`);
