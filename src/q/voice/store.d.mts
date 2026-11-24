// Types for store.mjs, Hologram AI's store of bytes by BLAKE3 label, copied byte for byte (see manifest.ts STORE_SOURCE and STORE_LABEL).
export interface Store {
  /** The length held under an address, or null. */
  has(address: string): Promise<number | null>;
  put(address: string, bytes: Uint8Array): Promise<{ stored: boolean }>;
  /** The bytes under an address, admitted again, or null. Bytes that are not admitted are removed. */
  get(address: string, length?: number): Promise<Uint8Array | null>;
  remove(address: string): Promise<boolean>;
  list(): Promise<{ address: string; length: number }[]>;
  counts: Record<"stored" | "storedBytes" | "held" | "heldBytes" | "read" | "readBytes" | "refused", number>;
}
export function openStore(options: { name?: string; admit: (address: string, bytes: Uint8Array) => boolean | Promise<boolean>; root?: FileSystemDirectoryHandle }): Promise<Store>;
