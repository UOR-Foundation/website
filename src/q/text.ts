// Q's answers are written by a language model, so they are never set as HTML. An answer is read into
// the few forms Q's prompt allows (paragraphs, short lists, code, bold, links, numbered citations),
// and everything else stays plain text. AnswerText.tsx draws these as elements.

export type Block = { kind: "paragraph" | "code"; text: string } | { kind: "list"; items: string[] };

/** An answer as its blocks: fenced code, lists of "- " lines, and paragraphs between blank lines. */
export function blocks(text: string): Block[] {
  const out: Block[] = [];
  let code: string[] | null = null;
  let paragraph: string[] = [];
  let list: string[] = [];
  const flush = () => {
    if (paragraph.length) out.push({ kind: "paragraph", text: paragraph.join("\n") });
    if (list.length) out.push({ kind: "list", items: list });
    paragraph = [];
    list = [];
  };
  for (const line of text.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      if (code) { out.push({ kind: "code", text: code.join("\n") }); code = null; } else { flush(); code = []; }
    } else if (code) code.push(line);
    else if (/^\s*[-*] /.test(line)) { if (paragraph.length) flush(); list.push(line.replace(/^\s*[-*] /, "")); }
    else if (!line.trim()) flush();
    else { if (list.length) flush(); paragraph.push(line); }
  }
  // A fence the model has not closed yet, while the answer is still being written.
  if (code) out.push({ kind: "code", text: code.join("\n") });
  flush();
  return out;
}

export type Span = { kind: "text" | "code" | "bold"; text: string } | { kind: "cite"; n: number } | { kind: "link"; text: string; href: string };

const INLINE = /`([^`]+)`|\*\*([^*]+)\*\*|\[(\d+)\]|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|<?(https?:\/\/[^\s<>)\]]*[^\s<>)\].,;:!?])>?/g;

/** A line as its spans. A link is one only when it is http or https. */
export function spans(text: string): Span[] {
  const out: Span[] = [];
  let at = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index! > at) out.push({ kind: "text", text: text.slice(at, match.index) });
    if (match[1] !== undefined) out.push({ kind: "code", text: match[1] });
    else if (match[2] !== undefined) out.push({ kind: "bold", text: match[2] });
    else if (match[3] !== undefined) out.push({ kind: "cite", n: Number(match[3]) });
    else if (match[4] !== undefined) out.push({ kind: "link", text: match[4], href: match[5] });
    else out.push({ kind: "link", text: match[6], href: match[6] });
    at = match.index! + match[0].length;
  }
  if (at < text.length) out.push({ kind: "text", text: text.slice(at) });
  return out;
}
