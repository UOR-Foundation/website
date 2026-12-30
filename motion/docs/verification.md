# Verification record

Project-owned evidence for the gates in `VERIFICATION.md`. Run with prism-code 0.11.2, the version the website's `package.json` pins, on 2026-11-24, on Windows 11 with Node 22.21.0.

Proved means Lean's kernel proved it in `check`. Tested means an acceptance vector or a website test covers it. Measured means a figure read in a browser, which nothing here asserts.

## Result

| Command | Result |
| --- | --- |
| `prism-code check --json` | exit 0; 15 of 15 theorems proved; 10 IDs, 10 scenarios, 2 authorities, 2 claims; no contract violation |
| `prism-code build --json` | exit 0; 69 of 69 acceptance vectors replayed; `motion.holo`, 306,983 bytes, `blake3:7fec1024945fc0f92ec9aa9c330462505f152663693576627fda4d2640772053` |
| `prism-code verify --json` | exit 0; 15 of 15 theorems; 69 of 69 vectors on fresh instances; level P0 |
| `prism-code manifest --json` | no finding; no capability granted |

The holo has the same label on every rebuild on this machine. Whether another machine builds the same bytes is not established, so the website records no label and compares answers instead.

Before the model was written, `check` exited 1 with fifteen `contract.theorem-unstated` diagnostics, one for each theorem the register named: the claims were registered and specified first.

The 69 expected answers were computed by plain functions written apart from the model, from the design alone. All 69 matched the model on the first build.

## Planted defects in the model

Each defect was planted, the gate was run, and the file was restored. A gate is evidence only once it has failed for a reason.

| Claim | Defect | Command | Refused with |
| --- | --- | --- | --- |
| MO-01 | the seventh frame of the loader is the blank cell | `check` | `contract.theorem-unproved`: `Motion.loaderCell`; exit 1 |
| MO-02 | the phase is the tick modulo ten | `check` | `contract.theorem-unproved`: `Motion.phaseBounded`, `Motion.loaderRepeats`; exit 1 |
| MO-03 | shown is not held to the end of the line | `check` | `contract.theorem-unproved`: `Motion.sweepKeepsLength`, `Motion.sweepOrder`, `Motion.sweepEnds`; exit 1 |
| MO-04 | shown trails the front by 21, so 21 characters are coded at once | `check` | `contract.theorem-unproved`: `Motion.sweepOrder`, `Motion.sweepEnds`; exit 1 |
| MO-05 | coded falls back to nothing once the front has passed the line | `check` | `contract.theorem-unproved`: `Motion.codedNeverTakenBack`, `Motion.sweepKeepsLength`, `Motion.sweepOrder`; exit 1 |
| MO-06 | one character is coded before the front reaches the line | `check` | `contract.theorem-unproved`: `Motion.sweepStartsHidden` and three more; exit 1 |
| MO-07 | the cell of a byte is one code point too high | `check` | `contract.theorem-unproved`: `Motion.cellIsBraille`; exit 1 |
| MO-08 | a sweep keeps growing until 400 characters | `check` | `contract.theorem-unproved`: `Motion.durationBounded`, `Motion.durationNeverShorter`; exit 1 |
| MO-09 | a sixth, unknown motion is accepted | `check` | `contract.theorem-unproved`: `Motion.acceptsOnlyKnown`, `Motion.acceptsOnlySized`; exit 1 |
| MO-09 | the dispatcher refuses with `bad request` | `build` | `build.vectors`: 14 of 69 vectors are not what the model answers; no holo written |
| MO-01 | the first two frames of the loader are swapped, which no theorem forbids | `build` | `build.vectors`: 4 of 69 vectors are not what the model answers; no holo written |
| R1 | a line added to `CONFORMANCE.md` by hand | `check` | `contract.conformance` |
| R3 | MO-03's scenario tagged `@MO-33`, which is not registered | `check` | `contract.unregistered`, `contract.unspecified` |
| R5 | MO-09's scenario not tagged `@rejects` | `check` | `contract.rejects-scenario` |
| policy | a line added to `AGENTS.md` | `check` | `contract.policy-drift` |

After restoring, `check`, `build` and `verify` passed again with the figures above.

## The website

The website draws from `src/motion/motion.generated.ts`, which `scripts/sync-motion.mjs` writes from the holo's answers. `src/test/motion.test.ts` runs `check` and `build`, opens the holo as a host would, and holds the site to it. `bun run test`: 105 of 105 tests pass, 16 of them here. `bun run build` passes.

| What the test holds | How |
| --- | --- |
| the generated table | regenerated from the holo and compared, byte for byte |
| the loader | the site's cell against the holo's at all 256 ticks |
| the cells | all 256 bytes: the holo's answer, and U+2800 plus the byte |
| the sweep | the site's `shown` and `coded` against the holo at 540 boundary cases and 2,000 sampled ones |
| the duration | lengths 0 to 699, 5,000 and 65,535 |
| every route's wait, and no other loader or fade on a routed page | read from the source |

Planted defects in the website, each refused by `vitest run src/test/motion.test.ts` with exit 1 and restored:

| Defect | Test that failed |
| --- | --- |
| the generated table edited by hand: a frame lasts 90 ms | the generated table is the holo's answers; the pace is the model's |
| the site's sweep trails the front by one character more than the model's | a sweep shows and codes exactly what the model says, and two more |
| the site's sweep runs longer than the model allows | a sweep lasts what the model says |
| a character is drawn as a cell that is not its byte | a character is drawn as its own first byte |
| one route waits on a blank page again | every lazy route waits with the braille cell |
| a page spins with another loader | no routed page spins, pulses or fades in by another means |

## Measured (MO-10, open)

Headless Chrome 158 at 1280 by 800, device pixel ratio 2, against the local production build unless noted. Sampled on timers and mutation records: a headless browser draws no frame when nothing changes, so animation-frame counts there mean nothing. One machine, one browser.

| Measure | Figure |
| --- | --- |
| Time between loader frames, 29 frames on a route held back for three seconds | median 88.3 ms, mean 89.0 ms, least 86.1 ms, most 93.4 ms |
| The same on the development server, one run | median 88.4 ms, with one frame of 633 ms while the page's modules loaded |
| Time the wait stays unseen | 144 ms |
| Farthest any letter stood from its final place: the home headline, the paragraph around the cycling word over a whole cycle, four section headings as they came into view | 0.031 px, which is 1/32 px |
| Docs search: the wait while the full text index loaded | shown for 259 ms; the input kept one width |
| Longest gap between 4 ms timers while a heading decoded | 13 ms, with no long task; 12 ms on the site before this work |
| A reader who asked for less motion, over 4.5 s and a scroll through every heading | no unseen text, no cell, the word unchanged; the wait is one still cell |

An earlier drawing put each cell in an element over its letter. That moved the text after it by up to 1.1 px, because an element between two letters changes the space between some pairs (0.33 px at `f-`). The cells are now placed in a layer after the run.

Q's greeting moves 11.8 px as its page loads, with motion on or off. That is the page's own layout, not a decode.

## Not covered

- The link from request bytes to the model's functions, and the three UTF-8 bytes of a cell, are tested by vectors and by the website's test over all 256 bytes, not proved. A theorem for the UTF-8 bytes was stated and the proof search did not find it, so it was removed.
- The loader's period is proved on its phase. That a frame depends on the tick only through the phase is how `loaderDots` is defined, not a separate theorem. Three statements of the period on the frame itself were not found by the proof search.
- The React components are tested by rendering to text and by the measurements above, not proved.
- One of Q's answers decoding in a browser was not measured: this preview was offered no suggested question. A render test covers that every letter stays in the page.
- No measurement on Safari, Firefox or a phone. Braille glyphs come from the system's own font, since the site's fonts carry none, so their weight differs between systems.
- The holo is not signed and is not shipped to visitors. Only the generated table is.
- `qortara` is not installed on this machine, so its repository checks were not run.
