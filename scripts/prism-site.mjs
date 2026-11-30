// Puts what prism-code needs with GitHub down into the built site, at dist/prism/, so publishing the site carries it
// (holo-host/prism.json names each piece by its BLAKE3 CID).
//
// Run after the site is built. Each piece comes from the first of these that has it, and is refused unless what was
// written hashes to its pinned CID again, by the same hash (BLAKE3):
//   - a file this repository holds (`from`): the bootstrap;
//   - the npm registry (`npm`), for the prism-code tarball, held to its pinned BLAKE3 label and npm integrity;
//   - this machine's IPFS repo, then the IPFS network through a running kubo daemon (bitswap, every block checked
//     against its CID), then IPFS gateways as one CAR (kubo checks every block as it imports).
//
// Usage: node scripts/prism-site.mjs [--out dist]
//   IPFS                 the kubo binary (default ipfs)
//   IPFS_API             a running kubo's RPC API to use, as a multiaddr (default: the repo's own)
//   PRISM_IPFS_GATEWAYS  gateways asked for a CID the node does not find, in order
//                        (default: https://ipfs.filebase.io https://trustless-gateway.link)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const option = (name) => { const at = process.argv.indexOf(name); return at < 0 ? null : process.argv[at + 1]; };
const out = resolve(root, option("--out") ?? "dist");
const ipfs = process.env.IPFS ?? "ipfs";
const gateways = (process.env.PRISM_IPFS_GATEWAYS ?? "https://ipfs.filebase.io https://trustless-gateway.link").split(/[\s,]+/).filter(Boolean);
const fail = (message) => { console.error(`prism-site: ${message}`); process.exit(1); };
// Git Bash rewrites /ipfs/... into a file path unless told not to.
const env = { ...process.env, MSYS_NO_PATHCONV: "1" };
const api = process.env.IPFS_API ? ["--api", process.env.IPFS_API] : [];
const run = (args, input) => execFileSync(ipfs, [...api, ...args], { env, input, encoding: input ? undefined : "utf8", maxBuffer: 1 << 30, stdio: [input ? "pipe" : "ignore", "pipe", "pipe"] });
const tryRun = (args) => { try { run(args); return true; } catch { return false; } };
if (!existsSync(join(out, "index.html"))) fail(`${relative(root, out)}/index.html is not there: build the site first`);

const { prismCode, pins } = JSON.parse(readFileSync(join(root, "holo-host", "prism.json"), "utf8"));
// The hash a CID names its bytes by, so a piece is hashed again the same way: blake3 for every pin here.
const hashName = (cid) => run(["cid", "format", "-f", "%h", cid]).trim();
const hashOf = (path, cid) => run(["add", "-r", "-Q", "--hidden", "--only-hash", "--cid-version=1", "--raw-leaves", `--hash=${hashName(cid)}`, path]).trim();
const target = join(out, "prism");
mkdirSync(target, { recursive: true });

/** The CID into this machine's IPFS repo: held already, or found on the network, or imported from a gateway's CAR. */
async function bring(name, cid) {
  if (tryRun(["block", "stat", "--offline", cid])) return "this IPFS repo";
  // A running daemon finds the providers and fetches over bitswap, every block checked against its CID. `pin add`
  // fetches the whole graph many blocks at a time (a walk such as `dag stat` asks one block at a time, and a large
  // directory can take an hour that way). A fetch that runs out of time keeps the blocks it has, so asking again goes
  // on from there.
  // An empty file is one empty block, which peers do not hand out: kubo would wait for it until the fetch times out
  // (Prism IDE's .nojekyll). Its bytes are known, so it is made here, by the CID's own hash.
  run(["block", "put", "--cid-codec=raw", `--mhtype=${hashName(cid)}`], Buffer.alloc(0));
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (tryRun(["pin", "add", "--progress=false", "--timeout=300s", cid])) return "the IPFS network";
    console.log(`prism-site: ${name} (${cid}) not whole yet from the network, attempt ${attempt} of 3`);
  }
  for (const gateway of gateways) {
    try {
      const response = await fetch(`${gateway.replace(/\/$/, "")}/ipfs/${cid}?format=car`, { headers: { accept: "application/vnd.ipld.car" }, signal: AbortSignal.timeout(600000) });
      if (!response.ok) continue;
      run(["dag", "import", "--pin-roots=false", "--stats=false"], Buffer.from(await response.arrayBuffer()));
      return gateway;
    } catch { /* the next gateway */ }
  }
  return fail(`${name} (${cid}) is not in this IPFS repo, the network did not give it and no gateway did`);
}

for (const [name, pin] of Object.entries(pins)) {
  const { cid } = pin;
  if (!/^b[a-z2-7]{58,}$/.test(cid)) fail(`${name} names ${cid}, not a CIDv1`);
  const at = join(target, name);
  rmSync(at, { recursive: true, force: true });
  let source;
  if (pin.from) {
    copyFileSync(join(root, pin.from), at);
    source = pin.from;
  } else if (pin.npm) {
    // The tarball npm serves, taken only as the release this site names: its BLAKE3 label and its npm integrity.
    const response = await fetch(pin.npm, { signal: AbortSignal.timeout(600000) });
    if (!response.ok) fail(`${pin.npm} answered ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const integrity = `sha512-${createHash("sha512").update(bytes).digest("base64")}`;
    if (integrity !== prismCode.integrity) fail(`${pin.npm} is ${integrity}, not the pinned ${prismCode.integrity}`);
    mkdirSync(at, { recursive: true });
    writeFileSync(join(at, pin.npm.split("/").pop()), bytes);
    source = "npm";
  } else {
    source = await bring(name, cid);
    run(["get", "--offline", "-o", at, `/ipfs/${cid}`]);
  }
  const got = hashOf(at, cid);
  if (got !== cid) fail(`dist/prism/${name} from ${source} hashes to ${got}, not the pinned ${cid}`);
  console.log(`prism-site: dist/prism/${name} is ${cid}, from ${source}`);
}
// The release's labels, published with the site, away from npm.
writeFileSync(join(target, "prism-code.json"), `${JSON.stringify(prismCode, null, 1)}\n`);
console.log(`prism-site: dist/prism/prism-code.json names prism-code ${prismCode.version}, ${prismCode.package}`);
