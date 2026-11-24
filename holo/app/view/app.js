// The site's pages, drawn as the website's own components draw them: the same elements, the same classes
// (site.css is the website's compiled stylesheet), the same icons and the same motion. The model decides every
// word, link and page; this file only places them. Each page function mirrors one component of the website,
// named beside it.
import { invoke } from './prism.js';
import { marked } from './marked.js';
import demoPage from './demo.js';
import * as I from './icons.js';

const HOME = '/';
const REFUSAL = 'not found';

// ---------- the model's answer ----------

/**
 * A page as the model answers it: one `key=value` per line, the key up to the first `=`. After the first empty
 * line, the rest is the page's text, kept whole as `page.text`.
 */
function read(answer) {
  const page = new Map();
  const end = answer.indexOf('\n\n');
  // The model ends every line of the text with a newline; the text itself ends with its last line.
  page.text = end < 0 ? '' : answer.slice(end + 2).replace(/\n$/, '');
  for (const line of (end < 0 ? answer : answer.slice(0, end)).split('\n')) {
    const cut = line.indexOf('=');
    if (cut > 0) page.set(line.slice(0, cut), line.slice(cut + 1));
  }
  return page;
}
/** The numbered entries under a prefix, `prefix.1.…`, `prefix.2.…`, for as long as `first` is given. */
function entries(page, prefix, first) {
  const out = [];
  for (let n = 1; page.has(`${prefix}.${n}.${first}`); n += 1) out.push((field) => page.get(`${prefix}.${n}.${field}`) ?? '');
  return out;
}
/** The numbered values under a prefix, `prefix.1`, `prefix.2`, for as long as they are given. */
function values(page, prefix) {
  const out = [];
  for (let n = 1; page.has(`${prefix}.${n}`); n += 1) out.push(page.get(`${prefix}.${n}`));
  return out;
}

// ---------- markup ----------

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// A link the model gives: an https address opens a new tab, as the website's do; a path stays in the site.
const href = (to) => (/^https:\/\//.test(to ?? '') ? `href="${esc(to)}" target="_blank" rel="noreferrer"` : /^\/[a-z0-9./_?=#-]*$/i.test(to ?? '') ? `href="${esc(to)}"` : '');
// The View's own images, by the key the model gives.
const IMAGES = new Map([...document.querySelectorAll('#images img')].map((img) => [img.dataset.key, img.getAttribute('src')]));
const image = (key) => IMAGES.get(String(key).toLowerCase().replace(/[^a-z0-9-]/g, '')) ?? '';
// Text that decodes from its bytes, as the website's <Decoded>: at once, or when first seen.
const decoded = (text, when = 'mount') => `<span data-decode="${when}" data-text="${esc(text)}">${esc(text)}</span>`;

// src/site/type.ts
const FD_HERO = 'fd-head text-fd-hero font-medium tracking-[-0.035em]';
const FD_SECTION = 'fd-head text-fd-section font-bold tracking-[-0.02em]';
const FD_ARTICLE = 'fd-head text-fd-article font-bold tracking-[-0.02em]';
const FD_CARD_LG = 'fd-head text-fd-card-lg font-medium break-words';
const FD_CARD = 'fd-head text-fd-card font-medium break-words';
const FD_COLUMN = 'fd-head text-fd-column font-medium';
const FD_LEAD = 'text-fd-lead text-[hsl(var(--fd-dim))]';
const FD_BODY = 'text-fd-body text-[hsl(var(--fd-dim))]';
const FD_EYEBROW = 'fd-mono text-fd-eyebrow uppercase tracking-[0.2em] text-[hsl(var(--fd-accent))]';
const FD_CATEGORY = 'fd-mono text-fd-label uppercase tracking-[0.2em] text-[hsl(var(--fd-accent))]';
const FD_LABEL = 'fd-mono text-fd-label uppercase tracking-[0.2em] text-[hsl(var(--fd-dim))]';
const PRIMARY = 'rounded-full bg-[hsl(var(--fd-fg))] px-7 py-3.5 text-base font-medium text-[hsl(var(--fd-bg))] transition-colors hover:bg-[hsl(var(--fd-accent))]';
const GHOST = 'rounded-full border border-[hsl(var(--fd-line))] px-7 py-3.5 text-base font-medium transition-colors hover:border-[hsl(var(--fd-fg))]';
const CARD = 'rounded-2xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] p-8';
const label = (text) => `<p class="${FD_EYEBROW} mb-5">// ${esc(String(text).toUpperCase())}</p>`;
const ROOT = 'foundation min-h-screen bg-[hsl(var(--fd-bg))] text-[hsl(var(--fd-fg))]';

// src/site/SiteHeader.tsx and src/site/MobileMenu.tsx. `home` is the home page's own header, whose links are its sections.
function header(page, home) {
  const nav = entries(page, 'nav', 'label').map((n) => ({ label: n('label'), to: `${home ? '' : '/'}#${n('target')}` }));
  const links = nav.map((n) => `<a href="${esc(n.to)}" class="hidden whitespace-nowrap hover:text-[hsl(var(--fd-fg))] md:inline">${esc(n.label)}</a>`).join('');
  const marks = `<div class="hidden items-center gap-4 md:flex"><a ${href(page.get('link.github'))} aria-label="GitHub"${home ? ' title="GitHub"' : ''} class="transition-colors hover:text-[hsl(var(--fd-fg))]">${I.GithubMark('h-[24px] w-[24px]')}</a><a ${href(page.get('link.discord'))} aria-label="Discord" class="transition-colors hover:text-[hsl(var(--fd-fg))]">${I.DiscordMark('h-[24px] w-[24px]')}</a></div>`;
  const menu = `<button aria-label="Open menu" aria-expanded="false" data-menu class="fd-press -mr-2 p-2 text-[hsl(var(--fd-fg))] md:hidden">${I.Menu('h-6 w-6')}</button>`;
  const rule = home ? '<span aria-hidden="true" class="hidden h-6 w-px bg-[hsl(var(--fd-line-strong))] md:block"></span><span aria-hidden="true" class="hidden"></span>' : '<span aria-hidden="true" class="hidden md:block h-6 w-px bg-[hsl(var(--fd-line-strong))]"></span>';
  const bar = `<nav class="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6"><a href="/" class="fd-head flex shrink-0 items-center gap-3 text-xl font-bold tracking-normal sm:text-2xl"><img src="${image('uor-icon')}" alt="" aria-hidden="true" class="h-8 w-auto shrink-0"><span>${esc(page.get('brand'))}</span></a><div class="flex items-center gap-4 text-lg text-[hsl(var(--fd-dim))] lg:gap-7">${links}${rule}${marks}${menu}</div></nav>`;
  const sheet = `<div class="fd-sheet md:hidden" aria-hidden="true" data-sheet><nav class="flex flex-col gap-2 px-6 pt-36">${nav.map((n, i) => `<a href="${esc(n.to)}" data-delay="${80 + i * 60}" class="fd-sheet-item fd-head fd-press border-b border-[hsl(var(--fd-line))] py-5 text-3xl font-bold">${esc(n.label)}</a>`).join('')}<div data-delay="${80 + nav.length * 60}" class="fd-sheet-item mt-8 flex gap-6 text-[hsl(var(--fd-dim))]"><a ${href(page.get('link.github'))} aria-label="GitHub" class="fd-press">${I.GithubMark('h-7 w-7')}</a><a ${href(page.get('link.discord'))} aria-label="Discord" class="fd-press">${I.DiscordMark('h-7 w-7')}</a></div></nav></div>`;
  if (home) return { bar: `<header data-top class="sticky top-0 z-20 backdrop-blur-md transition-colors duration-300 bg-transparent">${bar}<span aria-hidden="true" data-line class="fd-header-line transition-opacity duration-500 opacity-0"></span></header>`, sheet };
  return { bar: `<header class="sticky top-0 z-20 bg-[hsl(var(--fd-bg)/0.8)] backdrop-blur-md">${bar}<span aria-hidden="true" class="fd-header-line"></span></header>`, sheet };
}

const footLinks = (page, gap) => `<div class="flex flex-wrap items-center justify-center ${gap} gap-y-3">${entries(page, 'footer', 'label').map((f) => `<a ${href(f('href'))} class="transition-colors hover:text-[hsl(var(--fd-fg))]">${esc(f('label'))}</a>`).join('')}</div><span>${esc(page.get('footer.copyright'))}</span>`;
// The footer of the home, about and framework pages: the wordmark, then the links.
const wordmarkFooter = (page) => `<footer class="pt-8"><div class="fd-wordmark-wrap fd-wm-solid mx-auto max-w-7xl px-6"><div class="fd-wordmark-row"><div class="fd-wm-row-inner"><span aria-hidden="true" class="fd-wm-mask" data-icon></span><span class="fd-wordmark" data-text="${esc(page.get('brand'))}">${esc(page.get('brand'))}</span></div></div></div><div class="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6 py-10 text-base text-[hsl(var(--fd-dim))] sm:justify-between">${footLinks(page, 'gap-x-10')}</div></footer>`;
// The agents page's footer and the blog's.
const agentsFooter = (page) => `<footer class="border-t border-[hsl(var(--fd-line))] text-base text-[hsl(var(--fd-dim))]"><div class="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-6 py-10 sm:justify-between">${footLinks(page, 'gap-x-10')}</div></footer>`;
const blogFooter = (page) => `<footer class="border-t border-[hsl(var(--fd-line))] text-sm text-[hsl(var(--fd-dim))]"><div class="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-6 py-10 sm:justify-between">${footLinks(page, 'gap-x-8')}</div></footer>`;

// ---------- the pages ----------

const ORGANIZATIONS = { aaif: 'fd-logo-white max-w-[180px] max-h-12', nanda: 'fd-logo-white max-w-[190px] max-h-20' };
const copyButton = (cls, iconCls, text) => `<button data-copy="${esc(text)}" data-icon-class="${iconCls}" aria-label="Copy agent skill command" class="${cls}"><span class="text-[hsl(var(--fd-dim))]">$</span><span class="truncate">${esc(text)}</span>${I.Copy(`${iconCls} text-[hsl(var(--fd-dim))]`)}</button>`;

// src/site/FoundationHome.tsx
function home(page) {
  const { bar, sheet } = header(page, true);
  const h2Main = `${FD_SECTION} text-balance`;
  const sub = esc(page.get('hero.sub')).split(/(self-verifying|From edge to cloud,)/).map((part) => (part === 'self-verifying' ? `<span class="whitespace-nowrap"><span data-cycle data-text="${part}">${part}</span></span>` : part === 'From edge to cloud,' ? `<span class="whitespace-nowrap">${part}</span>` : part)).join('');
  const command = page.get('hero.command');
  const stats = entries(page, 'stat', 'value').map((s, i) => `<div class="border-[hsl(var(--fd-line-strong))] px-3 text-center sm:px-6 ${i % 2 === 1 ? 'border-l' : ''} xl:border-l ${i === 0 ? 'xl:border-l-0' : ''}"><p class="fd-head fd-fold-stat font-bold tracking-tight">${esc(s('value'))}</p><p class="fd-mono mt-[clamp(6px,1.2vh,12px)] text-xs uppercase tracking-[0.2em] sm:text-base text-[hsl(var(--fd-dim))]">${esc(s('label'))}</p></div>`).join('');
  const orgs = entries(page, 'org', 'name').map((o) => `<a ${href(o('href'))} aria-label="${esc(o('name'))}" class="flex h-20 min-w-0 items-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[hsl(var(--fd-fg))]"><img src="${image(`org-${o('image')}`)}" alt="${esc(o('name'))}" class="h-auto w-full object-contain ${ORGANIZATIONS[o('image')] ?? ''}"></a>`).join('');
  const points = entries(page, 'point', 'title').map((p) => {
    const lines = [];
    for (let n = 1; p(`line.${n}`) !== ''; n += 1) lines.push(`<li class="flex gap-2.5 text-base leading-snug text-[hsl(var(--fd-dim))]"><span aria-hidden="true" class="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[hsl(var(--fd-line-strong))]"></span><span>${esc(p(`line.${n}`))}</span></li>`);
    return `<div class=""><h3 class="${FD_COLUMN} whitespace-pre-line">${esc(p('title').replaceAll('|', '\n'))}</h3><ul class="mt-4 space-y-3">${lines.join('')}</ul></div>`;
  }).join('');
  const posts = entries(page, 'post', 'title').map((p) => `<a ${href(p('href'))} class="fd-press group flex w-[82%] shrink-0 snap-start flex-col overflow-hidden rounded-2xl md:w-[calc((100%-2.5rem)/3)] border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] transition-all duration-300 hover:-translate-y-1 hover:border-[hsl(var(--fd-accent)/0.5)]"><div class="relative h-52 shrink-0 overflow-hidden"><img src="${image(`post-${p('image')}`)}" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"><div class="absolute inset-0 bg-gradient-to-t from-[hsl(var(--fd-panel))] to-transparent"></div></div><div class="flex flex-1 flex-col p-8"><p class="${FD_CATEGORY}">${esc(p('category'))}</p><h3 class="${FD_CARD} mt-5 text-balance">${esc(p('title'))}</h3><p class="fd-mono mt-auto pt-8 text-sm text-[hsl(var(--fd-dim))]">${esc(p('date'))}</p></div></a>`).join('');
  const people = entries(page, 'person', 'name').map((c) => `<div class="fd-contrib"><span class="fd-contrib-hex"><img src="${image(`person-${c('name')}`)}" alt="${esc(c('name'))}" loading="lazy"></span><p class="fd-contrib-name">${esc(c('name'))}</p><p class="fd-contrib-role">${esc(c('role'))}</p></div>`).join('');
  return `<div class="foundation fd-home min-h-screen bg-[hsl(var(--fd-bg))] text-[hsl(var(--fd-fg))]">
<div data-ribbon class="fd-notification relative bg-[hsl(var(--fd-accent))] px-6 py-2.5 text-center text-sm text-[hsl(var(--fd-bg))] sm:px-10"><span class="inline">${esc(page.get('ribbon.text'))}</span><span class="fd-notification-tag">${esc(page.get('ribbon.tag'))}</span><span class="fd-notification-dot mx-2 opacity-50">•</span><a href="#framework" class="whitespace-nowrap font-semibold underline underline-offset-4">${esc(page.get('ribbon.cta'))}</a><button aria-label="Close" data-close-ribbon class="absolute right-4 top-1/2 -translate-y-1/2">${I.X('h-4 w-4')}</button></div>
${bar}
<main>
<div class="fd-fold" data-fold style="--fd-ribbon-h: 40px">
<section class="fd-fold-hero"><div class="mx-auto max-w-6xl px-6 text-center">
<h1 class="${FD_HERO} mx-auto whitespace-pre-line">${decoded(`${page.get('hero.lead')}\n${page.get('hero.rest')}`)}</h1>
<p class="${FD_LEAD} fd-fold-lead mx-auto mt-[clamp(18px,3.5vh,32px)] max-w-2xl text-balance">${sub}</p>
<p class="${FD_LABEL} mt-[clamp(28px,6vh,56px)]">${esc(page.get('hero.label'))}</p>
<span class="fd-spectrum mt-4">${copyButton('fd-mono relative z-10 inline-flex items-center gap-3 rounded-full border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] max-w-full px-5 py-4 text-sm sm:px-7 sm:text-base transition-colors hover:border-[hsl(var(--fd-dim))]', 'h-4 w-4', command)}</span>
<p class="fd-hero-steward">${esc(page.get('hero.steward'))}</p>
</div></section>
</div>
<section class="fd-fold-stats mx-auto w-full max-w-7xl px-6 py-20 md:py-32"><div class="grid grid-cols-2 gap-y-[clamp(20px,4vh,48px)] xl:grid-cols-4">${stats}</div></section>
<section id="about" class="fd-sec scroll-mt-16"><div class="mx-auto max-w-7xl px-6 py-20 md:py-32"><div class="grid gap-12 lg:grid-cols-[1.06fr_1fr] lg:gap-16">
<div>${label(page.get('about.label'))}<h2 class="${h2Main} whitespace-pre-line">${decoded(page.get('about.title').replaceAll('|', '\n'), 'seen')}</h2><p class="${FD_LABEL} mt-14 mb-6">${esc(page.get('about.orgLabel'))}</p><div aria-label="Organizations" class="grid max-w-md grid-cols-2 items-center gap-x-10 gap-y-8">${orgs}</div><a ${href(page.get('about.cta.href'))} class="${PRIMARY} mt-12 inline-flex items-center">${esc(page.get('about.cta.label'))}</a></div>
<div class="lg:pt-10"><p class="${FD_BODY} max-w-xl">${esc(page.get('about.body'))}</p><div class="mt-12 grid gap-8 sm:grid-cols-3">${points}</div></div>
</div></div></section>
<section id="framework" class="fd-sec relative scroll-mt-16 overflow-hidden">
<img src="${image('prism')}" alt="" aria-hidden="true" width="1920" height="1072" loading="lazy" class="pointer-events-none absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-50 md:object-right md:opacity-100 lg:left-auto lg:right-[max(1.5rem,calc((100vw_-_80rem)/2))] lg:w-[min(84%,1400px)] lg:[mask-image:linear-gradient(to_right,black_calc(100%_-_160px),transparent)]">
<div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,hsl(var(--fd-bg))_30%,hsl(var(--fd-bg)/0.45)_55%,transparent_78%)]"></div>
<div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,hsl(var(--fd-bg))_0%,transparent_18%,transparent_82%,hsl(var(--fd-bg))_100%)]"></div>
<div class="relative mx-auto max-w-7xl px-6 py-24 md:py-40">${label(page.get('sdk.label'))}<h2 class="${h2Main} whitespace-pre-line">${decoded(page.get('sdk.title').replaceAll('|', '\n'), 'seen')}</h2><p class="${FD_BODY} mt-7 max-w-md">${esc(page.get('sdk.body'))}</p>
<div class="mt-10 flex w-full flex-col sm:w-fit"><p class="${FD_LABEL} mb-4 text-center sm:text-left">${esc(page.get('hero.label'))}</p><div class="flex flex-wrap items-center justify-center gap-x-6 gap-y-4 sm:justify-start"><div class="flex w-full min-w-0 items-stretch rounded-[28px] border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-bg)/0.8)] p-1.5 backdrop-blur sm:w-auto sm:items-center sm:rounded-full sm:pl-6 sm:pr-2">${copyButton('fd-mono inline-flex min-w-0 flex-1 items-center justify-center gap-2.5 py-3 text-xs sm:flex-none sm:justify-start sm:py-0 transition-opacity hover:opacity-80 sm:text-base', 'h-4 w-4 shrink-0', command)}</div><a ${href(page.get('sdk.docs.href'))} class="inline-flex shrink-0 items-center gap-2 text-sm text-[hsl(var(--fd-dim))] transition-colors hover:text-[hsl(var(--fd-fg,0_0%_100%))]">${I.BookOpen('h-4 w-4')} ${esc(page.get('sdk.docs.label'))}</a></div></div>
</div></section>
<section id="posts" class="fd-sec scroll-mt-16"><div class="mx-auto max-w-7xl px-6 py-20 md:py-32">
<div class="flex flex-wrap items-end justify-between gap-6"><div>${label(page.get('posts.label'))}<h2 class="${h2Main}">${decoded(page.get('posts.title'), 'seen')}</h2></div><div class="flex shrink-0 items-center gap-3"><button type="button" aria-label="Previous posts" data-slide="-1" class="grid h-12 w-12 place-items-center rounded-full border border-[hsl(var(--fd-line))] text-[hsl(var(--fd-fg))] transition-colors hover:border-[hsl(var(--fd-accent)/0.6)]">${I.ChevronLeft('h-5 w-5')}</button><button type="button" aria-label="Next posts" data-slide="1" class="grid h-12 w-12 place-items-center rounded-full border border-[hsl(var(--fd-line))] text-[hsl(var(--fd-fg))] transition-colors hover:border-[hsl(var(--fd-accent)/0.6)]">${I.ChevronRight('h-5 w-5')}</button><a ${href(page.get('posts.all.href'))} class="${GHOST} shrink-0">${esc(page.get('posts.all.label'))}</a></div></div>
<div data-rail class="fd-snap fd-rail -mx-6 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-6 md:mx-0 md:gap-5 md:px-0">${posts}</div>
</div></section>
<section id="community" class="fd-sec scroll-mt-16"><div class="mx-auto max-w-7xl px-6 py-20 md:py-32 text-center">
<h2 class="${h2Main} mx-auto max-w-4xl whitespace-pre-line">${decoded(page.get('closing.title').replaceAll('|', '\n'), 'seen')}</h2>
<span class="fd-spectrum fd-spectrum-lift mt-10"><a ${href(page.get('closing.cta.href'))} class="${PRIMARY} relative z-10">${esc(page.get('closing.cta.label'))}</a></span>
<div class="mx-auto mt-20 flex max-w-[340px] flex-wrap items-start justify-center gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 sm:max-w-[520px] md:max-w-[700px] lg:max-w-6xl">${people}<div class="fd-contrib"><span class="fd-contrib-hex fd-contrib-more">${I.Plus('h-7 w-7')}</span><p class="fd-contrib-name">${esc(page.get('more.count'))}</p><p class="fd-contrib-role">${esc(page.get('more.label'))}</p></div></div>
</div></section>
</main>
${wordmarkFooter(page)}
${sheet}
</div>`;
}

// src/about/About.tsx
function about(page) {
  const { bar, sheet } = header(page, false);
  const sec = 'fd-sec mx-auto max-w-7xl px-6 py-28';
  const focus = entries(page, 'focus', 'title').map((f, i) => `<div class="rounded-2xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] p-8"><p class="${FD_CATEGORY}">0${i + 1}</p><h3 class="${FD_COLUMN} mt-5">${esc(f('title'))}</h3><p class="mt-3 text-base leading-relaxed text-[hsl(var(--fd-dim))]">${esc(f('body'))}</p></div>`).join('');
  const members = entries(page, 'member', 'name').map((m) => `<a ${href(m('href'))} class="group flex flex-col rounded-2xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[hsl(var(--fd-accent)/0.5)]"><span class="fd-contrib-hex"><img src="${image(`board-${m('photo')}`)}" alt="${esc(m('name'))}" loading="lazy"></span><h3 class="${FD_CARD} mt-6">${esc(m('name'))}</h3><p class="${FD_CATEGORY} mt-2">${esc(m('role'))}</p><p class="mt-4 text-sm leading-relaxed text-[hsl(var(--fd-dim))]">${esc(m('bio'))}</p><span class="mt-auto inline-flex items-center gap-1 pt-6 text-sm text-[hsl(var(--fd-dim))] group-hover:text-[hsl(var(--fd-fg))]">${esc(page.get('member.link'))}${I.ArrowUpRight('h-3.5 w-3.5')}</span></a>`).join('');
  const papers = entries(page, 'paper', 'title').map((d) => `<a ${href(d('href'))} class="group flex items-center justify-between border-b border-[hsl(var(--fd-line))] py-6 transition-colors hover:text-[hsl(var(--fd-accent))]"><span class="fd-head text-xl font-medium md:text-2xl">${esc(d('title'))}</span>${I.ArrowUpRight('h-5 w-5 text-[hsl(var(--fd-dim))] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5')}</a>`).join('');
  return `<div class="${ROOT}">${bar}<main>
<section class="mx-auto max-w-7xl px-6 pb-24 pt-28 md:pt-36">${label(page.get('intro.label'))}<h1 class="${FD_HERO}">${decoded(page.get('intro.title'))}</h1><p class="${FD_LEAD} mt-7 max-w-2xl text-balance">${esc(page.get('intro.line'))}</p><a ${href(page.get('intro.cta.href'))} class="${PRIMARY} mt-10 inline-flex items-center gap-2">${esc(page.get('intro.cta.label'))}${I.ArrowUpRight('h-4 w-4')}</a></section>
<section class="${sec}">${label(page.get('focus.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('focus.title'), 'seen')}</h2><div class="mt-14 grid gap-5 md:grid-cols-3">${focus}</div></section>
<section class="${sec}">${label(page.get('board.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('board.title'), 'seen')}</h2><p class="${FD_BODY} mt-7 max-w-xl">${esc(page.get('board.line'))}</p><div class="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">${members}</div></section>
<section class="${sec}">${label(page.get('papers.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('papers.title'), 'seen')}</h2><div class="mt-14 border-t border-[hsl(var(--fd-line))]">${papers}</div></section>
<section class="${sec} text-center"><h2 class="${FD_SECTION}">${decoded(page.get('end.title'), 'seen')}</h2><span class="fd-spectrum fd-spectrum-lift mt-10"><a ${href(page.get('end.cta.href'))} class="${PRIMARY} relative z-10">${esc(page.get('end.cta.label'))}</a></span></section>
</main>${wordmarkFooter(page)}${sheet}</div>`;
}

// src/framework/Framework.tsx
const REF_ICONS = { 'book-open': I.BookOpen, github: I.Github, package: I.Package };
function framework(page) {
  const { bar, sheet } = header(page, false);
  const sec = 'fd-sec mx-auto max-w-7xl scroll-mt-20 px-6 py-24';
  const panel = 'rounded-2xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))]';
  const mono = 'font-mono text-xs uppercase tracking-[0.2em] text-[hsl(var(--fd-dim))]';
  const chip = 'rounded-full border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-bg))] px-4 py-2 text-center font-mono text-sm';
  const refs = entries(page, 'ref', 'label').map((r) => `<a ${href(r('href'))} class="${GHOST} inline-flex items-center gap-2">${(REF_ICONS[r('icon')] ?? (() => ''))('h-4 w-4')}${esc(r('label'))}</a>`).join('');
  const toc = entries(page, 'toc', 'label').map((t) => `<a href="#${esc(t('target'))}" class="text-sm text-[hsl(var(--fd-dim))] transition-colors hover:text-[hsl(var(--fd-fg))]">${esc(t('label'))}</a>`).join('');
  const pipe = values(page, 'pipe');
  const arrow = (cls) => I.ArrowRight(cls);
  const one = page.get('problem.one.label').split('|').map(esc).join('<br>');
  return `<div class="${ROOT}">${bar}<main>
<section class="mx-auto max-w-7xl px-6 pb-16 pt-28 md:pt-36">${label(page.get('top.label'))}<h1 class="${FD_HERO} max-w-4xl text-balance">${decoded(page.get('top.title'))}</h1><p class="${FD_LEAD} mt-7 max-w-2xl text-balance">${esc(page.get('top.line'))}</p><div class="mt-10 flex flex-wrap gap-3">${refs}</div>
<nav aria-label="On this page" class="mt-16 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-[hsl(var(--fd-line))] py-5"><span class="${mono}">${esc(page.get('toc.label'))}</span>${toc}<span class="ml-auto flex gap-2"><button data-copy-page class="inline-flex items-center gap-1.5 text-sm text-[hsl(var(--fd-dim))] hover:text-[hsl(var(--fd-fg))]" data-icon-class="h-3.5 w-3.5">${I.Copy('h-3.5 w-3.5')}${esc(page.get('copy.label'))}</button><a ${href(page.get('markdown.href'))} class="inline-flex items-center gap-1.5 pl-3 text-sm text-[hsl(var(--fd-dim))] hover:text-[hsl(var(--fd-fg))]">${I.FileText('h-3.5 w-3.5')}${esc(page.get('markdown.label'))}</a></span></nav></section>
<section id="problem" class="${sec}">${label(page.get('problem.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('problem.title'), 'seen')}</h2><div class="mt-14 grid gap-12 lg:grid-cols-2 lg:items-center"><div class="space-y-5">${values(page, 'problem.body').map((p) => `<p class="${FD_BODY}">${esc(p)}</p>`).join('')}</div><div class="${panel} p-8"><div class="grid items-center gap-6 sm:grid-cols-[1fr_auto_1fr]"><div class="grid grid-cols-2 gap-2">${values(page, 'chip').map((x) => `<span class="${chip}">${esc(x)}</span>`).join('')}</div>${arrow('mx-auto h-5 w-5 rotate-90 text-[hsl(var(--fd-dim))] sm:rotate-0')}<div class="grid gap-2">${values(page, 'outcome').map((x) => `<span class="rounded-lg border border-dashed border-[hsl(var(--fd-line))] px-3 py-2 text-center font-mono text-sm text-[hsl(var(--fd-dim))]">${esc(x)}</span>`).join('')}</div></div><div class="mt-6 hidden grid-cols-[1fr_auto_1fr] gap-6 text-center sm:grid"><span class="${mono}">${esc(page.get('problem.caption.labels'))}</span><span></span><span class="${mono}">${esc(page.get('problem.caption.host'))}</span></div><div class="my-8 border-t border-[hsl(var(--fd-line))]"></div><div class="grid items-center gap-6 sm:grid-cols-[1fr_auto_auto]"><div class="grid grid-cols-3 gap-2">${values(page, 'system').map((x) => `<span class="rounded-lg border border-[hsl(var(--fd-line))] px-1 py-2 text-center text-[11px] leading-tight sm:text-xs">${esc(x)}</span>`).join('')}</div>${arrow('mx-auto h-5 w-5 rotate-90 text-[hsl(var(--fd-dim))] sm:rotate-0')}<div class="text-center"><p class="fd-head text-3xl font-bold tracking-[0.3em]">${esc(page.get('problem.one'))}</p><p class="${mono} mt-2">${one}</p></div></div></div></div></section>
<section id="how" class="${sec}">${label(page.get('how.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('how.title'), 'seen')}</h2><div class="${panel} mt-14 flex flex-col items-center gap-3 p-8 sm:flex-row sm:justify-center">${pipe.map((p, i) => `<span class="flex flex-col items-center gap-3 sm:flex-row"><span class="${chip}">${esc(p)}</span>${i < pipe.length - 1 ? arrow('h-4 w-4 rotate-90 text-[hsl(var(--fd-dim))] sm:rotate-0') : ''}</span>`).join('')}</div><div class="mt-5 grid gap-5 md:grid-cols-3">${entries(page, 'step', 'title').map((s, i) => `<div class="${panel} p-8"><p class="${FD_CATEGORY}">0${i + 1}</p><h3 class="${FD_COLUMN} mt-5">${esc(s('title'))}</h3><p class="mt-3 text-base leading-relaxed">${esc(s('plain'))}</p><p class="mt-4 border-t border-[hsl(var(--fd-line))] pt-4 text-sm leading-relaxed text-[hsl(var(--fd-dim))]">${esc(s('tech'))}</p></div>`).join('')}</div><p class="fd-head mt-14 text-center text-2xl font-medium md:text-3xl">${esc(page.get('how.promise'))}</p><p class="${mono} mt-5 text-center">${esc(values(page, 'pillar').join('  ·  '))}</p></section>
<section id="what" class="${sec}">${label(page.get('what.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('what.title'), 'seen')}</h2><p class="${FD_BODY} mt-7 max-w-2xl">${esc(page.get('what.line'))}</p><div class="mt-14 grid gap-5 lg:grid-cols-2"><pre class="${panel} overflow-x-auto p-8 font-mono text-sm leading-7"><code>${esc(values(page, 'code').join('\n'))}</code></pre><div class="grid gap-5 sm:grid-cols-2">${entries(page, 'output', 'title').map((o) => `<div class="${panel} p-6"><h3 class="${FD_CARD}">${esc(o('title'))}</h3><p class="mt-2 text-sm leading-relaxed text-[hsl(var(--fd-dim))]">${esc(o('body'))}</p></div>`).join('')}</div></div></section>
<section id="who" class="${sec}">${label(page.get('who.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('who.title'), 'seen')}</h2><div class="mt-14 grid gap-5 md:grid-cols-3">${entries(page, 'who', 'title').map((w) => `<div class="${panel} p-8"><h3 class="${FD_COLUMN}">${esc(w('title'))}</h3><p class="mt-3 text-base leading-relaxed text-[hsl(var(--fd-dim))]">${esc(w('body'))}</p></div>`).join('')}</div></section>
<section id="glossary" class="${sec}">${label(page.get('gloss.label'))}<h2 class="${FD_SECTION}">${decoded(page.get('gloss.title'), 'seen')}</h2><dl class="mt-14 border-t border-[hsl(var(--fd-line))]">${entries(page, 'gloss', 'term').map((g) => `<div class="grid gap-2 border-b border-[hsl(var(--fd-line))] py-6 md:grid-cols-[16rem_1fr]"><dt class="fd-head text-xl font-medium">${esc(g('term'))}</dt><dd class="text-base text-[hsl(var(--fd-dim))]">${esc(g('body'))}</dd></div>`).join('')}</dl></section>
<section class="${sec} text-center"><h2 class="${FD_SECTION}">${decoded(page.get('end.title'), 'seen')}</h2><div class="mt-10 flex flex-wrap items-center justify-center gap-4"><a ${href(page.get('end.docs.href'))} class="${PRIMARY}">${esc(page.get('end.docs.label'))}</a><span class="fd-spectrum fd-spectrum-lift"><a ${href(page.get('end.cta.href'))} class="${PRIMARY} relative z-10">${esc(page.get('end.cta.label'))}</a></span></div></section>
</main>${wordmarkFooter(page)}${sheet}</div>`;
}

/** The framework page as Markdown, as src/framework/content.ts writes it for "Copy page". */
function frameworkMarkdown(page) {
  const l = [`# ${page.get('top.title')}`, '', `> ${page.get('top.line')}`, ''];
  l.push(`## ${page.get('problem.title')}`, '', ...values(page, 'problem.body').flatMap((p) => [p, '']));
  l.push(`## ${page.get('how.title')}`, '', `Pipeline: ${values(page, 'pipe').join(' → ')}`, '');
  entries(page, 'step', 'title').forEach((s, i) => l.push(`${i + 1}. **${s('title')}**: ${s('tech')} ${s('plain')}`));
  l.push('', page.get('how.promise'), values(page, 'pillar').join(' '), '');
  l.push(`## ${page.get('what.title')}`, '', page.get('what.line'), '', ...entries(page, 'output', 'title').map((o) => `- **${o('title')}**: ${o('body')}`), '');
  l.push(`## ${page.get('who.title')}`, '', ...entries(page, 'who', 'title').map((o) => `- **${o('title')}**: ${o('body')}`), '');
  l.push(`## ${page.get('gloss.label')}`, '', ...entries(page, 'gloss', 'term').map((o) => `- **${o('term')}**: ${o('body')}`), '');
  l.push(`## ${page.get('markdown.next')}`, '', `- [${page.get('markdown.docs')}](${page.get('end.docs.href')})`, '');
  return l.join('\n');
}

// src/agent/Agents.tsx
function agents(page) {
  const { bar, sheet } = header(page, false);
  const sec = 'fd-sec mx-auto max-w-7xl px-6 py-24';
  const actions = entries(page, 'action', 'label');
  const external = (to) => /^https:/.test(to);
  const buttons = actions.map((a, i) => `<a ${href(a('href'))} class="${i === 0 ? `${PRIMARY} inline-flex items-center gap-2` : external(a('href')) ? `${GHOST} inline-flex items-center gap-2` : GHOST}">${esc(a('label'))}${external(a('href')) ? I.ArrowUpRight('h-4 w-4') : ''}</a>`).join('');
  const moves = entries(page, 'move', 'title').map((s, i) => `<div class="${CARD}"><p class="font-mono text-sm text-[hsl(var(--fd-dim))]">0${i + 1}</p><h3 class="${FD_CARD} mt-5">${esc(s('title'))}</h3><p class="mt-3 text-base leading-relaxed text-[hsl(var(--fd-dim))]">${esc(s('body'))}</p></div>`).join('');
  const places = entries(page, 'place', 'name').map((p) => `<div class="${CARD}"><a ${href(p('href'))} class="${FD_CARD} inline-flex items-center gap-2 hover:underline underline-offset-4">${esc(p('name'))}${I.ArrowUpRight('h-4 w-4 text-[hsl(var(--fd-dim))]')}</a><p class="mt-3 text-base leading-relaxed text-[hsl(var(--fd-dim))]">${esc(p('where'))}</p>${p('profile') ? `<a ${href(p('profile'))} class="mt-5 inline-flex items-center gap-2 text-base underline underline-offset-4">${esc(page.get('place.profile'))}${I.ArrowUpRight('h-4 w-4')}</a>` : ''}</div>`).join('');
  return `<div class="${ROOT}">${bar}<main>
<section class="mx-auto max-w-7xl px-6 pb-20 pt-28 md:pt-36"><p class="${FD_EYEBROW} mb-5">// ${esc(page.get('lead.label').toUpperCase())}</p><h1 class="${FD_HERO}">${decoded(page.get('lead.title'))}</h1><p class="${FD_LEAD} mt-7 max-w-2xl text-balance">${esc(page.get('lead.line'))}</p><div class="mt-10 flex flex-wrap gap-3">${buttons}</div><pre class="mt-10 overflow-x-auto rounded-xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] p-5 font-mono text-sm text-[hsl(var(--fd-dim))]">${esc(page.get('lead.prompt'))}</pre></section>
<section class="${sec}"><p class="${FD_EYEBROW} mb-5">// ${esc(page.get('steps.label').toUpperCase())}</p><h2 class="${FD_SECTION}">${decoded(page.get('steps.title'), 'seen')}</h2><div class="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">${moves}</div></section>
<section class="${sec}"><p class="${FD_EYEBROW} mb-5">// ${esc(page.get('places.label').toUpperCase())}</p><h2 class="${FD_SECTION}">${decoded(page.get('places.title'), 'seen')}</h2><div class="mt-14 grid gap-5 md:grid-cols-3">${places}</div></section>
<section class="${sec}"><p class="${FD_EYEBROW} mb-5">// ${esc(page.get('wall.label').toUpperCase())}</p><h2 class="${FD_SECTION}">${decoded(page.get('wall.title'), 'seen')}</h2><p class="${FD_BODY} mt-7 max-w-xl">${esc(page.get('wall.empty'))}</p></section>
<section class="${sec}"><p class="${FD_EYEBROW} mb-5">// ${esc(page.get('better.label').toUpperCase())}</p><h2 class="${FD_SECTION}">${decoded(page.get('better.title'), 'seen')}</h2><p class="${FD_BODY} mt-7 max-w-xl">${esc(page.get('better.line'))}</p><a ${href(page.get('better.cta.href'))} class="${PRIMARY} mt-10 inline-flex items-center gap-2">${esc(page.get('better.cta.label'))}${I.ArrowUpRight('h-4 w-4')}</a></section>
</main>${agentsFooter(page)}${sheet}</div>`;
}

// src/blog/Blog.tsx: the index.
function blog(page, chosen) {
  const { bar, sheet } = header(page, false);
  const all = page.get('blog.all');
  const items = entries(page, 'entry', 'title');
  const categories = [all, ...new Set(items.map((p) => p('category')))];
  const cat = categories.includes(chosen) ? chosen : all;
  const chip = (c) => `rounded-full border px-4 py-1.5 text-sm transition-colors ${cat === c ? 'border-[hsl(var(--fd-fg))] bg-[hsl(var(--fd-fg))] text-[hsl(var(--fd-bg))]' : 'border-[hsl(var(--fd-line))] text-[hsl(var(--fd-dim))] hover:border-[hsl(var(--fd-fg))] hover:text-[hsl(var(--fd-fg))]'}`;
  const card = (p, big) => `<a ${href(p('href'))} class="group flex overflow-hidden rounded-2xl border border-[hsl(var(--fd-line))] bg-[hsl(var(--fd-panel))] transition-all duration-300 hover:-translate-y-1 hover:border-[hsl(var(--fd-accent)/0.5)] ${big ? 'flex-col md:flex-row' : 'flex-col'}"><div class="relative shrink-0 overflow-hidden ${big ? 'h-64 md:h-auto md:w-[58%]' : 'h-52'}"><img src="${image(`post-${p('image')}`)}" alt="" loading="lazy" class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"></div><div class="flex flex-1 flex-col ${big ? 'p-8 md:p-12' : 'p-8'}"><p class="${FD_CATEGORY}">${esc(p('category'))}</p><h3 class="mt-5 text-balance ${big ? FD_CARD_LG : FD_CARD}">${esc(p('title'))}</h3>${big ? `<p class="mt-5 text-lg leading-relaxed text-[hsl(var(--fd-dim))]">${esc(p('summary'))}</p>` : ''}<p class="fd-mono mt-auto pt-8 text-sm text-[hsl(var(--fd-dim))]">${esc(p('date'))}</p></div></a>`;
  const list = items.filter((p) => cat === all || p('category') === cat);
  return `<div class="${ROOT}">${bar}<main class="mx-auto max-w-7xl px-6 pb-32 pt-24"><p class="${FD_EYEBROW} mb-5">// ${esc(page.get('blog.label'))}</p><h1 class="${FD_SECTION}">${decoded(page.get('blog.title'))}</h1><div class="mt-12 flex flex-wrap gap-2" role="tablist" aria-label="Categories">${categories.map((c) => `<button role="tab" aria-selected="${cat === c}" data-category="${esc(c)}" class="${chip(c)}">${esc(c)}</button>`).join('')}</div><div class="mt-12 grid gap-5 md:grid-cols-3">${list.map((p, i) => `<div class="${i === 0 ? 'md:col-span-3' : ''}">${card(p, i === 0)}</div>`).join('')}</div></main>${blogFooter(page)}${sheet}</div>`;
}

// src/blog/Blog.tsx: a post. Its Markdown is rendered by marked 18.1.1, with the website's renderer.
const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, '_');
const figureNames = (page) => [...page.keys()].filter((k) => /^figure\.\w+\.html$/.test(k)).map((k) => k.split('.')[1]);
function renderPost(page) {
  const toc = [];
  const renderer = new marked.Renderer();
  renderer.heading = ({ tokens, depth }) => {
    const text = marked.Parser.parseInline(tokens);
    const id = slugify(text);
    if (depth === 2) toc.push({ id, text: text.replace(/<[^>]+>/g, '') });
    return `<h${depth} id="${id}">${text}</h${depth}>`;
  };
  renderer.link = ({ href: to, tokens }) => {
    const ext = /^https?:/.test(to);
    return `<a href="${to}"${ext ? ' target="_blank" rel="noreferrer"' : ''}>${marked.Parser.parseInline(tokens)}</a>`;
  };
  let html = marked.parse(page.text, { renderer, gfm: true, async: false });
  for (const name of figureNames(page)) html = html.replaceAll(`<!-- figure:${name} -->`, page.get(`figure.${name}.html`));
  html = html.replace(/<!-- demo:mnist -->/g, `<figure class="bl-demo"><iframe data-demo title="${esc(page.get('demo.title'))}" sandbox="allow-scripts" loading="lazy"></iframe><figcaption><span>${esc(page.get('demo.caption'))}</span><a href="${esc(page.get('demo.src'))}" target="_blank" rel="noreferrer">${esc(page.get('demo.open'))}</a></figcaption></figure>`);
  return { html, toc };
}
/** The post as Markdown, as src/blog/agent.ts writes it for "Copy page". */
function postMarkdown(page) {
  let body = page.text;
  for (const name of figureNames(page)) body = body.replaceAll(`<!-- figure:${name} -->`, values(page, `figure.${name}.md`).join('\n'));
  body = body.replace(/<!-- demo:mnist -->/g, page.get('demo.markdown') ?? '');
  return `---\ntitle: ${JSON.stringify(page.get('post.title'))}\ndate: ${page.get('post.iso')}\ncategory: ${page.get('post.category')}\nurl: ${page.get('post.href')}\n---\n\n# ${page.get('post.title')}\n\n> ${page.get('post.summary')}\n\n${body}`;
}
function post(page, fromHome) {
  const { bar, sheet } = header(page, false);
  const { html, toc } = renderPost(page);
  const btn = 'inline-flex items-center gap-2 rounded-full border border-[hsl(var(--fd-line))] px-4 py-1.5 text-sm text-[hsl(var(--fd-dim))] transition-colors hover:border-[hsl(var(--fd-fg))] hover:text-[hsl(var(--fd-fg))]';
  const back = fromHome ? { to: page.get('highlights.href'), label: page.get('highlights.label') } : { to: page.get('back.href'), label: page.get('back.label') };
  const aside = toc.length > 2 ? `<aside class="absolute left-full top-0 ml-16 hidden h-full w-56 2xl:block"><div class="sticky top-28"><p class="fd-mono mb-4 text-xs uppercase tracking-[0.2em] text-[hsl(var(--fd-dim))]">${esc(page.get('toc.label'))}</p><ul class="space-y-2.5 border-l border-[hsl(var(--fd-line))] text-sm">${toc.map((t) => `<li><a href="#${t.id}" data-toc="${t.id}" class="-ml-px block border-l pl-4 transition-colors border-transparent text-[hsl(var(--fd-dim))] hover:text-[hsl(var(--fd-fg))]">${esc(t.text)}</a></li>`).join('')}</ul></div></aside>` : '';
  const newer = page.has('newer.href') ? `<a ${href(page.get('newer.href'))} class="group rounded-2xl border border-[hsl(var(--fd-line))] p-6 hover:border-[hsl(var(--fd-fg))]"><span class="flex items-center gap-2 text-sm text-[hsl(var(--fd-dim))]">${I.ArrowLeft('h-4 w-4')}${esc(page.get('newer.label'))}</span><span class="fd-head mt-3 block text-lg font-medium leading-snug">${esc(page.get('newer.title'))}</span></a>` : '<span></span>';
  const older = page.has('older.href') ? `<a ${href(page.get('older.href'))} class="group rounded-2xl border border-[hsl(var(--fd-line))] p-6 text-right hover:border-[hsl(var(--fd-fg))]"><span class="flex items-center justify-end gap-2 text-sm text-[hsl(var(--fd-dim))]">${esc(page.get('older.label'))}${I.ArrowRight('h-4 w-4')}</span><span class="fd-head mt-3 block text-lg font-medium leading-snug">${esc(page.get('older.title'))}</span></a>` : '';
  return `<div class="${ROOT}">${bar}<main class="mx-auto max-w-7xl px-6 pb-32 pt-16">
<a ${href(back.to)} class="inline-flex items-center gap-2 text-[hsl(var(--fd-dim))] hover:text-[hsl(var(--fd-fg))]">${I.ArrowLeft('h-4 w-4')} ${esc(back.label)}</a>
<article class="mx-auto mt-12 max-w-[760px]"><p class="${FD_CATEGORY}">${esc(page.get('post.category'))}<span class="mx-3 text-[hsl(var(--fd-dim))]">·</span><span class="text-[hsl(var(--fd-dim))]">${esc(page.get('post.date'))}</span><span class="mx-3 text-[hsl(var(--fd-dim))]">·</span><span class="text-[hsl(var(--fd-dim))]">${esc(page.get('post.read'))}</span></p><h1 class="${FD_ARTICLE} mt-6 text-balance">${decoded(page.get('post.title'))}</h1><p class="${FD_BODY} mt-6">${esc(page.get('post.summary'))}</p><div class="mt-8 flex gap-2"><button data-copy-page data-icon-class="h-4 w-4" class="${btn}">${I.Copy('h-4 w-4')}${esc(page.get('copy.label'))}</button><a ${href(page.get('markdown.href'))} class="${btn}">${I.FileText('h-4 w-4')}${esc(page.get('markdown.label'))}</a></div></article>
<div class="mx-auto mt-12 max-w-5xl overflow-hidden rounded-2xl border border-[hsl(var(--fd-line))]"><img src="${image(`post-${page.get('post.image')}`)}" alt="" class="max-h-[560px] w-full object-cover"></div>
<div class="relative mx-auto mt-16 max-w-[760px]"><div class="bl-prose">${html}</div>${aside}</div>
${fromHome ? `<div class="mx-auto mt-24 max-w-[760px] text-center"><a ${href(page.get('highlights.href'))} class="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--fd-line))] px-7 py-3.5 font-medium transition-colors hover:border-[hsl(var(--fd-fg))]">${I.ArrowLeft('h-4 w-4')}${esc(page.get('highlights.label'))}</a></div>` : ''}
<nav class="mx-auto mt-24 grid max-w-[760px] gap-4 border-t border-[hsl(var(--fd-line))] pt-10 sm:grid-cols-2">${newer}${older}</nav>
</main>${blogFooter(page)}${sheet}</div>`;
}

// ---------- motion: src/motion, with the numbers the Motion holo answers (src/motion/motion.generated.ts) ----------

const CELLS = '⠀⠁⠂⠃⠄⠅⠆⠇⠈⠉⠊⠋⠌⠍⠎⠏⠐⠑⠒⠓⠔⠕⠖⠗⠘⠙⠚⠛⠜⠝⠞⠟⠠⠡⠢⠣⠤⠥⠦⠧⠨⠩⠪⠫⠬⠭⠮⠯⠰⠱⠲⠳⠴⠵⠶⠷⠸⠹⠺⠻⠼⠽⠾⠿⡀⡁⡂⡃⡄⡅⡆⡇⡈⡉⡊⡋⡌⡍⡎⡏⡐⡑⡒⡓⡔⡕⡖⡗⡘⡙⡚⡛⡜⡝⡞⡟⡠⡡⡢⡣⡤⡥⡦⡧⡨⡩⡪⡫⡬⡭⡮⡯⡰⡱⡲⡳⡴⡵⡶⡷⡸⡹⡺⡻⡼⡽⡾⡿⢀⢁⢂⢃⢄⢅⢆⢇⢈⢉⢊⢋⢌⢍⢎⢏⢐⢑⢒⢓⢔⢕⢖⢗⢘⢙⢚⢛⢜⢝⢞⢟⢠⢡⢢⢣⢤⢥⢦⢧⢨⢩⢪⢫⢬⢭⢮⢯⢰⢱⢲⢳⢴⢵⢶⢷⢸⢹⢺⢻⢼⢽⢾⢿⣀⣁⣂⣃⣄⣅⣆⣇⣈⣉⣊⣋⣌⣍⣎⣏⣐⣑⣒⣓⣔⣕⣖⣗⣘⣙⣚⣛⣜⣝⣞⣟⣠⣡⣢⣣⣤⣥⣦⣧⣨⣩⣪⣫⣬⣭⣮⣯⣰⣱⣲⣳⣴⣵⣶⣷⣸⣹⣺⣻⣼⣽⣾⣿';
const WIDTH = 13;
const SWEEP_LEAST_MS = 233;
const SWEEP_MOST_MS = 610;
const REST_MS = 2584;
const HOLD_MS = 987;
const CYCLE_MS = REST_MS + SWEEP_MOST_MS + HOLD_MS + SWEEP_MOST_MS;
const clamp = (n, most) => Math.max(0, Math.min(most, n));
const shown = (length, start, front) => clamp(front - start - WIDTH, length);
const coded = (length, start, front) => clamp(front - start, length);
const duration = (length) => Math.min(SWEEP_MOST_MS, SWEEP_LEAST_MS + length);
const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function cellOf(ch) {
  if (/\s/.test(ch)) return ch;
  const point = ch.codePointAt(0) ?? 0;
  const byte = point < 0x80 ? point : point < 0x800 ? 0xc0 | (point >> 6) : point < 0x10000 ? 0xe0 | (point >> 12) : 0xf0 | (point >> 18);
  return CELL_LIST[byte];
}
const CELL_LIST = [...CELLS];

/** src/motion/Braille.tsx `Drawn`: the text, with the stretch from `from` to `to` unseen under its braille cells. */
function drawn(host, text, from, to, rest) {
  const parts = [document.createTextNode(text.slice(0, from))];
  let stretch = null;
  if (from < to) { stretch = document.createElement('span'); stretch.className = 'fd-unseen'; stretch.textContent = text.slice(from, to); parts.push(stretch); }
  if (to < text.length) {
    if (rest === 'seen') parts.push(document.createTextNode(text.slice(to)));
    else { const unseen = document.createElement('span'); unseen.className = 'fd-unseen'; unseen.textContent = text.slice(to); parts.push(unseen); }
  }
  const layer = document.createElement('span');
  layer.setAttribute('aria-hidden', 'true');
  layer.className = 'fd-layer';
  parts.push(layer);
  host.replaceChildren(...parts);
  const letters = stretch?.firstChild;
  if (!letters) return;
  const origin = layer.getBoundingClientRect();
  const range = document.createRange();
  const cells = [];
  let at = 0;
  for (const ch of letters.textContent) {
    const next = at + ch.length;
    if (!/\s/.test(ch)) {
      range.setStart(letters, at);
      range.setEnd(letters, next);
      const box = range.getBoundingClientRect();
      if (box.width > 0 || box.height > 0) {
        const cell = document.createElement('span');
        cell.className = 'fd-dots';
        cell.textContent = cellOf(ch);
        cell.style.left = `${box.left + box.width / 2 - origin.left}px`;
        cell.style.top = `${box.top + box.height / 2 - origin.top}px`;
        cells.push(cell);
      }
    }
    at = next;
  }
  layer.replaceChildren(...cells);
}

/** `Decoded`: the text is held unseen, then swept from its bytes into letters, at once or when first seen. */
function decode(el) {
  const text = el.dataset.text;
  const inner = el;
  if (still() || text.length === 0) { drawn(inner, text, text.length, text.length, 'unseen'); return; }
  drawn(inner, text, 0, 0, 'unseen');
  const run = () => {
    const started = performance.now();
    const lasts = duration(text.length);
    const step = (now) => {
      if (!inner.isConnected) return;
      const progress = (now - started) / lasts;
      if (progress >= 1) { drawn(inner, text, text.length, text.length, 'unseen'); return; }
      const front = Math.floor(progress * (text.length + WIDTH));
      drawn(inner, text, shown(text.length, 0, front), coded(text.length, 0, front), 'unseen');
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (el.dataset.decode !== 'seen' || typeof IntersectionObserver !== 'function') { run(); return; }
  const io = new IntersectionObserver((seen) => { if (seen.some((e) => e.isIntersecting)) { io.disconnect(); run(); } }, { threshold: 0.2 });
  io.observe(inner);
}

/** `Cycled`: a word that rests as letters, is encoded left to right, holds as code, and is decoded again. */
function cycle(el) {
  const text = el.dataset.text;
  const n = text.length;
  el.className = 'fd-braille';
  let state = [n, n];
  const set = (a, b) => { if (state[0] === a && state[1] === b) return; state = [a, b]; drawn(el, text, a, b, 'seen'); };
  drawn(el, text, n, n, 'seen');
  if (still()) return;
  let raf = 0;
  let timeout = 0;
  let started = performance.now();
  const stop = () => { cancelAnimationFrame(raf); clearTimeout(timeout); };
  const step = () => {
    if (!el.isConnected) return stop();
    const t = (performance.now() - started) % CYCLE_MS;
    const encoding = t - REST_MS;
    const holding = encoding - SWEEP_MOST_MS;
    const decoding = holding - HOLD_MS;
    let rest = 0;
    if (encoding < 0) { set(n, n); rest = -encoding; }
    else if (holding < 0) set(0, coded(n, 0, Math.ceil((encoding / SWEEP_MOST_MS) * n)));
    else if (decoding < 0) { set(0, n); rest = -decoding; }
    else set(coded(n, 0, Math.ceil((decoding / SWEEP_MOST_MS) * n)), n);
    if (rest > 0) timeout = setTimeout(step, rest);
    else raf = requestAnimationFrame(step);
  };
  if (typeof IntersectionObserver !== 'function') { step(); return; }
  const io = new IntersectionObserver((seen) => {
    stop();
    if (!el.isConnected) return io.disconnect();
    if (seen.some((e) => e.isIntersecting)) { started = performance.now(); step(); } else set(n, n);
  });
  io.observe(el);
}

// ---------- behaviour ----------

const root = document.getElementById('root');
let current = null;

async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let done = false;
    try { done = document.execCommand('copy'); } catch { done = false; }
    area.remove();
    return done;
  }
}
// A copy control shows the check for a moment once it has copied, as the website's do.
function copied(button, accent) {
  const cls = button.dataset.iconClass;
  const svg = button.querySelector('svg');
  const check = document.createElement('template');
  check.innerHTML = I.Check(`${cls}${accent ? ' text-[hsl(var(--fd-accent))]' : ''}`);
  const before = svg.outerHTML;
  svg.replaceWith(check.content.firstChild);
  clearTimeout(button.copyTimer);
  button.copyTimer = setTimeout(() => { const now = button.querySelector('svg'); const back = document.createElement('template'); back.innerHTML = before; now.replaceWith(back.content.firstChild); }, 1500);
}

function wire(page, name) {
  for (const el of root.querySelectorAll('[data-decode]')) decode(el);
  for (const el of root.querySelectorAll('[data-cycle]')) cycle(el);
  const icon = image('uor-icon');
  for (const el of root.querySelectorAll('[data-icon]')) el.style.setProperty('--wm-icon', `url("${icon}")`);

  // The phone menu.
  const sheet = root.querySelector('[data-sheet]');
  const toggle = root.querySelector('[data-menu]');
  const setMenu = (open) => {
    if (!sheet || !toggle) return;
    sheet.classList.toggle('fd-sheet-open', open);
    sheet.setAttribute('aria-hidden', String(!open));
    for (const item of sheet.querySelectorAll('[data-delay]')) item.style.transitionDelay = open ? `${item.dataset.delay}ms` : '0ms';
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.innerHTML = open ? I.X('h-6 w-6') : I.Menu('h-6 w-6');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  setMenu(false);
  toggle?.addEventListener('click', () => setMenu(!sheet.classList.contains('fd-sheet-open')));
  sheet?.addEventListener('click', () => setMenu(false));
  menuClose = () => setMenu(false);

  for (const button of root.querySelectorAll('[data-copy]')) button.addEventListener('click', async () => { if (await copy(button.dataset.copy)) copied(button, true); });
  for (const button of root.querySelectorAll('[data-copy-page]')) button.addEventListener('click', async () => { if (await copy(name === 'framework' ? frameworkMarkdown(page) : postMarkdown(page))) copied(button, false); });

  if (name === 'home') {
    const ribbon = root.querySelector('[data-ribbon]');
    root.querySelector('[data-close-ribbon]')?.addEventListener('click', () => { ribbon.remove(); root.querySelector('[data-fold]').style.setProperty('--fd-ribbon-h', '0px'); });
    const top = root.querySelector('[data-top]');
    const line = root.querySelector('[data-line]');
    const scrolled = () => {
      const on = window.scrollY > 8;
      top.classList.toggle('bg-[hsl(var(--fd-bg)/0.8)]', on);
      top.classList.toggle('bg-transparent', !on);
      line.classList.toggle('opacity-100', on);
      line.classList.toggle('opacity-0', !on);
    };
    scrolled();
    onScroll = scrolled;
    const rail = root.querySelector('[data-rail]');
    for (const button of root.querySelectorAll('[data-slide]')) button.addEventListener('click', () => rail.scrollBy({ left: Number(button.dataset.slide) * rail.clientWidth * 0.9, behavior: 'smooth' }));
  } else onScroll = null;

  blogPage = name === 'blog' ? page : null;

  if (name === 'post') {
    const frame = root.querySelector('[data-demo]');
    if (frame) frame.srcdoc = demoPage;
    const links = [...root.querySelectorAll('[data-toc]')];
    if (links.length && typeof IntersectionObserver === 'function') {
      const mark = (id) => { for (const a of links) { const on = a.dataset.toc === id; a.classList.toggle('border-[hsl(var(--fd-fg))]', on); a.classList.toggle('text-[hsl(var(--fd-fg))]', on); a.classList.toggle('border-transparent', !on); a.classList.toggle('text-[hsl(var(--fd-dim))]', !on); } };
      const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && mark(e.target.id)), { rootMargin: '-80px 0px -70% 0px' });
      root.querySelectorAll('.bl-prose h2').forEach((h) => io.observe(h));
      observers.push(io);
    }
  }
}

let onScroll = null;
let blogPage = null;
// The reader's choice of category redraws the tabs and the list, as the website's state does; the title and the rest stay.
document.addEventListener('click', (event) => {
  const tab = event.target.closest('[data-category]');
  if (!tab || !blogPage) return;
  const next = document.createElement('template');
  next.innerHTML = blog(blogPage, tab.dataset.category);
  const lists = next.content.querySelectorAll('main > div');
  root.querySelectorAll('main > div').forEach((node, i) => node.replaceWith(lists[i]));
});
let menuClose = () => {};
let observers = [];
window.addEventListener('scroll', () => onScroll?.(), { passive: true });
window.addEventListener('keydown', (event) => { if (event.key === 'Escape') menuClose(); });

const PAGES = { home, about, framework, agents, blog, post };
function show(page, name, { category, fromHome, keep } = {}) {
  observers.forEach((io) => io.disconnect());
  observers = [];
  document.body.style.overflow = '';
  root.innerHTML = name === 'blog' ? blog(page, category) : name === 'post' ? post(page, fromHome) : PAGES[name](page);
  wire(page, name);
  if (!keep) window.scrollTo(0, 0);
}

// ---------- the site's addresses ----------

// A page that hosts this View keeps its own address in step with the page shown, and opens the site's other
// pages, which this app does not hold, in its place. Every message is only a path; a host that says nothing
// changes nothing.
const hosted = window.parent !== window;
const tell = (message) => { if (hosted) window.parent.postMessage(message, '*'); };
const ADDRESS = /^(\/[a-z0-9/._-]*)(\?[a-z0-9=&_-]*)?(#[a-z0-9_-]*)?$/i;

// The model's answer to a path never changes while this View runs (the app is one set of bytes, named by its label),
// so each is asked once and kept. A link is asked as the pointer reaches it, so the click finds its page ready.
const answers = new Map();
const ask = (path) => {
  if (!answers.has(path)) answers.set(path, invoke(path).catch((error) => { answers.delete(path); throw error; }));
  return answers.get(path);
};
document.addEventListener('pointerover', (event) => {
  const to = event.target.closest?.('a[href^="/"]')?.getAttribute('href');
  const m = ADDRESS.exec(to ?? '');
  if (m && m[1] !== current) ask(m[1]).catch(() => {});
}, { passive: true });

/** Open an address of the site: the model's page if it holds one, else the host's page for it. */
async function go(address, { told = true, newTab = false } = {}) {
  const m = ADDRESS.exec(address ?? '');
  if (!m) return;
  const [, path, query = '', hash = ''] = m;
  if (newTab) { tell({ siteGo: address, newTab: true }); return; }
  let answer;
  try { answer = await ask(path); } catch (error) { refused(error.message); return; }
  if (answer === REFUSAL) { tell({ siteGo: address }); return; }
  const page = read(answer);
  const name = page.get('page');
  if (!Object.hasOwn(PAGES, name)) { refused('The model answered a page this View cannot draw.'); return; }
  show(page, name, { fromHome: /(^|[?&])from=highlights(&|$)/.test(query.slice(1)) });
  current = path;
  tell({ siteTitle: page.get('title') ?? '' });
  if (told) tell({ sitePath: `${path}${query}${hash}` });
  if (hash.length > 1) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' }), 50);
}

function refused(message) {
  root.innerHTML = `<div class="${ROOT} grid place-items-center"><p class="fd-mono text-sm text-[hsl(var(--fd-dim))]">${esc(message)}</p></div>`;
}

document.addEventListener('click', (event) => {
  const a = event.target.closest('a[href]');
  if (!a || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const to = a.getAttribute('href');
  if (to.startsWith('#')) {
    // A section of this page, as the browser moves to it.
    if (to.length > 1) { event.preventDefault(); menuClose(); document.getElementById(to.slice(1))?.scrollIntoView(); }
    return;
  }
  if (!to.startsWith('/')) return;
  event.preventDefault();
  menuClose();
  const [path] = to.split(/[?#]/);
  // A section of the page shown, named by its full address.
  if (path === current && to.includes('#') && !to.includes('?')) { document.getElementById(to.split('#')[1])?.scrollIntoView(); return; }
  go(to, { newTab: a.target === '_blank' });
});

if (hosted) {
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || typeof event.data !== 'object' || event.data === null) return;
    const address = event.data.sitePath;
    if (typeof address === 'string' && address.length <= 128) go(address, { told: false });
  });
}

// The host names the first address with data-path on the document; without one it is the home page.
const first = document.documentElement.dataset.path ?? '';
await go(ADDRESS.test(first) && first.length <= 128 ? first : HOME, { told: false });
