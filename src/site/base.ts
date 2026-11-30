// Where the site is mounted. On uor.foundation, and on an IPFS subdomain gateway (<cid>.ipfs.dweb.link), the site is
// the whole origin and the base is "/". On an IPFS path gateway (ipfs.io/ipfs/<cid>/, ipfs.filebase.io/ipns/<name>/)
// the site lives under that prefix, so every address the site makes goes through here: site paths in, URLs out.
// The holospace host page (holo-host/host.mjs) and service worker (holo-host/sw.js) carry the same rule.

const MOUNT = /^\/ip[fn]s\/[^/]+\//;

/** The site's base URL path: "/" or "/ipfs/<cid>/" or "/ipns/<name>/". */
export const basePath = (pathname: string = here()): string => MOUNT.exec(pathname)?.[0] ?? "/";

/** The page's URL path; "/" where there is no page (Node, a worker without a location). */
const here = (): string => (typeof location === "object" && location ? location.pathname : "/");

/** The site path of a URL path: "/ipfs/<cid>/blog/" is "/blog/". Always starts with "/". */
export const sitePath = (pathname: string = here()): string => pathname.slice(basePath(pathname).length - 1);

/** The URL path for a site path or a site URL: "/blog/" under "/ipfs/<cid>/" is "/ipfs/<cid>/blog/". Leaves
 *  anything that is not a root-relative path (full URLs, "//host", "#x", "?q") unchanged. */
export const at = (path: string, base: string = basePath()): string =>
  path.startsWith("/") && !path.startsWith("//") && base !== "/" && !path.startsWith(base) ? base + path.slice(1) : path;

/** Sends root-relative links (<a href="/blog/">) to the same page under the base. The site writes its links as site
 *  paths; on a path gateway this puts the prefix in front at the moment a link is followed, so a click, a middle click
 *  or "open in new tab" all land on the right page. Does nothing when the base is "/". */
export function mountLinks(doc: Document = document): void {
  if (basePath() === "/") return;
  const fix = (event: Event) => {
    const link = (event.target as Element | null)?.closest?.("a[href]");
    const raw = link?.getAttribute("href");
    if (link && raw && at(raw) !== raw) link.setAttribute("href", at(raw));
  };
  for (const type of ["mousedown", "click", "auxclick", "keydown", "contextmenu", "focusin"]) doc.addEventListener(type, fix, true);
}
