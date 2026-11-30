#!/usr/bin/env node
/**
 * prism-code from IPFS, checked before it runs. No npm, no GitHub, no dependency.
 *
 *   node prism-init.mjs init <app>          then, in <app>, the commands init prints
 *
 * It asks IPFS gateways for the prism-code tarball as a CAR (the trustless gateway format), checks every block against
 * the BLAKE3 its CID names (the UOR content address; sha2-256 CIDs are read too), rebuilds the file from the blocks the
 * pinned CID reaches, and takes it only when its BLAKE3 κ-label and its npm integrity (SHA-512) are the pinned ones. It
 * unpacks it under ~/.prism/bootstrap/<cid>/ and runs its bin with this node. A gateway is never trusted: bytes that
 * are not the pinned ones are refused, and the next gateway is asked. This file is one raw block on IPFS, added with
 * BLAKE3, so its CID's digest is the BLAKE3 of its bytes: whoever has the CID can check this file with `b3sum`.
 *
 *   PRISM_IPFS_GATEWAYS   gateways to ask, in order (default: this machine's kubo, then public ones)
 */
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';

// Written by scripts/pin-bootstrap.mjs for each release.
const PIN = { version: '0.11.12', cid: 'bafyb4ibcwg4v4tk674x372eq2rzazw4yrewpswnxdi5atcupgl3cmy22hi', file: 'prism-code-0.11.12.tgz', integrity: 'sha512-iqn2chLP4VKZ302J/y4/yXBL9QvtRUWcU0jYqytcNo2lYALi5HVuCiy6YPLusbx+l+2iGw781vjFZqhySgS8RA==', blake3: 'blake3:d8430a7a9ca217a48e3908dff07ad4a45a34e439613a7113e3d9c352ac011342' };
const GATEWAYS = (process.env.PRISM_IPFS_GATEWAYS ?? 'http://127.0.0.1:8080 https://trustless-gateway.link https://ipfs.filebase.io').split(/[\s,]+/).filter(Boolean);
const NL = String.fromCharCode(10);

const die = (message) => {
  process.stderr.write(`prism-init: ${message}${NL}`);
  process.exit(2);
};

// ----- CIDs, varints and multihashes -----
const B32 = 'abcdefghijklmnopqrstuvwxyz234567';
function base32(text) {
  let bits = 0;
  let value = 0;
  const out = [];
  for (const c of text) {
    const i = B32.indexOf(c);
    if (i < 0) die(`${text} is not base32`);
    value = ((value << 5) | i) & 0xffff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Uint8Array.from(out);
}
function varint(bytes, at) {
  let n = 0;
  let shift = 0;
  for (;;) {
    const b = bytes[at++];
    if (b === undefined) die('a varint runs past the end');
    n += (b & 127) * 2 ** shift;
    if (b < 128) return [n, at];
    shift += 7;
  }
}
/** A binary CIDv1 at `at`: `{ codec, hash, digest, key, end }`, BLAKE3 (0x1e) or sha2-256 (0x12), 32 bytes. */
function readCid(bytes, at) {
  let version, codec, hash, length;
  [version, at] = varint(bytes, at);
  if (version !== 1) die('only CIDv1 is pinned');
  [codec, at] = varint(bytes, at);
  [hash, at] = varint(bytes, at);
  [length, at] = varint(bytes, at);
  if ((hash !== 0x1e && hash !== 0x12) || length !== 32) die('only BLAKE3 and sha2-256 CIDs of 32 bytes are pinned');
  const digest = bytes.subarray(at, at + 32);
  return { codec, hash, digest, key: `${hash.toString(16)}:${Buffer.from(digest).toString('hex')}`, end: at + 32 };
}
const sha256 = (bytes) => createHash('sha256').update(bytes).digest();

// ----- BLAKE3, the UOR content address: prism-code's own src/blake3.mjs, inlined when this file is stamped -----
/**
 * BLAKE3, unkeyed hash mode, 32-byte output. Written from the BLAKE3
 * specification (Section 2) and the reference implementation; checked against
 * the official test vectors in `test/blake3.test.mjs`.
 *
 * Hologram kappas, blob labels and the `.holo` footer are BLAKE3, which Node's
 * `crypto` does not provide, so the package carries its own.
 *
 * It is written for speed, because a page re-derives the label of every byte
 * it keeps: the state of a compression is sixteen local numbers, a block is
 * read from the input where it lies, and nothing is allocated for a block.
 */

const IV = new Uint32Array([
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
]);
const MSG_PERMUTATION = [2, 6, 3, 10, 7, 0, 4, 13, 1, 11, 12, 5, 9, 14, 15, 8];
// Which message word each of a round's sixteen places reads, for the seven rounds: the permutation, applied round
// after round, written out once.
const SCHEDULE = (() => {
  const rows = [[...Array(16).keys()]];
  for (let round = 1; round < 7; round++) rows.push(MSG_PERMUTATION.map((from) => rows[round - 1][from]));
  return Uint8Array.from(rows.flat());
})();

const BLOCK_LEN = 64;
const BLOCKS_IN_CHUNK = 16;
const CHUNK_START = 1;
const CHUNK_END = 2;
const PARENT = 4;
const ROOT = 8;
const TWO_32 = 4294967296;

/**
 * The compression function. Reads the chaining value at `cv[cvAt..]` and the sixteen message words in `m`, and
 * writes the new chaining value to `out[outAt..outAt + 8]`; with `wide`, the other eight words of the output too.
 * `out` may be `cv`: the chaining value is read whole before anything is written.
 */
function compress(cv, cvAt, m, counterLow, counterHigh, blockLen, flags, out, outAt, wide) {
  let s0 = cv[cvAt + 0] | 0;
  let s1 = cv[cvAt + 1] | 0;
  let s2 = cv[cvAt + 2] | 0;
  let s3 = cv[cvAt + 3] | 0;
  let s4 = cv[cvAt + 4] | 0;
  let s5 = cv[cvAt + 5] | 0;
  let s6 = cv[cvAt + 6] | 0;
  let s7 = cv[cvAt + 7] | 0;
  let s8 = IV[0] | 0;
  let s9 = IV[1] | 0;
  let s10 = IV[2] | 0;
  let s11 = IV[3] | 0;
  let s12 = counterLow | 0;
  let s13 = counterHigh | 0;
  let s14 = blockLen | 0;
  let s15 = flags | 0;
  for (let at = 0; at < 112; at += 16) {
    s0 = (s0 + s4 + m[SCHEDULE[at + 0]]) | 0; s12 ^= s0; s12 = (s12 >>> 16) | (s12 << 16);
    s8 = (s8 + s12) | 0; s4 ^= s8; s4 = (s4 >>> 12) | (s4 << 20);
    s0 = (s0 + s4 + m[SCHEDULE[at + 1]]) | 0; s12 ^= s0; s12 = (s12 >>> 8) | (s12 << 24);
    s8 = (s8 + s12) | 0; s4 ^= s8; s4 = (s4 >>> 7) | (s4 << 25);
    s1 = (s1 + s5 + m[SCHEDULE[at + 2]]) | 0; s13 ^= s1; s13 = (s13 >>> 16) | (s13 << 16);
    s9 = (s9 + s13) | 0; s5 ^= s9; s5 = (s5 >>> 12) | (s5 << 20);
    s1 = (s1 + s5 + m[SCHEDULE[at + 3]]) | 0; s13 ^= s1; s13 = (s13 >>> 8) | (s13 << 24);
    s9 = (s9 + s13) | 0; s5 ^= s9; s5 = (s5 >>> 7) | (s5 << 25);
    s2 = (s2 + s6 + m[SCHEDULE[at + 4]]) | 0; s14 ^= s2; s14 = (s14 >>> 16) | (s14 << 16);
    s10 = (s10 + s14) | 0; s6 ^= s10; s6 = (s6 >>> 12) | (s6 << 20);
    s2 = (s2 + s6 + m[SCHEDULE[at + 5]]) | 0; s14 ^= s2; s14 = (s14 >>> 8) | (s14 << 24);
    s10 = (s10 + s14) | 0; s6 ^= s10; s6 = (s6 >>> 7) | (s6 << 25);
    s3 = (s3 + s7 + m[SCHEDULE[at + 6]]) | 0; s15 ^= s3; s15 = (s15 >>> 16) | (s15 << 16);
    s11 = (s11 + s15) | 0; s7 ^= s11; s7 = (s7 >>> 12) | (s7 << 20);
    s3 = (s3 + s7 + m[SCHEDULE[at + 7]]) | 0; s15 ^= s3; s15 = (s15 >>> 8) | (s15 << 24);
    s11 = (s11 + s15) | 0; s7 ^= s11; s7 = (s7 >>> 7) | (s7 << 25);
    s0 = (s0 + s5 + m[SCHEDULE[at + 8]]) | 0; s15 ^= s0; s15 = (s15 >>> 16) | (s15 << 16);
    s10 = (s10 + s15) | 0; s5 ^= s10; s5 = (s5 >>> 12) | (s5 << 20);
    s0 = (s0 + s5 + m[SCHEDULE[at + 9]]) | 0; s15 ^= s0; s15 = (s15 >>> 8) | (s15 << 24);
    s10 = (s10 + s15) | 0; s5 ^= s10; s5 = (s5 >>> 7) | (s5 << 25);
    s1 = (s1 + s6 + m[SCHEDULE[at + 10]]) | 0; s12 ^= s1; s12 = (s12 >>> 16) | (s12 << 16);
    s11 = (s11 + s12) | 0; s6 ^= s11; s6 = (s6 >>> 12) | (s6 << 20);
    s1 = (s1 + s6 + m[SCHEDULE[at + 11]]) | 0; s12 ^= s1; s12 = (s12 >>> 8) | (s12 << 24);
    s11 = (s11 + s12) | 0; s6 ^= s11; s6 = (s6 >>> 7) | (s6 << 25);
    s2 = (s2 + s7 + m[SCHEDULE[at + 12]]) | 0; s13 ^= s2; s13 = (s13 >>> 16) | (s13 << 16);
    s8 = (s8 + s13) | 0; s7 ^= s8; s7 = (s7 >>> 12) | (s7 << 20);
    s2 = (s2 + s7 + m[SCHEDULE[at + 13]]) | 0; s13 ^= s2; s13 = (s13 >>> 8) | (s13 << 24);
    s8 = (s8 + s13) | 0; s7 ^= s8; s7 = (s7 >>> 7) | (s7 << 25);
    s3 = (s3 + s4 + m[SCHEDULE[at + 14]]) | 0; s14 ^= s3; s14 = (s14 >>> 16) | (s14 << 16);
    s9 = (s9 + s14) | 0; s4 ^= s9; s4 = (s4 >>> 12) | (s4 << 20);
    s3 = (s3 + s4 + m[SCHEDULE[at + 15]]) | 0; s14 ^= s3; s14 = (s14 >>> 8) | (s14 << 24);
    s9 = (s9 + s14) | 0; s4 ^= s9; s4 = (s4 >>> 7) | (s4 << 25);
  }
  if (wide) {
    out[outAt + 8] = s8 ^ cv[cvAt + 0];
    out[outAt + 9] = s9 ^ cv[cvAt + 1];
    out[outAt + 10] = s10 ^ cv[cvAt + 2];
    out[outAt + 11] = s11 ^ cv[cvAt + 3];
    out[outAt + 12] = s12 ^ cv[cvAt + 4];
    out[outAt + 13] = s13 ^ cv[cvAt + 5];
    out[outAt + 14] = s14 ^ cv[cvAt + 6];
    out[outAt + 15] = s15 ^ cv[cvAt + 7];
  }
  out[outAt + 0] = s0 ^ s8;
  out[outAt + 1] = s1 ^ s9;
  out[outAt + 2] = s2 ^ s10;
  out[outAt + 3] = s3 ^ s11;
  out[outAt + 4] = s4 ^ s12;
  out[outAt + 5] = s5 ^ s13;
  out[outAt + 6] = s6 ^ s14;
  out[outAt + 7] = s7 ^ s15;
}

/** The sixteen little-endian words of the 64 bytes at `bytes[at..]`, into `m`. */
function loadBlock(m, bytes, at) {
  for (let i = 0, o = at; i < 16; i++, o += 4) m[i] = bytes[o] | (bytes[o + 1] << 8) | (bytes[o + 2] << 16) | (bytes[o + 3] << 24);
}

class Blake3 {
  constructor() {
    // The chunk being read: its chaining value, how many of its blocks are compressed, and which chunk it is.
    this.cv = Uint32Array.from(IV);
    this.blocks = 0;
    this.chunks = 0;
    // The bytes not yet compressed: at most one block. The last block of a chunk, and of the input, waits here,
    // because its flags are known only when it is known what follows.
    this.block = new Uint8Array(BLOCK_LEN);
    this.blockLen = 0;
    // The chaining values of the subtrees to the left, deepest last: one for each set bit of the chunk count.
    this.stack = new Uint32Array(8 * 54);
    this.depth = 0;
    this.m = new Uint32Array(16);
    this.pair = new Uint32Array(16);
    this.top = new Uint32Array(8);
  }

  /** Compress the block at `bytes[at..]`, which more input follows. */
  full(bytes, at) {
    const m = this.m;
    loadBlock(m, bytes, at);
    const low = this.chunks >>> 0;
    const high = (this.chunks / TWO_32) >>> 0;
    const start = this.blocks === 0 ? CHUNK_START : 0;
    if (this.blocks < BLOCKS_IN_CHUNK - 1) {
      compress(this.cv, 0, m, low, high, BLOCK_LEN, start, this.cv, 0, false);
      this.blocks++;
      return;
    }
    // The chunk's last block, and not the input's: the chunk is whole. Its chaining value joins the tree, merging
    // with each subtree to its left that is now as large as it.
    const top = this.top;
    compress(this.cv, 0, m, low, high, BLOCK_LEN, start | CHUNK_END, top, 0, false);
    const pair = this.pair;
    for (let total = this.chunks + 1; total % 2 === 0; total /= 2) {
      this.depth--;
      pair.set(this.stack.subarray(this.depth * 8, this.depth * 8 + 8), 0);
      pair.set(top, 8);
      compress(IV, 0, pair, 0, 0, BLOCK_LEN, PARENT, top, 0, false);
    }
    this.stack.set(top, this.depth * 8);
    this.depth++;
    this.cv.set(IV);
    this.blocks = 0;
    this.chunks++;
  }

  update(input) {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
    const end = bytes.length;
    let at = 0;
    while (at < end) {
      if (this.blockLen === BLOCK_LEN) {
        this.full(this.block, 0);
        this.blockLen = 0;
      }
      // Whole blocks that more input follows are read where they lie.
      if (this.blockLen === 0) for (; end - at > BLOCK_LEN; at += BLOCK_LEN) this.full(bytes, at);
      const take = Math.min(BLOCK_LEN - this.blockLen, end - at);
      this.block.set(bytes.subarray(at, at + take), this.blockLen);
      this.blockLen += take;
      at += take;
    }
    return this;
  }

  /** The digest of what was read so far. Reading may go on after it. */
  digest(length = 32) {
    // The waiting block ends its chunk; bytes past its length are zero.
    const last = new Uint8Array(BLOCK_LEN);
    last.set(this.block.subarray(0, this.blockLen));
    const m = new Uint32Array(16);
    loadBlock(m, last, 0);
    let cv = Uint32Array.from(this.cv);
    let low = this.chunks >>> 0;
    let high = (this.chunks / TWO_32) >>> 0;
    let blockLen = this.blockLen;
    let flags = (this.blocks === 0 ? CHUNK_START : 0) | CHUNK_END;
    // Each subtree to the left becomes the left half of a parent, up to the root.
    for (let d = this.depth - 1; d >= 0; d--) {
      const right = new Uint32Array(8);
      compress(cv, 0, m, low, high, blockLen, flags, right, 0, false);
      m.set(this.stack.subarray(d * 8, d * 8 + 8), 0);
      m.set(right, 8);
      cv = IV;
      low = 0;
      high = 0;
      blockLen = BLOCK_LEN;
      flags = PARENT;
    }
    const out = new Uint8Array(length);
    const words = new Uint32Array(16);
    for (let written = 0, block = 0; written < length; block++) {
      compress(cv, 0, m, block >>> 0, (block / TWO_32) >>> 0, blockLen, flags | ROOT, words, 0, true);
      for (let i = 0; i < 16 && written < length; i++) {
        const w = words[i];
        for (let b = 0; b < 4 && written < length; b++) out[written++] = (w >>> (8 * b)) & 0xff;
      }
    }
    return out;
  }
}

/** BLAKE3 of `bytes`, 32 bytes. */
function blake3(bytes, length = 32) {
  return new Blake3().update(bytes).digest(length);
}

/** BLAKE3 of `bytes`, and of `bytes` followed by `tail`, reading `bytes` once: a sealed file's seal and its label. */
function blake3Extended(bytes, tail, length = 32) {
  const hasher = new Blake3().update(bytes);
  const first = hasher.digest(length);
  return [first, hasher.update(tail).digest(length)];
}

const HEX = Array.from({ length: 256 }, (_, b) => b.toString(16).padStart(2, '0'));

function toHex(bytes) {
  let s = '';
  for (const b of bytes) s += HEX[b];
  return s;
}

/** BLAKE3 of `bytes` as lowercase hex. */
function blake3Hex(bytes) {
  return toHex(blake3(bytes));
}

/** A Hologram kappa label: `blake3:` followed by 64 hex characters (71 bytes). */
function kappa(bytes) {
  return `blake3:${blake3Hex(bytes)}`;
}


// ----- CAR: every block, admitted only when its bytes hash to its CID -----
function readCar(bytes) {
  let [headerLength, at] = varint(bytes, 0);
  at += headerLength;
  const blocks = new Map();
  while (at < bytes.length) {
    let length;
    [length, at] = varint(bytes, at);
    const end = at + length;
    const cid = readCid(bytes, at);
    const block = bytes.subarray(cid.end, end);
    const digest = cid.hash === 0x1e ? blake3(block) : sha256(block);
    if (!Buffer.from(digest).equals(Buffer.from(cid.digest))) throw new Error('a block is not the bytes its CID names');
    blocks.set(cid.key, { codec: cid.codec, block });
    at = end;
  }
  return blocks;
}

// ----- dag-pb: a node's links, in order -----
function links(block) {
  const out = [];
  for (let at = 0; at < block.length; ) {
    let key, length;
    [key, at] = varint(block, at);
    if ((key & 7) !== 2) die('a dag-pb node has a field that is not bytes');
    [length, at] = varint(block, at);
    const body = block.subarray(at, at + length);
    at += length;
    if (key >> 3 !== 2) continue;
    const link = { name: '', cid: null };
    for (let p = 0; p < body.length; ) {
      let k, v;
      [k, p] = varint(body, p);
      [v, p] = varint(body, p);
      if ((k & 7) === 0) continue;
      const value = body.subarray(p, p + v);
      p += v;
      if (k >> 3 === 1) link.cid = readCid(value, 0);
      if (k >> 3 === 2) link.name = Buffer.from(value).toString('utf8');
    }
    out.push(link);
  }
  return out;
}

/** The file `name` in the directory `rootKey`, rebuilt from admitted blocks alone. */
function fileOf(blocks, rootKey, name) {
  const get = (key) => blocks.get(key) ?? die('the CAR lacks a block the pinned CID reaches');
  const entry = links(get(rootKey).block).find((l) => l.name === name) ?? die(`${name} is not in the pinned directory`);
  const parts = [];
  const walk = (key) => {
    const { codec, block } = get(key);
    if (codec === 0x55) parts.push(block);
    else if (codec === 0x70) for (const l of links(block)) walk(l.cid.key);
    else die('a block is neither raw nor dag-pb');
  };
  walk(entry.cid.key);
  return Buffer.concat(parts);
}

const integrityOf = (bytes) => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;

async function fetchVerified() {
  const root = readCid(base32(PIN.cid.slice(1)), 0);
  const tried = [];
  for (const gateway of GATEWAYS) {
    // The trustless gateway format: the blocks of the path from the directory to the file, and of the file.
    const url = `${gateway.replace(/\/$/, '')}/ipfs/${PIN.cid}/${PIN.file}?format=car`;
    try {
      const response = await fetch(url, { headers: { accept: 'application/vnd.ipld.car' }, signal: AbortSignal.timeout(300000) });
      if (!response.ok) {
        tried.push(`${gateway}: HTTP ${response.status}`);
        continue;
      }
      const body = new Uint8Array(await response.arrayBuffer());
      // A trustless gateway sends a CAR, checked block by block; another sends the file, held to the integrity alone.
      const car = /application\/vnd\.ipld\.car/.test(response.headers.get('content-type') ?? '');
      const bytes = car ? fileOf(readCar(body), root.key, PIN.file) : Buffer.from(body);
      if (kappa(bytes) !== PIN.blake3) throw new Error('the file is not the pinned BLAKE3 κ-label');
      if (integrityOf(bytes) !== PIN.integrity) throw new Error('the file is not the pinned npm integrity');
      return bytes;
    } catch (error) {
      tried.push(`${gateway}: ${error.cause?.code ?? error.message}`);
    }
  }
  return die(`no gateway gave ${PIN.file} as the pinned bytes:${NL}  ${tried.join(`${NL}  `)}`);
}

/** Unpack a gzipped tar (ustar, with pax paths) into `out`; only regular files inside it are written. */
function untar(gz, out) {
  const tar = gunzipSync(gz);
  const text = (b) => {
    const s = Buffer.from(b).toString('utf8');
    const end = s.indexOf(String.fromCharCode(0));
    return end < 0 ? s : s.slice(0, end);
  };
  let pax = null;
  for (let at = 0; at + 512 <= tar.length; ) {
    const header = tar.subarray(at, at + 512);
    if (header.every((b) => b === 0)) break;
    const size = parseInt(text(header.subarray(124, 136)).trim() || '0', 8);
    const type = header[156] === 0 ? '0' : String.fromCharCode(header[156]);
    const body = tar.subarray(at + 512, at + 512 + size);
    at += 512 + Math.ceil(size / 512) * 512;
    if (type === 'x') {
      const record = text(body).split(NL).find((line) => / path=/.test(line));
      pax = record ? record.slice(record.indexOf(' path=') + 6) : null;
      continue;
    }
    const prefix = text(header.subarray(345, 500));
    const name = pax ?? (prefix ? `${prefix}/${text(header.subarray(0, 100))}` : text(header.subarray(0, 100)));
    pax = null;
    if (type !== '0') continue;
    const target = resolve(out, ...name.split('/'));
    if (!target.startsWith(resolve(out) + sep)) die(`the tarball names a path outside it: ${name}`);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, body);
  }
}

const dir = join(homedir(), '.prism', 'bootstrap', PIN.cid);
const file = join(dir, PIN.file);
const bin = join(dir, 'package', 'bin', 'prism-code.mjs');
// The kept tarball is checked again on every run, and what runs is unpacked from it each time: a file on disk that
// was changed after it was unpacked is never what runs.
let bytes = existsSync(file) ? readFileSync(file) : null;
if (!bytes || kappa(bytes) !== PIN.blake3 || integrityOf(bytes) !== PIN.integrity) {
  process.stderr.write(`prism-init: fetching prism-code ${PIN.version} from IPFS (${PIN.cid}); every block is checked against its CID${NL}`);
  bytes = await fetchVerified();
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${file}.part`, bytes);
  renameSync(`${file}.part`, file);
}
rmSync(join(dir, 'package'), { recursive: true, force: true });
untar(bytes, dir);
// The commands init prints run prism-code again the way it was started here.
const self = fileURLToPath(import.meta.url);
const env = { ...process.env, PRISM_CODE_RUNNER: `node ${/\s/.test(self) ? JSON.stringify(self) : self}` };
const run = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { stdio: 'inherit', env });
process.exit(run.status ?? 1);
