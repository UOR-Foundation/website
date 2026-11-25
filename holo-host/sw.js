// The site's service worker, for the pages its Prism app holds. scripts/holospace-site.mjs writes it to
// /holospace-sw.js with the three lists below filled in for one build.
//
// Every file the app's pages need is named by its content: the app by its BLAKE3 label (/k/<label>.holo), the
// holospace library by the release it was pinned from, and the scripts and styles by their hashes. A file named
// by its content never changes, so it is served from this cache, forever, with no request at all. That is what
// makes a returning visit start with nothing from the network; the holospace still checks the app's bytes
// against their label and judges them before anything of them runs, so this cache is a speed-up, never a trust.
//
// A page address (/, /about/, …) is the one thing not named by content: it is answered from the cache at once
// and fetched again behind it, so a new release reaches a visitor on their next visit.

const BUILD = "{{BUILD}}";
/** Files named by their content that every page of the app needs: fetched when this worker installs. */
const CORE = {{CORE}};
/** The page addresses the app holds. Every other address is left to the network as if this worker were not here. */
const PAGES = new Set({{PAGES}});
const FILES = "uor-site-files";
const PAGE_CACHE = `uor-site-pages-${BUILD}`;
// Paths whose names carry their content's label or hash.
const NAMED = [/^\/k\/[0-9a-f]{64}\.holo$/, /^\/holospace\/[0-9a-f]{12}\//, /^\/assets\//, /^\/holospace-q\//, /^\/holospace-host\.[0-9a-f]{12}\.mjs$/];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const files = await caches.open(FILES);
    // Most of these were just fetched by the page that installed this worker, so the browser's own cache answers.
    await Promise.allSettled(CORE.map(async (path) => { if (!(await files.match(path))) { const response = await fetch(path, { cache: "force-cache" }); if (response.ok) await files.put(path, response); } }));
    const pages = await caches.open(PAGE_CACHE);
    await Promise.allSettled([...PAGES].map(async (path) => { const response = await fetch(path, { cache: "no-cache" }); if (response.ok) await pages.put(path, response); }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    // Pages of earlier builds go. Of the apps, this release's and the one before stay: a page of the release before
    // may still be opening when this worker takes over, and it names the app it was built with.
    for (const name of await caches.keys()) if (name.startsWith("uor-site-pages-") && name !== PAGE_CACHE) await caches.delete(name);
    const files = await caches.open(FILES);
    const before = await files.match("/__core").then((response) => (response ? response.json() : [])).catch(() => []);
    const keep = new Set([...CORE, ...before]);
    for (const request of await files.keys()) { const path = new URL(request.url).pathname; if (/^\/k\//.test(path) && !keep.has(path)) await files.delete(request); }
    await files.put("/__core", new Response(JSON.stringify(CORE), { headers: { "content-type": "application/json" } }));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== location.origin) return;
  const path = url.pathname;
  if (NAMED.some((pattern) => pattern.test(path))) { event.respondWith(named(request, path)); return; }
  if (request.mode === "navigate" && PAGES.has(path)) event.respondWith(page(event, path));
});

/** A file named by its content: the cached copy if there is one, else the network's, kept. */
async function named(request, path) {
  const files = await caches.open(FILES);
  const kept = await files.match(path);
  if (kept) return kept;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") files.put(path, response.clone()).catch(() => {});
  return response;
}

/** A page address: the cached page at once, fetched again behind it for the next visit. */
async function page(event, path) {
  const pages = await caches.open(PAGE_CACHE);
  const kept = await pages.match(path);
  const fresh = fetch(event.request).then((response) => { if (response.ok) pages.put(path, response.clone()).catch(() => {}); return response; });
  if (kept) { event.waitUntil(fresh.catch(() => {})); return kept; }
  return fresh;
}
