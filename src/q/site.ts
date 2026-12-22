// Q on the website: where Q is reached, and the words the page and its Markdown twin share.
import { at } from "../site/base";
import { DISCORD_URL } from "../site/links";

/** Q's public address, as other agents are told it. */
export const Q_PUBLIC = "https://q.uor.foundation";

/** Q's host, the web adapter of UOR-Foundation/q. Empty means Q is not offered. */
export const Q_API: string = (import.meta.env?.VITE_Q_API as string | undefined) ?? Q_PUBLIC;

/** Q's kernel, served by the site itself (public/q/app.holo, a copy of src/q/fixtures/q.holo) so Q opens with no outside host. */
export const Q_HOLO_URL: string = (import.meta.env?.VITE_Q_HOLO_URL as string | undefined) ?? at("/q/app.holo");

export const Q_REPOSITORY = "https://github.com/UOR-Foundation/community/tree/main/q";

/** The orb is Hologram OS's, copied byte for byte from apps/q/core/holo-orb.js (MIT). A test holds the copy to this label. */
export const ORB_SOURCE = "https://github.com/Hologram-Technologies/hologram-os/blob/main/apps/q/core/holo-orb.js";
export const ORB_LABEL = "blake3:a96d0a013d32eaf61a5c3165995312bd948d85639519452446087be2c73cea3c";

export const Q_TITLE = "Ask Q";
/** The one line a visitor reads before asking. */
export const Q_GREETING = "What do you want to know?";
export const Q_LEAD = "Q is the UOR Foundation's agent. It answers from the Foundation's public sources, cites each one, and says how sure it is.";

export const Q_PARAGRAPHS = [
  "Why: an answer about UOR is only useful if you can check it. Q names every source by its content address, and every decision Q makes (what it may cite, how sure it may sound, what it must withhold) is a rule proved in Lean.",
  "How: your browser runs the same decision kernel Q runs and checks each answer with it. A question someone asked before is read back by its content address in one step, without sending your words. A new question goes to Q's host, which finds the sources and writes the answer.",
  `What: ask at /q/. Q also answers on Discord: ${DISCORD_URL}. Source, proofs and protocol: ${Q_REPOSITORY}`,
] as const;

/** What the page tells a visitor about their question: one line there, in full in the Markdown twin. */
export const Q_PRIVACY = "Public sources only. A new question is stored without your name.";
export const Q_PRIVACY_FULL = "Only public sources are used: nothing from Discord is ever shown here, a rule proved in Q's kernel. A new question is kept by Q's host to reuse its answer, without your name or address.";

/** What a visitor is told about talking with Q: one line by the microphone, in full in the Markdown twin. */
export const Q_VOICE_PRIVACY = "Your voice stays in this browser. Only the words of a new question are sent.";
export const Q_VOICE_FULL = "You can also talk with Q: press the microphone, and interrupt whenever you like. Q then says its answers aloud; each is on the page in full as soon as it is written. Until you press it Q is silent and nothing of the voice is fetched. Hearing and speech run in your browser on three open models (Silero, Moonshine and Phonon), about 100 MB, fetched once from a static host and kept only if their bytes have the content addresses this site names. Your voice never leaves the browser. What is sent is the words of a new question and, for a follow-up, the addresses of the earlier answers it builds on.";

/** What the browser's check does and does not establish. */
export const Q_CHECK_LIMIT = "This checks the answer against Q's kernel and its sources' addresses. It cannot check that the model's sentences follow from the sources.";

/**
 * How another agent uses Q. One source for /q.md, /agents.md, /llms.txt and /.well-known/agents.json;
 * Q's host serves its own manual at `manual`, which is the authority when the two differ.
 */
export const Q_FOR_AGENTS = {
  manual: `${Q_PUBLIC}/`,
  ask: `${Q_PUBLIC}/ask?q={question}`,
  // One of Q's suggested questions: its answer is already computed, so reading the example costs nothing.
  example: `${Q_PUBLIC}/ask?q=What+is+a+holo%3F`,
  mcp: `${Q_PUBLIC}/mcp`,
  tools: ["ask", "search", "status", "community_apps", "community_decide"],
  stored: "A new question is kept to reuse its answer, without the caller's name or address. Put nothing private in one.",
} as const;

/** The one line a map of the site gives Q. */
export const Q_FOR_AGENTS_LINE = `Have a question about UOR, Prism or LexLean? Ask Q, the Foundation's agent: \`GET ${Q_FOR_AGENTS.ask}\` returns a cited answer as Markdown, with no key. Details: [/q.md](/q.md).`;

export function qAgentsSection(heading = "## For agents") {
  return [
    heading, "",
    "Ask Q with one request. No key, no account.", "",
    "```", `GET ${Q_FOR_AGENTS.example}`, "```", "",
    'The answer is Markdown: the text, its numbered sources by content address, and a claim level. Send `Accept: application/json` for the answer record instead. To keep a question out of the URL, POST `{"question": "..."}` to the same address with that header.', "",
    `Connect Q as a tool: it is an MCP server over Streamable HTTP at ${Q_FOR_AGENTS.mcp}, with no sign-in. Tools: ${Q_FOR_AGENTS.tools.map((t) => `\`${t}\``).join(", ")}.`, "",
    `- ${Q_FOR_AGENTS.stored}`,
    "- A new answer takes 10 to 15 seconds. The same question again is read back in milliseconds.",
    `- Limits, and how to check an answer yourself: ${Q_FOR_AGENTS.manual}`, "",
  ].join("\n");
}

export function qMarkdown() {
  return [`# ${Q_TITLE}`, Q_LEAD, ...Q_PARAGRAPHS, Q_VOICE_FULL, Q_PRIVACY_FULL, qAgentsSection()].join("\n\n");
}
