// Diagrams for blog posts: HTML for the page, plain text for the .md twin. Referenced by <!-- figure:key --> markers.
type Fig = { html: string; md: string };
const node = (t: string, s = "", cls = "") => `<div class="bl-node ${cls}"><b>${t}</b>${s ? `<span>${s}</span>` : ""}</div>`;

export const FIGURES: Record<string, Fig> = {
  projections: {
    html: `<figure class="bl-fig"><div class="bl-fig-row">${node("LexLean spec", "theorems checked by Lean", "bl-src")}<div class="bl-arrow">→</div>${node("App file", "the rules, the page, the examples and the proof record")}<div class="bl-arrow">→</div>${node("Fingerprint", "identity from content")}</div><figcaption>The app runs the rules in the spec.</figcaption></figure>`,
    md: "```text\nLexLean spec (theorems checked by Lean)\n  -> App file (the rules, the page, the examples and the proof record)\n  -> Fingerprint (identity from content)\n```",
  },
  editors: {
    html: `<figure class="bl-fig"><div class="bl-fig-grid3">${node("AI agent", "")}<div class="bl-arrow bl-ok">writes</div>${node("Spec", "theorems checked by Lean", "bl-src")}${node("AI agent", "")}<div class="bl-arrow">designs</div>${node("Page", "an ordinary web page, not proved")}</div><figcaption>The agent writes the rules and designs the page. Prism builds the app from both.</figcaption></figure>`,
    md: "```text\nAI agent --writes--> Spec (theorems checked by Lean)\nAI agent --designs--> Page (not proved)\nPrism --builds--> App\n```",
  },
  machines: {
    html: `<figure class="bl-fig"><div class="bl-fig-grid3">${["Folder A, Node 22, New York time", "Folder B, Node 24, Tokyo time"].map((m) => node(m, "same project → same bytes → same fingerprint", "bl-src")).join(`<div class="bl-arrow bl-ok">=</div>`)}</div><figcaption>The result does not depend on where it is built.</figcaption></figure>`,
    md: "```text\nFolder A, Node 22, New York time : same project -> same bytes -> same fingerprint\nFolder B, Node 24, Tokyo time    : same project -> same bytes -> same fingerprint\n```",
  },
};

export const applyFigures = (s: string, fmt: "html" | "md") =>
  s.replace(/<!-- figure:(\w+) -->/g, (m, k) => (FIGURES[k] ? FIGURES[k][fmt] : m));
