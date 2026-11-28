// Serves uor.foundation from IPFS. Every file comes from the content ID below; nothing is stored here.
// The deploy sets CID (wrangler deploy --var CID:<cid>); the value here is the fallback.
let CID = "bafybeicj4jitr2sljg4qtpanem7otik4kfmdz6n6k5m7nozrtdijylkvku";

// Tried in order. Filebase holds the pin; the others fetch from the IPFS network.
const GATEWAYS = [
  "https://ipfs.filebase.io/ipfs/",
  "https://dweb.link/ipfs/",
  "https://ipfs.io/ipfs/",
];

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

function serve(upstream, status) {
  const headers = new Headers();
  for (const name of ["content-type", "content-length", "etag", "last-modified"]) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("cache-control", "public, max-age=300");
  headers.set("x-ipfs-path", "/ipfs/" + CID);
  return new Response(upstream.body, { status: status ?? upstream.status, headers });
}

export default {
  async fetch(request, env, ctx) {
    if (env?.CID) CID = env.CID;
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

    let path = decodeURIComponent(url.pathname);
    // Folders are served by their index.html; send /about to /about/ as GitHub Pages did.
    const last = path.split("/").pop();
    if (last && !last.includes(".")) {
      url.pathname += "/";
      return Response.redirect(url.toString(), 301);
    }
    if (path.endsWith("/")) path += "index.html";

    const cache = globalThis.caches?.default;
    const key = new Request(url.origin + "/__ipfs/" + CID + path);
    const hit = cache && (await cache.match(key));
    if (hit) return hit;

    let upstream = await fromIpfs(encodeURI(path));
    let response;
    if (upstream.status === 404) {
      response = serve(await fromIpfs("/404.html"), 404);
    } else {
      response = serve(upstream);
    }
    if (cache && response.status === 200) ctx?.waitUntil?.(cache.put(key, response.clone()));
    return response;
  },
};
