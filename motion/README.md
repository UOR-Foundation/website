# Motion

How uor.foundation moves, as a Prism application. Two motions, both braille:

- **Wait.** One braille cell, an arc of three dots circling its eight dots in eight frames.
- **Decode.** Text is drawn as its own bytes in braille, and a front 13 characters wide sweeps across it, turning the bytes into letters.

The model in `app/src/` states both as total functions on natural numbers, and Lean's kernel proves what they guarantee. The website draws only what this app answers.

Started with `npx prism-code@latest init`, from the canonical template `UOR-Foundation/template`.

## What is proved

`CONFORMANCE.md` is the register, generated from `model/ids.toml`. In short:

| ID | Guarantee |
| --- | --- |
| MO-01 | Every loader frame is one braille cell with at least one dot |
| MO-02 | The loader's phase stays below eight and repeats every eight ticks |
| MO-03 | A sweep never changes a line's length |
| MO-04 | Shown never passes coded, coded never passes the end, and at most 13 characters are coded at once |
| MO-05 | A sweep never takes back what it has shown or decoded |
| MO-06 | Nothing is shown before the front arrives, and everything once it has passed |
| MO-07 | Every byte has a cell of its own between U+2800 and U+28FF |
| MO-08 | A sweep lasts from 233 to 610 ms, and a longer line never takes less |
| MO-09 | Anything that is not a motion is answered `invalid request` |
| MO-10 | Open: what a browser was measured to do. Never asserted |

Two facts are cited, not proved: that Unicode orders its braille cells as byte values, and that the three bytes answered for a cell are its UTF-8 encoding.

## Requests

A request is one to seven bytes. The first names the motion. Numbers of two bytes are big-endian.

| Request | Answer |
| --- | --- |
| `01 tick` | the loader's cell at that tick, three bytes of UTF-8 |
| `02 byte` | the cell of that byte, three bytes of UTF-8 |
| `03 length start front`, two bytes each | `shown coded`, two bytes each: how many characters of the line are decoded, and how many the front has reached |
| `04 length`, two bytes | the sweep's duration in milliseconds, two bytes |
| `05` | the pace: frames, frame ms, front width, ms a wait stays unseen, then the least and the most ms of a sweep, two bytes each |
| anything else | `invalid request` |

## Commands

Run from this folder with the website's own copy of prism-code.

```sh
node ../node_modules/prism-code/bin/prism-code.mjs check
node ../node_modules/prism-code/bin/prism-code.mjs build
node ../node_modules/prism-code/bin/prism-code.mjs verify
```

To change how the site moves: register the claim and its scenario, change the model, run `check` and `build`, then run `node scripts/sync-motion.mjs` from the website's root. That rewrites `src/motion/motion.generated.ts`, which is never edited by hand. The website's tests run `check` and `build` themselves and fail when that file is not what the holo answers.

## Where things are

| Path | What |
| --- | --- |
| `app/src/Motion.lex.tex` | the motions and their theorems |
| `app/src/Contract.lex.tex` | request bytes to answers, and the acceptance vectors |
| `model/` | the registers: IDs, authorities, claims |
| `features/suites/motion.feature` | one scenario for each ID |
| `docs/verification.md` | what was run, the planted defects, and what was measured |
| `AGENTS.md`, `VERIFICATION.md`, `template-contract.json`, `template.lock` | the template's policy, bound by label. Never edited here |

The governance files in this folder are the template's, kept as `init` wrote them. The website's own, at the repository root, govern the repository.
