// Types for blake3.mjs, prism-code's BLAKE3, copied byte for byte so a worker can hash without the rest of prism-code.
export function blake3(bytes: Uint8Array, length?: number): Uint8Array;
export function blake3Hex(bytes: Uint8Array): string;
/** `blake3:` and 64 hex characters: the label of exactly these bytes. */
export function kappa(bytes: Uint8Array): string;
