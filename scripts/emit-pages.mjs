// Static routing: emit a real index.html for every site route and a 404.html SPA fallback, so deep links serve
// 200 responses and render the right page. Route HTML is the built index.html with its own-site URLs made relative
// to the route's depth, so a page works at an origin root (uor.foundation) and under an IPFS gateway path
// (/ipfs/<cid>/) alike; the app reads its route through src/site/base.ts.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const dist = resolve(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const indexHtml = readFileSync(join(dist, "index.html"), "utf8");
// Own-site src/href values ("./assets/x.js" from the relative build, "/llms.txt" written by hand) from `up`, the
// way back to the site root from the page: "./" for the root page, "../../" two levels down.
const fromRoot = (up) => indexHtml.replace(/(\s(?:src|href)=")(?:\.\/|\/(?!\/))/g, `$1${up}`);
writeFileSync(join(dist, "index.html"), fromRoot("./"));

// Anything the host cannot match serves 404.html with the URL unchanged, so the app still routes from the address
// bar. Its depth is not known, so its URLs start at the origin root (the uor.foundation Worker serves it).
writeFileSync(join(dist, "404.html"), fromRoot("/"));

const mdFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.name.endsWith(".md")) mdFiles.push(relative(dist, path).split(/[\\/]/).join("/"));
  }
};
walk(dist);

// Markdown twins that are agent feeds or conveniences, not app routes.
const skip = new Set([
  "index.md",
  "docs/llms-full.md",
  "docs/requests.md",
  "docs/coming-from-containers.md",
]);

const routes = new Set(["docs", "blog"]);
for (const file of mdFiles) {
  if (skip.has(file)) continue;
  if (file.startsWith("docs/")) routes.add(`docs/${file.slice(5, -3)}`);
  else if (file.startsWith("blog/")) routes.add(`blog/${file.slice(5, -3)}`);
  else if (file === "about.md") routes.add("about");
  else if (file === "q.md") routes.add("q");
  else if (file === "framework.md") routes.add("framework");
  else if (file === "agents/index.md") routes.add("agents");
  else if (file === "agents/discord.md") routes.add("agents/discord");
}

for (const route of routes) {
  mkdirSync(join(dist, route), { recursive: true });
  writeFileSync(join(dist, route, "index.html"), fromRoot("../".repeat(route.split("/").length)));
}

console.log(`emit-pages: ${routes.size} route pages + 404.html`);
