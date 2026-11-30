// Makes the built site open as a Prism app in a holospace.
//
// Run after the site is built (dist/ holds the route pages scripts/emit-pages.mjs wrote):
//   1. build the Prism app in holo/ with the pinned prism-code, which proves its theorems and replays its
//      acceptance vectors, and refuse to go on unless that passed;
//   2. put the app at dist/app.holo and the holospace library at dist/holospace/, each library file held to
//      the SHA-256 and size holo-host/library.json pins;
//   3. ask the app itself which of the site's routes it holds, and give each of those the host page
//      (holo-host/host.html) in place of the built one. Routes the app refuses keep the page they had.
//
// Usage: node scripts/holospace-site.mjs [--out dist] [--library <folder holding the release's files>]
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PRISM_CODE = "prism-code@0.11.2";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const option = (name) => { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; };
const out = resolve(root, option("--out") ?? "dist");
const localLibrary = option("--library");
const fail = (message) => { console.error(`holospace-site: ${message}`); process.exit(1); };
if (!existsSync(join(out, "index.html"))) fail(`${relative(root, out)}/index.html is not there: build the site first`);

// prism-code, installed where nothing of the site's own dependencies can change it.
const tools = mkdtempSync(join(tmpdir(), "prism-code-"));
const npm = process.platform === "win32" ? "npm.cmd" : "npm";
execFileSync(npm, ["install", "--prefix", tools, "--no-audit", "--no-fund", "--silent", PRISM_CODE], { stdio: "inherit", shell: process.platform === "win32" });
const cli = join(tools, "node_modules", "prism-code", JSON.parse(readFileSync(join(tools, "node_modules", "prism-code", "package.json"), "utf8")).bin["prism-code"]);

// 1. The app: checked, proved and built by prism-code, or nothing is published.
const report = (() => {
  let text;
  try { text = execFileSync(process.execPath, [cli, "build", "--json"], { cwd: join(root, "holo"), encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }); }
  catch (error) { text = String(error.stdout ?? ""); }
  try { return JSON.parse(text.slice(text.indexOf("{"))); } catch { return null; }
})();
if (!report?.ok) fail(`prism-code build did not pass:\n${JSON.stringify(report?.diagnostics ?? report, null, 1)}`);
const { summary } = report;
if (summary.theoremsVerified !== summary.theoremsDeclared || summary.vectorsPassed !== summary.vectorsTotal || !summary.vectorsTotal) fail("the build reports a theorem unproved or a vector unreplayed");
const holo = readFileSync(join(root, "holo", summary.artifact));
writeFileSync(join(out, "app.holo"), holo);
// The app as its pages ask for it: named by its BLAKE3 label, so a cache may keep it forever.
const appUrl = `/k/${summary.address.slice("blake3:".length)}.holo`;
mkdirSync(join(out, "k"), { recursive: true });
writeFileSync(join(out, appUrl), holo);
// The app's IPFS content ID (CIDv1, raw leaves: what scripts/publish-ipfs.sh adds), so the page can boot the app
// from any IPFS gateway when its own copy is not there. Hashed with kubo when it is on PATH; without it the page
// still runs, from its own copy only.
const appCid = (() => {
  try { return execFileSync(process.env.IPFS ?? "ipfs", ["add", "--only-hash", "-Q", "--cid-version=1", "--raw-leaves", join(root, "holo", summary.artifact)], { encoding: "utf8" }).trim(); }
  catch { console.log("holospace-site: kubo (ipfs) not found; the page will not boot the app from IPFS"); return ""; }
})();
writeFileSync(join(out, "app.holo.json"), JSON.stringify({ schema: "uor-website/app/1", holo: summary.address, bytes: holo.length, theorems: summary.theoremsVerified, vectors: summary.vectorsTotal, built_with: PRISM_CODE }, null, 1) + "\n");

// 2. The holospace library, each file held to its pin.
const pin = JSON.parse(readFileSync(join(root, "holo-host", "library.json"), "utf8"));
// The library's folder is named by the release it was pinned from, so its files never change under one name.
const lib = pin.commit.slice(0, 12);
for (const file of pin.files) {
  const bytes = localLibrary
    ? readFileSync(join(resolve(localLibrary), file.asset))
    : Buffer.from(await (async () => { const url = `${pin.repository}/releases/download/${pin.release}/${file.asset}`; const response = await fetch(url); if (!response.ok) fail(`${url} answered ${response.status}`); return response.arrayBuffer(); })());
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (bytes.length !== file.size || sha256 !== file.sha256) fail(`${file.asset} is not the pinned file: ${bytes.length} bytes, sha256 ${sha256}`);
  mkdirSync(dirname(join(out, "holospace", lib, file.path)), { recursive: true });
  writeFileSync(join(out, "holospace", lib, file.path), bytes);
}
const hostCode = readFileSync(join(root, "holo-host", "host.mjs"), "utf8").replaceAll("/holospace/__LIB__/", `/holospace/${lib}/`);
const hostJs = `/holospace-host.${createHash("sha256").update(hostCode).digest("hex").slice(0, 12)}.mjs`;
writeFileSync(join(out, hostJs), hostCode);

// The Q corner the host page shows beside the app, built with the site's own Vite settings into dist/holospace-q/.
execFileSync(process.execPath, [join(root, "node_modules", "vite", "bin", "vite.js"), "build", "--config", "holo-host/q.vite.config.ts", "--outDir", join(out, "holospace-q"), "--logLevel", "warn"], { cwd: root, stdio: "inherit" });
const siteCss = readdirSync(join(out, "assets")).find((file) => /^index-.*.css$/.test(file));
if (!siteCss) fail("the built site has no stylesheet");
const qJs = `/holospace-q/${readdirSync(join(out, "holospace-q")).find((file) => /^q-corner-.*.js$/.test(file))}`;

// 3. The routes the app holds, by the app's own answer.
const { load } = await import(pathToFileURL(join(tools, "node_modules", "prism-code", "src", "index.mjs")).href).catch(() => import(pathToFileURL(join(tools, "node_modules", "prism-code")).href));
const app = await load(join(out, "app.holo"));
const ask = async (path) => new TextDecoder().decode(await app.dispatch(new TextEncoder().encode(path)));
const candidates = ["/"];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || ["holospace", "holospace-q", "assets", "k"].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (existsSync(join(path, "index.html"))) candidates.push(`/${relative(out, path).split(/[\\/]/).join("/")}/`);
    walk(path);
  }
};
walk(out);
const template = readFileSync(join(root, "holo-host", "host.html"), "utf8");
const twinOf = (path) => [path === "/" ? "/index.md" : `${path.slice(0, -1)}.md`, `${path}index.md`, "/index.md"].find((twin) => existsSync(join(out, twin)));
const held = [];
for (const path of candidates) {
  if (Buffer.byteLength(path) > 64) continue;
  const answer = await ask(path);
  if (answer === "not found") continue;
  held.push(path);
  // The page's title is the one the app gives it, so the tab reads right before the app has started.
  const title = (/^title=(.*)$/m.exec(answer.split("\n\n")[0])?.[1] ?? "UOR Foundation").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  // Own-site URLs relative to the page's depth, so it runs at an origin root and under an IPFS gateway path alike.
  const up = path === "/" ? "./" : "../".repeat(path.split("/").length - 2);
  const relative_ = (html) => html.replace(/(\s(?:src|href|data-holo)=")\/(?!\/)/g, `$1${up}`);
  writeFileSync(join(out, path, "index.html"), relative_(template.replaceAll("{{APP_CID}}", appCid).replaceAll("{{APP_LABEL}}", summary.address).replaceAll("{{PATH}}", path).replaceAll("{{TWIN}}", twinOf(path) ?? "/llms.txt").replaceAll("{{TITLE}}", title).replaceAll("{{SITE_CSS}}", `/assets/${siteCss}`).replaceAll("{{APP_URL}}", appUrl).replaceAll("{{LIB}}", lib).replaceAll("{{HOST_JS}}", hostJs).replaceAll("{{Q_JS}}", qJs)));
}
if (!held.includes("/")) fail("the app does not hold the home page");

// 4. The service worker that keeps every file named by its content (holo-host/sw.js), for this build's files and pages.
const core = [appUrl, ...pin.files.map((file) => `/holospace/${lib}/${file.path}`), hostJs, qJs, `/assets/${siteCss}`];
const build = createHash("sha256").update(JSON.stringify([core, held])).digest("hex").slice(0, 12);
writeFileSync(join(out, "holospace-sw.js"), readFileSync(join(root, "holo-host", "sw.js"), "utf8").replace("{{BUILD}}", build).replace("{{CORE}}", JSON.stringify(core)).replace("{{PAGES}}", JSON.stringify(held)));
console.log(`holospace-site: ${summary.address}, ${summary.theoremsVerified} theorems, ${summary.vectorsTotal} vectors; the app holds ${held.length} of ${candidates.length} routes: ${held.join(" ")}`);
