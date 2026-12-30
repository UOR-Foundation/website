import type { ReactNode } from "react";
import { Swept } from "./Braille";
import type { Source } from "./client";
import { blocks, spans } from "./text";

// Draws an answer from the forms text.ts reads it into: as elements, never as markup. While an answer that
// arrived whole is being decoded, `front` is where the sweep stands; the text keeps its place throughout.

export default function AnswerText({ text, sources, front }: { text: string; sources: Source[]; front?: number }) {
  // Where the next run of text starts in the whole answer, so one sweep crosses every block in order.
  let at = 0;
  const run = (piece: string): ReactNode => {
    const start = at;
    at += piece.length;
    return <Swept text={piece} start={start} front={front} />;
  };
  const inline = (line: string): ReactNode =>
    spans(line).map((span, i) => {
      if (span.kind === "code") return <code key={i} className="rounded bg-[hsl(var(--fd-fg)/0.08)] px-1.5 py-0.5 font-mono text-[0.88em]">{run(span.text)}</code>;
      if (span.kind === "bold") return <strong key={i} className="font-semibold text-[hsl(var(--fd-fg))]">{run(span.text)}</strong>;
      if (span.kind === "link") return <a key={i} href={span.href} target="_blank" rel="noreferrer" className="break-words underline decoration-[hsl(var(--fd-line-strong))] underline-offset-4 hover:decoration-[hsl(var(--fd-fg))]">{run(span.text)}</a>;
      if (span.kind === "cite") {
        const source = sources.find((s) => s.n === span.n);
        const mark = <sup className="font-mono text-[0.72em] text-[hsl(var(--fd-dim))]">{run(String(span.n))}</sup>;
        return source ? <a key={i} href={source.url} target="_blank" rel="noreferrer" aria-label={`Source ${span.n}`} className="mx-0.5 no-underline hover:text-[hsl(var(--fd-fg))]">{mark}</a> : <span key={i}>{mark}</span>;
      }
      return <span key={i}>{run(span.text)}</span>;
    });
  return (
    <div className="space-y-[13px] text-base leading-[1.618] text-[hsl(var(--fd-fg)/0.92)]">
      {blocks(text).map((block, i) =>
        block.kind === "code" ? (
          <pre key={i} className="whitespace-pre-wrap rounded-[13px] bg-[hsl(var(--fd-fg)/0.05)] px-[21px] py-[13px] font-mono text-[13px] leading-[21px] [overflow-wrap:anywhere]"><code>{run(block.text)}</code></pre>
        ) : block.kind === "list" ? (
          <ul key={i} className="list-disc space-y-[5px] pl-[21px] marker:text-[hsl(var(--fd-dim))]">{block.items.map((item, j) => <li key={j}>{inline(item)}</li>)}</ul>
        ) : (
          <p key={i} className="whitespace-pre-line">{inline(block.text)}</p>
        ),
      )}
    </div>
  );
}
