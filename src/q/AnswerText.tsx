import type { ReactNode } from "react";
import type { Source } from "./client";
import { blocks, spans } from "./text";

// Draws an answer from the forms text.ts reads it into: as elements, never as markup.

function Inline({ text, sources }: { text: string; sources: Source[] }): ReactNode {
  return spans(text).map((span, i) => {
    if (span.kind === "code") return <code key={i} className="rounded bg-[hsl(var(--fd-line)/0.6)] px-1.5 py-0.5 font-mono text-[0.9em]">{span.text}</code>;
    if (span.kind === "bold") return <strong key={i} className="font-semibold text-[hsl(var(--fd-fg))]">{span.text}</strong>;
    if (span.kind === "link") return <a key={i} href={span.href} target="_blank" rel="noreferrer" className="break-words underline decoration-[hsl(var(--fd-line-strong))] underline-offset-4 hover:decoration-[hsl(var(--fd-fg))]">{span.text}</a>;
    if (span.kind === "cite") {
      const source = sources.find((s) => s.n === span.n);
      const mark = <sup className="font-mono text-[0.72em] text-[hsl(var(--fd-dim))]">{span.n}</sup>;
      return source ? <a key={i} href={source.url} target="_blank" rel="noreferrer" aria-label={`Source ${span.n}`} className="mx-0.5 no-underline hover:text-[hsl(var(--fd-fg))]">{mark}</a> : <span key={i}>{mark}</span>;
    }
    return <span key={i}>{span.text}</span>;
  });
}

export default function AnswerText({ text, sources }: { text: string; sources: Source[] }) {
  return (
    <div className="space-y-4 text-[17px] leading-relaxed text-[hsl(var(--fd-fg)/0.92)]">
      {blocks(text).map((block, i) =>
        block.kind === "code" ? (
          <pre key={i} className="overflow-x-auto rounded-xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] p-4 font-mono text-sm"><code>{block.text}</code></pre>
        ) : block.kind === "list" ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-[hsl(var(--fd-dim))]">{block.items.map((item, j) => <li key={j}><Inline text={item} sources={sources} /></li>)}</ul>
        ) : (
          <p key={i} className="whitespace-pre-line"><Inline text={block.text} sources={sources} /></p>
        ),
      )}
    </div>
  );
}
