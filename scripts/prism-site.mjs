// Puts what prism-code needs with no GitHub and no npm into the built site, at dist/prism/, so publishing the site
// pins it (holo-host/prism.json names each piece by its CID).
//
// Run after the site is built. Each pin is read from this machine's IPFS repo (kubo), or, when the repo lacks it,
// imported from IPFS gateways as a CAR (kubo checks every block against its CID as it imports), then written to
// dist/prism/<name>. A piece is refused unless what was written hashes to its CID again.
//
// Usage: node scripts/prism-site.mjs [--out dist]
//   IPFS             the kubo binary (default ipfs)
//   IPFS_API         a running kubo's RPC API to use, as a multiaddr (default: the repo's own)
//   PRISM_IPFS_GATEWAYS  gateways asked for a missing CID, in order (default: https://trustless-gateway.link https://dweb.link)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const option = (name) => { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; };
const out = resolve(root, option("--out") ?? "dist");
const ipfs = process.env.IPFS ?? "ipfs";
const gateways = (process.env.PRISM_IPFS_GATEWAYS ?? "https://trustless-gateway.link https://dweb.link").split(/[\s,]+/).filter(Boolean);
const fail = (message) => { console.error(`prism-site: ${message}`); process.exit(1); };
// Git Bash rewrites /ipfs/... into a file path unless told not to.
const env = { ...process.env, MSYS_NO_PATHCONV: "1" };
const api = process.env.IPFS_API ? ["--api", process.env.IPFS_API] : [];
const run = (args, input) => execFileSync(ipfs, [...api, ...args], { env, input, encoding: input ? undefined : "utf8", maxBuffer: 1 << 30 });
if (!existsSync(join(out, "index.html"))) fail(`${relative(root, out)}/index.html is not there: build the site first`);

const { pins } = JSON.parse(readFileSync(join(root, "holo-host", "prism.json"), "utf8"));
const hashOf = (path) => run(["add", "-r", "-Q", "--hidden", "--only-hash", "--cid-version=1", "--raw-leaves", path]).trim();
const target = join(out, "prism");
mkdirSync(target, { recursive: true });

for (const [name, { cid }] of Object.entries(pins)) {
  if (!/^b[a-z2-7]{58,}$/.test(cid)) fail(`${name} names ${cid}, not a CIDv1`);
  let held = true;
  try { run(["block", "stat", "--offline", cid]); } catch { held = false; }
  if (!held) {
    let imported = false;
    for (const gateway of gateways) {
      try {
        const response = await fetch(`${gateway.replace(/\/$/, "")}/ipfs/${cid}?format=car`, { headers: { accept: "application/vnd.ipld.car" }, signal: AbortSignal.timeout(600000) });
        if (!response.ok) continue;
        run(["dag", "import", "--pin-roots=false", "--stats=false"], Buffer.from(await response.arrayBuffer()));
        imported = true;
        break;
      } catch { /* the next gateway */ }
    }
    if (!imported) fail(`${name} (${cid}) is not in this IPFS repo and no gateway gave it`);
  }
  const at = join(target, name);
  rmSync(at, { recursive: true, force: true });
  run(["get", "--offline", "-o", at, `/ipfs/${cid}`]);
  const got = hashOf(at);
  if (got !== cid) fail(`dist/prism/${name} hashes to ${got}, not the pinned ${cid}`);
  console.log(`prism-site: dist/prism/${name} is ${cid}`);
}
