// The live site's page. It runs nothing of the site itself: it opens the site's Prism app in a holospace.
//
// The app is one file, /app.holo, named by the BLAKE3 label this page was built with. The bytes are taken only
// if they are that label, then judged by the holospace kernel (seal, members, provenance, the app's own
// acceptance vectors) before anything of them runs. A verified app runs as a container in a worker of its own,
// under the holospace's limits, and its View is mounted in a sandboxed frame with an opaque origin and no
// network. This page gives the frame one thing more than the holospace shell does: links that leave the site
// may open in a new tab.
import { openHolospace, labelOf, viewDocument, viewFiles, serveIntents } from "/holospace/holospace.bundle.mjs";

const LABEL = document.documentElement.dataset.app;
const HOLO = "/app.holo";
const PATH = /^\/[a-z0-9/-]*$/;
const status = document.getElementById("status");
const frame = document.getElementById("view");
const say = (text) => { status.textContent = text; };
const state = (window.holospace = { ready: false, verdict: null, error: null, app: null });

// The site's address for a page of the app: the path, with its trailing slash.
const here = () => { const path = location.pathname.endsWith("/") ? location.pathname : `${location.pathname}/`; return path.length <= 64 && PATH.test(path) ? path : "/"; };

async function begin() {
  if (!/^blake3:[0-9a-f]{64}$/.test(LABEL ?? "")) throw Object.assign(new Error("this page names no app"), { code: "app.address" });
  say("Opening the holospace…");
  const h = await openHolospace({ base: new URL("/holospace/", location.href) });

  // The app's bytes: this browser's copy if it holds one under the label, else the published file, once.
  let bytes = await h.store.getBlob(LABEL).catch(() => null);
  if (bytes === null) {
    say("Fetching the app…");
    const response = await fetch(HOLO, { cache: "no-cache" });
    if (!response.ok) throw Object.assign(new Error(`${HOLO} answered ${response.status}`), { code: "app.fetch" });
    bytes = new Uint8Array(await response.arrayBuffer());
    if (labelOf(bytes) !== LABEL) throw Object.assign(new Error(`the bytes at ${HOLO} are ${labelOf(bytes)}, not the app this page was built for`), { code: "app.altered" });
    if (h.store.writable !== false) await h.store.putBlob(bytes).catch(() => {});
  }

  say("Verifying the app…");
  const opened = await h.open(bytes, { prove: false });
  state.verdict = opened.verdict;
  if (opened.verdict !== "verified") throw Object.assign(new Error(`the app was judged ${opened.verdict}${opened.error ? ` (${opened.error})` : ""} and was not run`), { code: "app.blocked" });
  if (!opened.view) throw Object.assign(new Error("the app carries no View"), { code: "app.view" });

  const space = await h.app({ address: LABEL });
  // A container: the app in a worker of its own, held to the holospace's limits. A holo too old to be one runs in the page.
  const container = await h.contain({ bytes, opened, space: space.space }).catch((error) => { if (error?.code !== "archive.magic") throw error; return null; });
  const runner = container ?? h.run(opened);
  state.app = { address: LABEL, id: space.id, name: opened.name, examples: `${opened.replay.passed}/${opened.replay.total}`, container: container !== null };

  serveIntents(frame, async (request) => (await runner.step(request)).at(-1) ?? "", { maximum: 4096 });

  // The address bar follows the page the View shows, and Back and Forward lead the View.
  let shown = here();
  addEventListener("message", (event) => {
    if (event.source !== frame.contentWindow || typeof event.data !== "object" || event.data === null) return;
    const path = event.data.sitePath;
    if (typeof path !== "string" || path.length > 64 || !PATH.test(path) || path === shown) return;
    shown = path;
    history.pushState({ path }, "", path);
  });
  addEventListener("popstate", () => { shown = here(); frame.contentWindow?.postMessage({ sitePath: shown }, "*"); });

  // The View's one document, told which page to open first.
  const first = shown.replace(/[^a-z0-9/-]/g, "");
  frame.srcdoc = viewDocument(viewFiles(opened.view)).replace(/<html\b/i, `<html data-path="${first}"`);
  frame.addEventListener("load", () => { frame.hidden = false; status.hidden = true; state.ready = true; }, { once: true });
}

begin().catch((error) => {
  state.error = error?.code ?? "host.failed";
  state.ready = true;
  frame.hidden = true;
  status.hidden = false;
  document.getElementById("refused").hidden = false;
  say(`Not opened: ${error?.message ?? error}`);
});
