# Website rendering, model-owned motion and publication

Status: implemented

Source inventory observed at `251ad65587aa5dd0ace69f4a6306410ff2dc83d1`. This status describes existing source boundaries, not a new design approval, claim of correctness or qualification.

Source routes and model-owned motion produce the site; PR validation and main publication are distinct. Linked material does not establish product or mathematical qualification.

| Boundary | Existing owning source |
| --- | --- |
| Application routes and renderer | [src](../../src), [package.json](../../package.json) |
| Documentation and motion obligations | [src/docs/AGENTS.md](../../src/docs/AGENTS.md), [motion](../../motion), [holo](../../holo) |
| Publication tooling | [scripts](../../scripts), [ipfs-host](../../ipfs-host) |
| PR check and deployment boundaries | [.github/workflows/ci.yml](../../.github/workflows/ci.yml), [.github/workflows/deploy.yml](../../.github/workflows/deploy.yml) |

Follow the existing [verification map](../../VERIFICATION.md) and [repository governance](../../GOVERNANCE.md). Record exact-revision tests separately; this page does not change product gates.
