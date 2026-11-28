// The live site's page for every address the site's Prism app holds. It runs nothing of the site itself: it opens
// the app in a holospace.
//
// The app is one file, /app.holo, named by the BLAKE3 label this page was built with. The bytes are taken only if
// they are that label, then judged by the holospace kernel (seal, members, provenance, the app's own acceptance
// vectors) before anything of them runs. A verified app runs as a container in a worker of its own, under the
// holospace's limits, and its View is mounted in a sandboxed frame with an opaque origin and no network.
//
// This page gives the frame four things more than the holospace shell does, each named where it is given:
// fonts the View carries (font-src data:), string evaluation ('unsafe-eval', for the digit reader one post
// embeds), the clipboard, and new tabs for links that leave the site. None admits anything from the network.
//
// It is fast because every file it needs is named by its content (see /holospace-sw.js): the library by the release
// it was pinned from (__LIB__ below, filled in by scripts/holospace-site.mjs), the app by its label. A returning
// visit takes all of them from the service worker's cache with no request, and the View document, a function of
// the app's bytes alone, is kept under the app's label once it has been built for a verified app.
//
// The site may be mounted under a prefix: an IPFS path gateway serves it at /ipfs/<cid>/ or /ipns/<name>/ (the
// same rule as src/site/base.ts). Every file is named relative to this module, and addresses of the site are
// paths below BASE. A path gateway's origin is shared by every site it serves, so there this page keeps nothing
// in the origin's storage it would later trust: no service worker, no cached View, and the app's label is checked
// on every copy, wherever it came from.
import { openHolospace, labelOf, viewDocument, viewFiles, serveIntents, VIEW_POLICY } from "./holospace/__LIB__/holospace.bundle.mjs";

const BASE = /^\/ip[fn]s\/[^/]+\//.exec(location.pathname)?.[0] ?? "/";
const SHARED = BASE !== "/";
/** The URL path for a site address ("/blog/" → "/ipfs/<cid>/blog/"). */
const at = (address) => BASE + address.slice(1);
const LABEL = document.documentElement.dataset.app;
const HOLO = document.documentElement.dataset.holo ?? "app.holo";
// The app's IPFS content ID. The bytes are trusted for their BLAKE3 label alone, so where they come from does not
// matter: this page's own copy first, then any IPFS gateway, the first that answers with the right bytes.
const CID = document.documentElement.dataset.holoCid;
const GATEWAYS = ["https://ipfs.filebase.io", "https://trustless-gateway.link", "https://dweb.link", "https://ipfs.io"];
/** The app's bytes from `url`, or null if that source does not hold exactly the app this page names. */
const take = async (url) => {
  const response = await fetch(url);
  if (!response.ok) return null;
  const bytes = new Uint8Array(await response.arrayBuffer());
  return labelOf(bytes) === LABEL ? bytes : null;
};
const fromIpfs = () => {
  if (!/^baf[a-z2-7]{50,}$/.test(CID ?? "")) return Promise.reject(new Error("no IPFS content ID"));
  return Promise.any(GATEWAYS.map((gateway) => take(`${gateway}/ipfs/${CID}`).then((bytes) => bytes ?? Promise.reject(new Error(gateway)))));
};
// The app's file is asked for at once, beside the library and the kernel, not after them; the page preloads it.
const fetching = fetch(HOLO).catch((error) => error);
const DOCS = "uor-site-docs";
// An address of the site, as the View and this page pass it: a path, an optional query and an optional section.
const ADDRESS = /^(\/[a-z0-9/._-]*)(\?[a-z0-9=&_-]*)?(#[a-z0-9_-]*)?$/i;
const status = document.getElementById("status");
const frame = document.getElementById("view");
const state = (window.holospace = { ready: false, verdict: null, error: null, app: null });

// The site's wait (src/motion): one braille cell turning, unseen for the first 144 ms so a fast start shows nothing.
const LOADER = "⠙⠸⢰⣠⣄⡆⠇⠋";
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let tick = 0;
const turning = calm ? 0 : setInterval(() => { tick += 1; status.textContent = LOADER[tick % LOADER.length]; }, 89);
setTimeout(() => { status.style.visibility = "visible"; }, 144);
const stopWaiting = () => { clearInterval(turning); status.hidden = true; };

const here = () => { const address = `${location.pathname.slice(BASE.length - 1)}${location.search}${location.hash}`; return address.length <= 128 && ADDRESS.test(address) ? address : "/"; };
const sameSite = (address) => typeof address === "string" && address.length <= 256 && ADDRESS.test(address);

async function begin() {
  if (!/^blake3:[0-9a-f]{64}$/.test(LABEL ?? "")) throw Object.assign(new Error("this page names no app"), { code: "app.address" });
  const h = await openHolospace({ base: new URL("./holospace/__LIB__/", import.meta.url) });

  // The app's bytes: this browser's copy if it holds one under the label, else the published file, once.
  let bytes = await h.store.getBlob(LABEL).catch(() => null);
  if (bytes !== null && labelOf(bytes) !== LABEL) bytes = null;
  if (bytes === null) {
    const response = await fetching;
    if (response instanceof Response && response.ok) {
      bytes = new Uint8Array(await response.arrayBuffer());
      if (labelOf(bytes) !== LABEL) bytes = null;
    }
    // Not here, or not the app: boot it from IPFS by its content ID, held to the same label.
    if (bytes === null) bytes = await fromIpfs().catch(() => null);
    if (bytes === null) throw Object.assign(new Error(`the app ${LABEL} is not at ${HOLO} and no IPFS gateway gave it`), { code: "app.fetch" });
    if (h.store.writable !== false) await h.store.putBlob(bytes).catch(() => {});
  }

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

  // What the View says: the page it shows (the address bar follows), that page's title, and a page of the site
  // the app does not hold (this page goes there, or opens it in a new tab). Each is only an address or a title.
  let shown = here();
  // The Q corner beside the frame (holo-host/q-corner.tsx) shows itself on the home page only.
  const page = () => dispatchEvent(new CustomEvent("site:page", { detail: shown.split(/[?#]/)[0] }));
  addEventListener("message", (event) => {
    if (event.source !== frame.contentWindow || typeof event.data !== "object" || event.data === null) return;
    const { sitePath, siteTitle, siteGo, newTab } = event.data;
    if (sameSite(sitePath) && sitePath !== shown) { shown = sitePath; history.pushState({ address: sitePath }, "", at(sitePath)); page(); }
    if (typeof siteTitle === "string" && siteTitle.length > 0 && siteTitle.length <= 200) document.title = siteTitle;
    if (sameSite(siteGo)) { if (newTab === true) window.open(at(siteGo), "_blank", "noopener"); else location.assign(at(siteGo)); }
  });
  addEventListener("popstate", () => { shown = here(); page(); frame.contentWindow?.postMessage({ sitePath: shown }, "*"); });

  // The View's one document, told which address to open first. Its policy admits the fonts it carries, and nothing more.
  // Two more words than the holospace shell gives: the fonts the View carries, and string evaluation, which the
  // LexLean post's digit reader (a page the View carries) runs on. Neither admits anything from the network.
  const policy = `${VIEW_POLICY.replace("script-src 'unsafe-inline' data:", "script-src 'unsafe-inline' 'unsafe-eval' data:")}; font-src data:`;
  if (!policy.includes("'unsafe-eval'")) throw Object.assign(new Error("the View policy is not the one this page was written for"), { code: "host.policy" });
  // The View document is a function of the app's bytes and this page's policy, so it is kept under the app's label.
  const docs = typeof caches === "object" && !SHARED ? await caches.open(DOCS).catch(() => null) : null;
  const key = `/__view/${LABEL.slice(7)}/${(await sha256Hex(policy)).slice(0, 16)}`;
  let built = await docs?.match(key).then((response) => response?.text()).catch(() => undefined);
  if (typeof built !== "string") {
    built = viewDocument(viewFiles(opened.view)).replace(VIEW_POLICY, policy);
    docs?.put(key, new Response(built, { headers: { "content-type": "text/html" } })).catch(() => {});
  }
  const document_ = built.replace(/<html\b/i, `<html data-path="${shown.replace(/[^a-z0-9/._?=&#-]/gi, "")}"`);
  frame.srcdoc = document_;
  frame.addEventListener("load", () => { stopWaiting(); frame.hidden = false; state.ready = true; page(); }, { once: true });
}

const sha256Hex = async (text) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");

// The service worker that keeps every file named by its content, registered once the page is up.
const keep = () => { if ("serviceWorker" in navigator && !SHARED) navigator.serviceWorker.register(new URL("./holospace-sw.js", import.meta.url)).catch(() => {}); };

begin().then(() => (window.requestIdleCallback ?? setTimeout)(keep)).catch((error) => {
  state.error = error?.code ?? "host.failed";
  state.ready = true;
  stopWaiting();
  frame.hidden = true;
  const refused = document.getElementById("refused");
  refused.hidden = false;
  refused.prepend(`Not opened: ${error?.message ?? error}. `);
});
