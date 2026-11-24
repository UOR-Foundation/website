# Site verification record

Project-owned evidence for the UOR Foundation site app, as `AGENTS.md` asks under Gate quality.
prism-code 0.11.2, 2026-11-24.

## Result

- Pages the model holds, 16: `/`, `/about/`, `/framework/`, `/agents/`, `/blog/` and the eleven posts under
  `/blog/<slug>/`.
- `prism-code check`: 49 of 49 theorems proved by Lean's kernel, 0 contract violations.
- `prism-code build`: 35 of 35 acceptance vectors replayed: one per page, byte for byte, and 19 refusals.
- `prism-code verify`: identities verified, sealed, level P0.
- Holo address: `blake3:8604e98ab78a3081e0b112b0e439695dff71115c646c87140ec7a598a866472c`, 4.6 MB.

## What is proved, and what is not

A request is read as its length and six numbers of eight bytes each. Each page has a flag.

- `*_exactly_*`: a page's flag is set exactly when the request is that page's path.
- `*_alone`: at a page's path, no other page's flag is set.
- `*_picked` and `none_picked`: given one flag alone, the router picks that page; given none, it picks no page.

That a page's path is answered with that page, and any other request refused, follows from these three by
substituting one into the next, since the router is defined as the choice applied to the flags. That last step
is by definition and is not itself a theorem here. The direct statements (a path gives its page; no path gives
no page) were proved for three pages, and at sixteen the prover did not finish them within ten minutes, so
they were replaced by the three above.

Each page's words are held by one acceptance vector. They are tested, not proved.

## Planted defects

| Defect | Command | Diagnostic | Restored |
| --- | --- | --- | --- |
| `ribbon.tag=Beta` changed to `Stable` in `headerLines`, vector left as it was | `prism-code build` | `build.vectors`: 1 of 7 acceptance vectors are not what the model's own rules answer | yes, build passes |
| `isHome` reduced to `(length =? 1)`, so any one byte request is the home page | `prism-code check` | `contract.theorem-unproved` for SITE-01 and SITE-02; `proof.rejected` for `home_exactly_root` | yes, 3 of 3 proved |
| `isFramework` no longer reads bytes 9 to 11 of the path | `prism-code check` | `contract.theorem-unproved` for SITE-02 and SITE-04; `proof.rejected` for `framework_exactly_path` | yes, 7 of 7 proved |
| `member.4.role=Treasurer` changed to `Chair` in `aboutPageLines`, vector left as it was | `prism-code build` | `build.vectors`: 1 of 15 acceptance vectors are not what the model's own rules answer | yes, build passes |
| `isBlog` set at a seven byte request in place of six | `prism-code check` | `contract.theorem-unproved` for SITE-02 and SITE-06; `proof.rejected` for `blog_exactly_path` | yes, 49 of 49 proved |
| One word of the first post changed in `Blog.lex.tex`, vector left as it was | `prism-code build` | `build.vectors`: 1 of 35 acceptance vectors are not what the model's own rules answer | yes, build passes |

Rows one and two were run on the one page model, three and four on the three page model, five and six on this one.

## Holospace

Opened in the holospace shell built from `Hologram-Technologies/holospace-shell` `main` (c287701), served on
localhost with the holo beside it: judged verified, 35 of 35 of its own examples, View mounted in the sandboxed
frame. Opened by links inside the View: the home page, the framework page, the about page, the blog index, one
post from the index, and the agents page. Tested, not proved, in one Chromium based browser.

## How the blog and the agents page came here

Their words were moved once from the website's `src/blog/posts.data.ts`, `src/blog/figures.ts` and
`src/agent/` into `app/src/Blog.lex.tex` and `app/src/Site.lex.tex`. The model is now their source.

- A post's three diagrams are given in their plain text form, as the site's own Markdown twins give them.
- The live digit reader in one post is given as a link to it on the live site, as the Markdown twin does.
- A link in a post to a page the model does not hold is given as its address on the live site.
- A percent sign and a no-break space cannot be written in a LexLean string, so a line that holds one is
  spelled as its pieces and those bytes.

## Open

- A path is read as six numbers of eight bytes, so the router tells paths of at most 48 bytes apart.
- Qortara checks were not run: the `qortara` command is not installed on this machine. Open owner action.
- A View carries no font files, so the page uses system faces where the live site uses Space Grotesk and
  JetBrains Mono. A holospace frame blocks links that leave the page.
- The post page has no "Copy page" or "Markdown" control and no side list of headings.
- Not in the app: `/docs/`, `/playground/`, `/agents/discord`, and the plain text files for agents
  (`llms.txt`, the `.md` twins, the RSS feed). Their links lead to the live site.

## The live site's host page

`holo-host/` and `scripts/holospace-site.mjs`, in the website repository, serve the pages this app holds as the
app itself: the page fetches `/app.holo`, takes it only if it is the label the page was built with, has the
holospace kernel judge it, runs it as a container, and mounts its View in a sandboxed frame. Which routes the
app holds is asked of the app at build time; a route it refuses keeps the page the site already had.

Previewed locally from the built site (`vite preview`), 2026-11-24, one Chromium based browser: judged
verified, 35 of 35 examples, run as a container; a post opened directly by its address; the address bar
followed a link inside the View, and Back returned to the post. Tested, not proved.

The host's frame allows one thing the holospace shell's does not: a link that leaves the site may open a new
tab. The frame still has an opaque origin and no network.
