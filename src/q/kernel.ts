// Q's kernel, running in the visitor's browser: the same holo Q's host runs, opened by prism-code.
// The requests are the eight bytes Q's README defines; this file encodes five of its decisions and
// decides nothing itself.
import { kappa, load } from "prism-code";
import type { Band, Decisions, Level, Outcome, SourceName } from "./client";

const BAND = { low: 0, medium: 1, high: 2 } as const;
const LEVEL = { build: 0, "some-true": 1, open: 2 } as const;
const SOURCE = { community: 0, website: 1, github: 2, discord: 3 } as const;
const NAMESPACE = { public: 0, private: 1 } as const;
const WEB = 2;

export interface OpenKernel extends Decisions {
  /** How many acceptance vectors the holo carries, all of which replayed here. */
  readonly vectors: number;
}

/** The BLAKE3 kappa label of a holo's exact bytes. */
export const holoLabel = (bytes: Uint8Array): string => kappa(bytes);

/**
 * Open a holo as Q's host does: prism-code verifies its identities, and it is refused unless every
 * acceptance vector it carries replays.
 */
export async function openKernel(bytes: Uint8Array): Promise<OpenKernel> {
  const app = await load(bytes);
  if (!app.identities.verified) throw new Error("kernel refused: identity verification failed");
  const result = await app.acceptance();
  if (result.passed !== result.total || result.total === 0) throw new Error(`kernel refused: ${result.passed} of ${result.total} acceptance vectors replayed`);
  const ask = async <T extends string>(decision: number, ...facts: number[]): Promise<T> => {
    const request = new Uint8Array(8);
    request[0] = decision;
    facts.forEach((fact, i) => (request[i + 1] = fact));
    const answer = new TextDecoder().decode(await app.dispatch(request));
    if (answer === "invalid request") throw new Error(`kernel: invalid request ${[...request].join(",")}`);
    return answer as T;
  };
  return {
    label: holoLabel(bytes),
    vectors: result.total,
    ground: (band: Band, citations: number) => ask<Outcome>(6, BAND[band], Math.max(0, Math.min(255, Math.trunc(citations)))),
    level: (left: Level, right: Level) => ask<Level>(7, LEVEL[left], LEVEL[right]),
    prefer: (left: SourceName, right: SourceName) => ask<SourceName>(8, SOURCE[left], SOURCE[right]),
    namespace: (source: SourceName) => ask<"public" | "private">(11, SOURCE[source]),
    expose: (namespace: "public" | "private") => ask<"serve" | "withhold">(17, NAMESPACE[namespace], WEB),
  };
}

export interface FetchedKernel { kernel: OpenKernel; /** True when these bytes are the ones Q's repository publishes from its signed workflow. */ published: boolean }

/**
 * Fetch and open the kernel the manifest names. First from where Q's repository publishes it; if what is
 * published there has another label (a newer kernel is being rolled out, or this is a preview), from Q's
 * host by label. Either way the bytes must have exactly the label asked for.
 */
export async function fetchKernel(label: string, publishedUrl: string, fromHost: (label: string) => Promise<Uint8Array>, request: typeof fetch = (input, init) => fetch(input, init)): Promise<FetchedKernel> {
  let published: Uint8Array | undefined;
  try {
    const response = await request(publishedUrl);
    if (response.ok) published = new Uint8Array(await response.arrayBuffer());
  } catch {
    // Unreachable is not a refusal: the host is asked next, and the label still decides.
  }
  if (published && holoLabel(published) === label) return { kernel: await openKernel(published), published: true };
  const bytes = await fromHost(label);
  if (holoLabel(bytes) !== label) throw new Error("kernel refused: the bytes do not have the label the manifest names");
  return { kernel: await openKernel(bytes), published: false };
}
