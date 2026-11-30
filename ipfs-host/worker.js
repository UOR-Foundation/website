// Serves uor.foundation from IPFS. Every file comes from the content ID below; nothing is stored here.
// The deploy sets CID (wrangler deploy --var CID:<cid>); the value here is the fallback.
let CID = "bafybeicj4jitr2sljg4qtpanem7otik4kfmdz6n6k5m7nozrtdijylkvku";

// Tried in order. Filebase holds the pin; the others fetch from the IPFS network.
const GATEWAYS = [
  "https://ipfs.filebase.io/ipfs/",
  "https://dweb.link/ipfs/",
  "https://ipfs.io/ipfs/",
];

// Sites inside this one that answer a missing path with their own 404.html (scripts/prism-site.mjs puts them there).
const SUBSITES = ["/prism/ide/"];

async function fromIpfs(path) {
  let last = null;
  for (const gateway of GATEWAYS) {
    try {
      const response = await fetch(gateway + CID + path, { redirect: "manual", cf: { cacheEverything: true, cacheTtl: 31536000 } });
      if (response.ok || response.status === 404) return response;
      last = response;
    } catch (error) {
      last = error;
    }
  }
  return last instanceof Response ? last : new Response("IPFS gateways unreachable", { status: 502 });
}

// Files whose name is their content: the app by its BLAKE3 label, the holospace library by its release, and the
// build's hashed scripts and styles. A name never names other bytes, so a browser keeps them for a year and never
// asks again. Everything else (pages, unhashed files) is asked for every time, by its IPFS content ID as ETag, and
// answered with 304 while it has not changed: one round trip, no bytes.
// Prism's kernels (prism/objects/<2>/<62>) and Prism IDE's builds (prism/ide/kappa/<64>) are named by their BLAKE3.
const NAMED = /^\/(?:assets\/|k\/[0-9a-f]{64}\.holo$|holospace\/[0-9a-f]{12}\/|holospace-host\.[0-9a-f]{12}\.mjs$|holospace-q\/|prism\/objects\/[0-9a-f]{2}\/[0-9a-f]{62}$|prism\/ide\/kappa\/[0-9a-f]{64}$)/;

function serve(upstream, path, status) {
  const headers = new Headers();
  for (const name of ["content-type", "content-length", "etag", "last-modified"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  // The ETag is the file's own content ID, the last of the gateway's X-Ipfs-Roots: strong, and the same whether or
  // not anything along the way compresses the bytes (a compressing gateway or edge weakens or drops its own).
  const cid = upstream.headers.get("x-ipfs-roots")?.split(",").pop()?.trim();
  if (cid && /^baf[a-z2-7]+$/.test(cid)) headers.set("etag", `"${cid}"`);
  headers.set("x-ipfs-path", "/ipfs/" + CID);
  return policy(new Response(upstream.body, { status: status ?? upstream.status, headers }), path);
}

/** The cache policy for `path`, set on every answer, a cache hit included, so nothing else's default stands. */
function policy(response, path) {
  const out = new Response(response.body, response);
  const named = response.status === 200 && NAMED.test(path);
  out.headers.set("cache-control", named ? "public, max-age=31536000, immutable" : "public, no-cache");
  return out;
}

/** The response, or 304 when the browser already holds these bytes (its ETag is their IPFS content ID). */
function answer(request, response) {
  // A gateway that compresses a file weakens its ETag (W/"<cid>"); the content ID inside is the same either way.
  const strong = (tag) => tag.trim().replace(/^W\//, "");
  const etag = response.headers.get("etag");
  const held = request.headers.get("if-none-match");
  if (etag && held && held.split(",").some((tag) => strong(tag) === strong(etag))) {
    const headers = new Headers(response.headers);
    headers.delete("content-length");
    return new Response(null, { status: 304, headers });
  }
  return response;
}

export default {
  async fetch(request, env, ctx) {
    if (env?.CID) CID = env.CID;
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

    let path = decodeURIComponent(url.pathname);
    // Folders are served by their index.html; send /about to /about/ as GitHub Pages did. A site carried inside this
    // one keeps files with no extension (Prism IDE's builds by label, kappa/<hex>), so its paths are taken as they are.
    const last = path.split("/").pop();
    if (last && !last.includes(".") && !SUBSITES.some((prefix) => path.startsWith(prefix))) {
      url.pathname += "/";
      return Response.redirect(url.toString(), 301);
    }
    if (path.endsWith("/")) path += "index.html";

    const cache = globalThis.caches?.default;
    const key = new Request(url.origin + "/__ipfs/" + CID + path);
    // The edge cache is keyed by the content ID: one lookup, and a key never names other bytes.
    const hit = cache && (await cache.match(key));
    if (hit) return answer(request, policy(hit, path));

    let upstream = await fromIpfs(encodeURI(path));
    let response;
    if (upstream.status === 404) {
      // A site carried inside this one answers its own misses: Prism IDE's 404 page starts the service worker that
      // serves its builds by label (/prism/ide/b/<label>/...), as its own site did on GitHub Pages.
      const own = SUBSITES.find((prefix) => path.startsWith(prefix));
      const missing = own ? `${own}404.html` : "/404.html";
      response = serve(await fromIpfs(missing), missing, 404);
    } else {
      response = serve(upstream, path);
    }
    if (cache && response.status === 200) ctx?.waitUntil?.(cache.put(key, response.clone()));
    return answer(request, response);
  },
};
