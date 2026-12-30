# Site verification record

Project-owned evidence for the UOR Foundation site app, as `AGENTS.md` asks under Gate quality.
prism-code 0.11.2, 2026-11-24.

## Result

- Pages the model holds, 16: `/`, `/about/`, `/framework/`, `/agents/`, `/blog/` and the eleven posts under
  `/blog/<slug>/`.
- `prism-code check`: 49 of 49 theorems proved by Lean's kernel, 0 contract violations.
- `prism-code build`: 35 of 35 acceptance vectors replayed: one per page, byte for byte, and 19 refusals.
- `prism-code verify`: identities verified, sealed, level P0.
- Holo address: `blake3:58060d533b39e9ecff383a952bf0e40627d223054a422c7a6ca0e686c48f1b86`, 5.0 MB.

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
| The about page's `title=` changed, vector left as it was | `prism-code build` | `build.vectors`: 1 of 35 acceptance vectors are not what the model's own rules answer | yes, build passes |

Rows one and two were run on the one page model, three and four on the three page model, five to seven on this one.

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

## Matching the live site

The View draws each page as the website's own components do, so the two match element for element:

- `app/view/site.css` is the website's compiled stylesheet (`dist/assets/index-*.css` of the same build), with its
  woff2 fonts embedded. The markup in `app/view/app.js` uses the components' own classes, one function per
  component, named beside it.
- `app/view/icons.js` is the markup lucide-react renders for each icon the pages use, and the site's brand marks.
- Posts are rendered by `app/view/marked.js`, marked 18.1.1, the version the site's lockfile names, with the
  site's renderer (heading ids, the contents list, links). Diagrams are the site's `figures.ts` HTML, held in
  the model; the digit reader is `app/view/demo.js`, the site's `mnist-demo.html` as a string.
- Motion is the site's two braille motions (`src/motion`), with the numbers its Motion holo answers.
- "Copy page" copies Markdown the View writes from the model's answer. For all eleven posts and the framework
  page it is byte for byte the site's own `.md` file (checked in Node against `dist/`).

Every word, link and title is the model's. `app/src/Blog.lex.tex` was written again from `src/blog/posts.data.ts`
with each post's Markdown as the site keeps it, and each page's vector was computed from the model's own
definitions, not from the guest.

Compared side by side with https://uor.foundation in one Chromium based browser, 2026-11-24: the home, about,
framework, agents and blog pages, two posts, a diagram, the digit reader (it read a drawn 1), the phone menu, the
blog filter, header links from an inner page (`/#about`), a highlight card (`?from=highlights` and "Back to
highlights"), "Copy page", and a link to a page the app does not hold (`/share.md`). Tested, not proved.

What the host page (`holo-host/`) adds to the holospace shell's frame, each admitting nothing from the network:
`font-src data:` for the fonts the View carries, `'unsafe-eval'` because the digit reader evaluates its
program from a string, `clipboard-write`, and new tabs for links that leave the site. It also carries, outside
the frame: the site's Q corner on the home page (Q is reached over the network, which the frame has none of),
the site's analytics, and its braille wait while the app is verified.

Not the same:

- A page appears after the app is fetched and verified, so the wait shows for a moment on every first visit; the
  live site shows the home page at once. Not measured.
- In phone emulation the frame shows a scrollbar the top level page does not. Real phones overlay scrollbars in
  frames too; not checked on a device.
- The Q orb answers only from https://uor.foundation, so it could not be seen in the local preview; the code is
  the site's own component, unchanged.

## Speed, phase 1

Every file the app's pages need is named by its content: the app by its BLAKE3 label (`/k/<label>.holo`), the
holospace library by its pinned release (`/holospace/<commit>/`), the host script and the Q corner by their hashes.
`/holospace-sw.js` (from `holo-host/sw.js`) serves them from its cache forever, with no request, and answers the
app's 16 page addresses from its cache while it fetches them again for the next visit. The page asks for the app,
the library and the kernel at once, the View document is kept under the app's label, the View's images are WebP
from the site's originals at up to twice their shown size (3.93 MB to 0.68 MB), and Q's panel is fetched once the
home page is idle. The holospace still checks the app's bytes against their label and judges them on every visit.

Measured on localhost, one Chromium based browser, 2026-11-24, time from navigation to the app ready:

| Visit | Before | After |
| --- | --- | --- |
| First, nothing stored | 1.81 s | 1.40 s |
| Returning | 1.50 s | 0.90 to 1.02 s, no request to the network |

Localhost hides the network, so on a real connection the first visit gains more (the app's download is 1.0 MB
smaller and starts at once). What remains on a returning visit is the holospace library's own work: judging the
app and replaying its examples, starting its container, and hashing in JavaScript. That is phase 2, in the
library (Hologram-Technologies/holospace-shell) and in Hologram's browser build.
