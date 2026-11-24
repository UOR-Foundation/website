# Site verification record

Project-owned evidence for the UOR Foundation home page app, as `AGENTS.md` asks under Gate quality.
prism-code 0.11.2, 2026-11-24.

## Result

- `prism-code check`: 3 of 3 theorems proved by Lean's kernel, 0 contract violations.
- `prism-code build`: 7 of 7 acceptance vectors replayed.
- `prism-code verify`: identities verified, sealed, level P0.
- Holo address: `blake3:5c93689d811b505aa54ffa2cfc13c203a2fa5b9ebdbae42ae2bbe71da63ddb7c`.

## Planted defects

| Defect | Command | Diagnostic | Restored |
| --- | --- | --- | --- |
| `ribbon.tag=Beta` changed to `Stable` in `headerLines`, vector left as it was | `prism-code build` | `build.vectors`: 1 of 7 acceptance vectors are not what the model's own rules answer | yes, build passes |
| `isHome` reduced to `(length =? 1)`, so any one byte request is the home page | `prism-code check` | `contract.theorem-unproved` for SITE-01 and SITE-02; `proof.rejected` for `home_exactly_root` | yes, 3 of 3 proved |

## Holospace

Opened in the holospace shell built from `Hologram-Technologies/holospace-shell` `main` (c287701), served on
localhost with the holo beside it: judged verified, 7 of 7 of its own examples, View mounted in the sandboxed
frame, every section drawn. Tested, not proved, in one Chromium based browser.

## Open

- What the theorems cover is the router: which request is the home page and that every other is refused. The
  page's words are held by one acceptance vector, byte for byte; they are tested, not proved.
- Qortara checks were not run: the `qortara` command is not installed on this machine. Open owner action.
- A View carries no font files, so the page uses system faces where the live site uses Space Grotesk and
  JetBrains Mono. A holospace frame blocks links that leave the page.
