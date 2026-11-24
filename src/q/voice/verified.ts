// A file of Q's voice, from wherever it is offered to where it is kept. The bytes are admitted only
// when their BLAKE3 label is the one the manifest names, on the way in and again on every read, so
// neither the host they came from nor the disk they sat on has to be trusted.
import { kappa } from "./blake3.mjs";
import type { Store } from "./store.mjs";
import type { VoiceFile } from "./manifest";

/** The one question every byte is asked: are you the bytes this address names? */
export const admit = (address: string, bytes: Uint8Array): boolean => kappa(bytes) === address;

export interface Obtain {
  /** Where to ask, in order. The first answer with the right label wins. */
  urls: readonly string[];
  request?: typeof fetch;
  /** Called as bytes arrive from the network, with how many have. Never called for a file already held. */
  onBytes?: (got: number) => void;
  signal?: AbortSignal;
}

/** Read a body to at most `limit` bytes. One byte more means it is not the file, however it ends. */
async function body(response: Response, limit: number, onBytes?: (got: number) => void): Promise<Uint8Array | undefined> {
  const buffer = new Uint8Array(limit);
  let got = 0;
  if (!response.body) {
    const all = new Uint8Array(await response.arrayBuffer());
    if (all.length !== limit) return undefined;
    onBytes?.(all.length);
    return all;
  }
  const reader = response.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (got + value.length > limit) { await reader.cancel().catch(() => {}); return undefined; }
    buffer.set(value, got);
    got += value.length;
    onBytes?.(got);
  }
  return got === limit ? buffer : undefined;
}

/**
 * Make sure the store holds a file. One already held at its length is left alone: it is admitted
 * when read. Otherwise each place is asked in turn, and only bytes with the file's label are kept.
 */
export async function obtain(file: VoiceFile, store: Store, { urls, request = (input, init) => fetch(input, init), onBytes, signal }: Obtain): Promise<"held" | "fetched"> {
  if ((await store.has(file.label)) === file.bytes) return "held";
  const refused: string[] = [];
  for (const url of urls) {
    try {
      // No credentials and no referrer: the host learns that a file was asked for, and nothing else.
      const response = await request(url, { signal, credentials: "omit", referrerPolicy: "no-referrer" });
      if (!response.ok) { refused.push(`${new URL(url).host}: HTTP ${response.status}`); continue; }
      const bytes = await body(response, file.bytes, onBytes);
      if (!bytes || !admit(file.label, bytes)) { refused.push(`${new URL(url).host}: not the bytes named`); continue; }
      await store.put(file.label, bytes);
      return "fetched";
    } catch (error) {
      if (signal?.aborted) throw error;
      refused.push(`${new URL(url).host}: ${String(error)}`);
    }
  }
  throw new Error(`voice: ${file.repo}/${file.path} could not be had (${refused.join("; ")})`);
}

/** A file's bytes from the store, admitted again. A file that was changed on disk is gone, and this throws. */
export async function read(file: VoiceFile, store: Store): Promise<Uint8Array> {
  const bytes = await store.get(file.label, file.bytes);
  if (!bytes) throw new Error(`voice: ${file.repo}/${file.path} is not held, or is not the bytes named`);
  return bytes;
}
