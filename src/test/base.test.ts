// The site runs at an origin root (uor.foundation, an IPFS subdomain gateway) and under an IPFS path gateway
// (/ipfs/<cid>/, /ipns/<name>/). These hold the rules for that (src/site/base.ts) and keep the code to them.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { at, basePath, sitePath } from "@/site/base";

const CID = "/ipfs/bafybeidrwebosbqwd6mdfsa5mbzq7ccfqzp7wmbnuafh36k474qv4zpl5m/";

describe("the site's base", () => {
  it("is the origin root unless a gateway path puts the site under a prefix", () => {
    expect(basePath("/")).toBe("/");
    expect(basePath("/blog/uor-framework-launch/")).toBe("/");
    expect(basePath(`${CID}blog/`)).toBe(CID);
    expect(basePath("/ipns/uor.foundation/docs/")).toBe("/ipns/uor.foundation/");
    expect(basePath("/ipns/k51qzi5uqu5djc9o6rb3kwvh3dloxiezkiq5rni2cmqu06wv2dcf1y3ilel5p6/")).toBe("/ipns/k51qzi5uqu5djc9o6rb3kwvh3dloxiezkiq5rni2cmqu06wv2dcf1y3ilel5p6/");
  });

  it("reads the same site path under any base", () => {
    for (const path of ["/", "/blog/", "/docs/guides/serve", "/about/"]) {
      expect(sitePath(path)).toBe(path);
      expect(sitePath(CID + path.slice(1))).toBe(path);
    }
  });

  it("puts the base in front of site paths only", () => {
    expect(at("/blog/", "/")).toBe("/blog/");
    expect(at("/blog/", CID)).toBe(`${CID}blog/`);
    expect(at(`${CID}blog/`, CID)).toBe(`${CID}blog/`);
    for (const other of ["https://uor.foundation/", "//cdn.example/x.js", "#nouns", "?q=1", "blog/"]) expect(at(other, CID)).toBe(other);
  });
});

// Source files that run in the browser. The playground is neither routed nor linked (AGENTS.md).
const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return ["test", "playground"].includes(entry.name) ? [] : sources(path);
    return /\.(ts|tsx|mjs)$/.test(entry.name) && !entry.name.endsWith(".generated.ts") ? [path] : [];
  });
const files = [...sources("src"), "holo-host/host.mjs", "holo-host/q-corner.tsx"].filter((file) => !file.replace(/\\/g, "/").endsWith("src/site/base.ts"));

describe("the code stays prefix-safe", () => {
  it("reads the page's route through sitePath, never location.pathname", () => {
    const offenders = files.filter((file) => /location\.pathname/.test(readFileSync(file, "utf8")) && !file.endsWith("host.mjs"));
    expect(offenders).toEqual([]);
  });

  it("loads nothing of its own from a root-absolute URL", () => {
    // fetch("/x"), import("/x"), new URL("/x", …), new Worker("/x"), register("/x"), location.replace("/x"), pushState(…, "/x")
    const rootLoad = /(?:fetch|import|\bfrom|new URL|new Worker|register|location\.(?:replace|assign)|pushState\([^,]*,[^,]*,)\s*\(?\s*[`"']\/(?!\/)/;
    const offenders = files.filter((file) => rootLoad.test(readFileSync(file, "utf8")));
    expect(offenders).toEqual([]);
  });
});
