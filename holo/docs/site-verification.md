# Site verification record

Project-owned evidence for the UOR Foundation site app, as `AGENTS.md` asks under Gate quality.
prism-code 0.11.2, 2026-11-24.

## Result

- Pages the model holds: `/`, `/about/`, `/framework/`.
- `prism-code check`: 7 of 7 theorems proved by Lean's kernel, 0 contract violations.
- `prism-code build`: 15 of 15 acceptance vectors replayed.
- `prism-code verify`: identities verified, sealed, level P0.
- Holo address: `blake3:99904a4ecd66243c9e0bb588a933dce010bc37f2db62f5e8cc364be811810f23`.

## Planted defects

| Defect | Command | Diagnostic | Restored |
| --- | --- | --- | --- |
| `ribbon.tag=Beta` changed to `Stable` in `headerLines`, vector left as it was | `prism-code build` | `build.vectors`: 1 of 7 acceptance vectors are not what the model's own rules answer | yes, build passes |
| `isHome` reduced to `(length =? 1)`, so any one byte request is the home page | `prism-code check` | `contract.theorem-unproved` for SITE-01 and SITE-02; `proof.rejected` for `home_exactly_root` | yes, 3 of 3 proved |
| `isFramework` no longer reads bytes 9 to 11 of the path | `prism-code check` | `contract.theorem-unproved` for SITE-02 and SITE-04; `proof.rejected` for `framework_exactly_path` | yes, 7 of 7 proved |
| `member.4.role=Treasurer` changed to `Chair` in `aboutPageLines`, vector left as it was | `prism-code build` | `build.vectors`: 1 of 15 acceptance vectors are not what the model's own rules answer | yes, build passes |

The first two rows were run on the one page model; the last two on the three page model.

## Holospace

Opened in the holospace shell built from `Hologram-Technologies/holospace-shell` `main` (c287701), served on
localhost with the holo beside it: judged verified, 15 of 15 of its own examples, View mounted in the sandboxed
frame. The home, framework and about pages were each opened by a link inside the View and every section drew;
a header section link from another page returned to the home page at that section. Tested, not proved, in one
Chromium based browser.

## Open

- What the theorems cover is the router: which request is which page, and that every other is refused. Each
  page's words are held by one acceptance vector, byte for byte; they are tested, not proved.
- A path is read as its length and two numbers of eight bytes each, so the router tells paths of at most
  sixteen bytes apart. A longer path needs a third number before it can be a page.
- Qortara checks were not run: the `qortara` command is not installed on this machine. Open owner action.
- A View carries no font files, so the page uses system faces where the live site uses Space Grotesk and
  JetBrains Mono. A holospace frame blocks links that leave the page.
- Not in the app yet: `/agents/`, `/blog/`, `/docs/` and `/playground/`. Their links lead to the live site.
