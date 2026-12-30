// Recomputes every label in Q's voice manifest from the publishers' own files: the BLAKE3 of each
// file's bytes, and for each model its UOR address by uor-addr. Run it to check the manifest, or
// after pinning a new commit: `node scripts/q-voice-labels.mjs`. It downloads about 95 MB and the
// ONNX addresses take minutes; nothing is written.
import { readFile } from "node:fs/promises";
import { kappa as bytesLabel } from "../src/q/voice/blake3.mjs";
import { kappa } from "@uor-foundation/uor-addr";

const source = await readFile(new URL("../src/q/voice/manifest.ts", import.meta.url), "utf8");
const groups = Object.fromEntries([...source.matchAll(/const (\w+) = \{ part: "\w+", repo: "([^"]+)", commit: "([0-9a-f]{40})" \}/g)].map((m) => [m[1], { repo: m[2], commit: m[3] }]));
const files = [...source.matchAll(/\{ \.\.\.(\w+), path: "([^"]+)", bytes: (\d+), label: "(blake3:[0-9a-f]{64})"(?:, model: "(blake3:[0-9a-f]{64})")? \}/g)]
  .map((m) => ({ ...groups[m[1]], path: m[2], bytes: Number(m[3]), label: m[4], model: m[5] }));
if (!files.length) throw new Error("no files read from the manifest: its shape has changed");

let wrong = 0;
for (const file of files) {
  const response = await fetch(`https://huggingface.co/${file.repo}/resolve/${file.commit}/${file.path}`);
  if (!response.ok) throw new Error(`${file.repo}/${file.path}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  const label = bytesLabel(bytes);
  const model = file.model ? (file.path.endsWith(".gguf") ? kappa.ggufAddress(bytes) : kappa.onnxAddress(bytes)) : undefined;
  const ok = bytes.length === file.bytes && label === file.label && model === file.model;
  if (!ok) wrong++;
  console.log(`${ok ? "ok   " : "WRONG"} ${file.repo}/${file.path}\n      ${bytes.length} bytes ${label}${model ? `\n      model ${model}` : ""}`);
}
if (wrong) { console.error(`${wrong} of ${files.length} files do not match the manifest`); process.exit(1); }
console.log(`all ${files.length} files match the manifest`);
