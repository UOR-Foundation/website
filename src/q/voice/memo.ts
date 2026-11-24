// Speech Q has already made, kept in this browser. The same words in the same voice are the same
// samples, so a sentence is named by the label of its words and the voice manifest, and its sound
// by the label of its own bytes. A sentence said before is read back, admitted by that label, and
// played with nothing synthesized. Nothing here leaves the browser.
import type { LabelOf } from "../client";
import { kappa } from "./blake3.mjs";
import { VOICE_LABEL } from "./manifest";
import type { Memo } from "./mouth";
import { openStore } from "./store.mjs";
import { admit } from "./verified";

/** A sentence's receipt: which sound was made for it, and when it was last said. */
interface Receipt { audio: string; bytes: number; at: number }

const INDEX = "said.json";

/** Samples as 16-bit little-endian PCM, half the size of what the voice hands over and all a speaker plays. */
export const pack = (samples: Float32Array): Uint8Array => {
  const view = new DataView(new ArrayBuffer(samples.length * 2));
  for (let i = 0; i < samples.length; i++) view.setInt16(i * 2, Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), true);
  return new Uint8Array(view.buffer);
};
export const unpack = (bytes: Uint8Array): Float32Array => {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const samples = new Float32Array(bytes.byteLength >> 1);
  for (let i = 0; i < samples.length; i++) samples[i] = view.getInt16(i * 2, true) / 32767;
  return samples;
};

/** The name of a sentence in a voice: what its sound is a function of. */
export const sayingKey = (labelOf: LabelOf, text: string, voice: string = VOICE_LABEL): string => labelOf({ type: "q-saying", voice, text });

/**
 * Open the memo, or nothing where the browser has no private file system. At most `limit` sentences
 * are kept; the one said longest ago goes first.
 */
export async function openMemo(labelOf: LabelOf, { limit = 240, root }: { limit?: number; root?: FileSystemDirectoryHandle } = {}): Promise<Memo | undefined> {
  if (!root && !globalThis.navigator?.storage?.getDirectory) return undefined;
  const base = root ?? (await navigator.storage.getDirectory());
  const store = await openStore({ name: "q-voice-said", admit, root: base });
  const dir = await base.getDirectoryHandle("q-voice-said", { create: true });
  let receipts: Record<string, Receipt> = {};
  try {
    receipts = JSON.parse(await (await (await dir.getFileHandle(INDEX)).getFile()).text()) as Record<string, Receipt>;
  } catch {
    // No index yet, or one that does not parse: start empty. Sounds without a receipt are never read.
  }
  // When each sentence was last said, never the same instant twice: two said within a millisecond still have an order.
  let latest = Object.values(receipts).reduce((most, receipt) => Math.max(most, receipt.at), 0);
  const now = () => (latest = Math.max(Date.now(), latest + 1));
  let saving: Promise<void> = Promise.resolve();
  const save = () => {
    const text = JSON.stringify(receipts);
    saving = saving.then(async () => {
      const writable = await (await dir.getFileHandle(INDEX, { create: true })).createWritable();
      await writable.write(text);
      await writable.close();
    }).catch(() => {});
    return saving;
  };

  return {
    async get(text) {
      const key = sayingKey(labelOf, text);
      const receipt = receipts[key];
      if (!receipt) return undefined;
      const bytes = await store.get(receipt.audio, receipt.bytes);
      if (!bytes) { delete receipts[key]; void save(); return undefined; }
      receipt.at = now();
      return unpack(bytes);
    },
    async put(text, samples) {
      const bytes = pack(samples);
      const audio = kappa(bytes);
      await store.put(audio, bytes);
      receipts[sayingKey(labelOf, text)] = { audio, bytes: bytes.byteLength, at: now() };
      const kept = Object.entries(receipts).sort((a, b) => b[1].at - a[1].at);
      for (const [key, receipt] of kept.slice(limit)) {
        delete receipts[key];
        if (!kept.slice(0, limit).some(([, other]) => other.audio === receipt.audio)) await store.remove(receipt.audio);
      }
      await save();
    },
  };
}
