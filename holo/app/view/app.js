// The page's behaviour. The model decides every word, link and page; this file only places them.
import { invoke } from './prism.js';
import { prose } from './prose.js';

const HOME = '/';
const REFUSAL = 'not found';

/**
 * The model's answer for a page, as a map: one `key=value` per line, the key up to the first `=`.
 * After the first empty line, the rest is the page's text, kept whole as `page.text`.
 */
function read(answer) {
  const page = new Map();
  const end = answer.indexOf('\n\n');
  page.text = end < 0 ? '' : answer.slice(end + 2);
  for (const line of (end < 0 ? answer : answer.slice(0, end)).split('\n')) {
    const cut = line.indexOf('=');
    if (cut > 0) page.set(line.slice(0, cut), line.slice(cut + 1));
  }
  return page;
}

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
const at = (id) => document.getElementById(id);

// A value with `|` in it is several lines; each is text, never markup.
function lines(node, value) {
  node.replaceChildren();
  value.split('|').forEach((part, index) => {
    if (index > 0) node.append(document.createElement('br'));
    node.append(part);
  });
}

// An address the model gives is a page of this app when it is a path, and a web address when it is https.
// Anything else is not followed.
function link(node, href) {
  node.removeAttribute('href');
  node.removeAttribute('target');
  delete node.dataset.path;
  if (/^\/[a-z0-9/-]*$/.test(href ?? '')) { node.href = '#'; node.dataset.path = href; }
  else if (/^https:\/\//.test(href ?? '')) { node.href = href; node.target = '_blank'; node.rel = 'noreferrer'; }
}

/** The numbered entries under a prefix, `prefix.1.…`, `prefix.2.…`, for as long as `first` is given. */
function* entries(page, prefix, first) {
  for (let n = 1; page.has(`${prefix}.${n}.${first}`); n += 1) {
    yield (field) => page.get(`${prefix}.${n}.${field}`) ?? '';
  }
}
/** The numbered values under a prefix, `prefix.1`, `prefix.2`, for as long as they are given. */
function* values(page, prefix) {
  for (let n = 1; page.has(`${prefix}.${n}`); n += 1) yield page.get(`${prefix}.${n}`);
}

// An image is one of the View's own files, named by a key of letters, digits and dashes.
const picture = (kind, key) => `pic pic-${kind}-${String(key).toLowerCase().replace(/[^a-z0-9-]/g, '')}`;
const face = (kind, key, name) => {
  const node = el('span', picture(kind, key));
  node.setAttribute('role', 'img');
  node.setAttribute('aria-label', name);
  return node;
};
const card = (...children) => { const node = el('div', 'card'); node.append(...children); return node; };
const number = (n) => `0${n}`;

function drawHome(page) {
  for (const item of entries(page, 'stat', 'value')) {
    const cell = el('div', 'stat');
    cell.append(el('p', 'stat-value', item('value')), el('p', 'stat-label', item('label')));
    at('stats').append(cell);
  }
  for (const item of entries(page, 'org', 'name')) {
    const a = el('a', 'org');
    a.setAttribute('aria-label', item('name'));
    link(a, item('href'));
    a.append(face('org', item('image'), item('name')));
    at('orgs').append(a);
  }
  for (const item of entries(page, 'point', 'title')) {
    const column = el('div', 'point');
    const title = el('h3');
    lines(title, item('title'));
    const list = el('ul');
    for (let n = 1; item(`line.${n}`) !== ''; n += 1) list.append(el('li', '', item(`line.${n}`)));
    column.append(title, list);
    at('points').append(column);
  }
  for (const item of entries(page, 'post', 'title')) {
    const post = el('a', 'post');
    link(post, item('href'));
    const cover = el('div', 'post-cover');
    cover.append(el('div', picture('post', item('image'))), el('div', 'post-shade'));
    const text = el('div', 'post-text');
    text.append(el('p', 'category', item('category')), el('h3', '', item('title')), el('p', 'date', item('date')));
    post.append(cover, text);
    at('rail').append(post);
  }
  for (const item of entries(page, 'person', 'name')) {
    const person = el('div', 'person');
    const hex = el('span', 'hex');
    hex.append(face('person', item('name'), item('name')));
    person.append(hex, el('p', 'person-name', item('name')), el('p', 'person-role', item('role')));
    at('people').append(person);
  }
  if (page.has('more.count')) {
    const more = el('div', 'person');
    more.append(el('span', 'hex more', '+'), el('p', 'person-name', page.get('more.count')), el('p', 'person-role', page.get('more.label') ?? ''));
    at('people').append(more);
  }
}

function drawAbout(page) {
  let n = 0;
  for (const item of entries(page, 'focus', 'title')) {
    n += 1;
    at('focus').append(card(el('p', 'category', number(n)), el('h3', '', item('title')), el('p', 'card-body', item('body'))));
  }
  for (const item of entries(page, 'member', 'name')) {
    const member = el('a', 'card member');
    link(member, item('href'));
    const hex = el('span', 'hex');
    hex.append(face('board', item('photo'), item('name')));
    member.append(hex, el('h3', 'member-name', item('name')), el('p', 'category', item('role')), el('p', 'card-body small', item('bio')), el('span', 'member-link', page.get('member.link') ?? ''));
    at('members').append(member);
  }
  for (const item of entries(page, 'paper', 'title')) {
    const row = el('a', 'row');
    link(row, item('href'));
    row.append(el('span', 'row-title', item('title')), el('span', 'row-mark', '↗'));
    at('papers').append(row);
  }
}

function drawFramework(page) {
  for (const item of entries(page, 'ref', 'label')) {
    const a = el('a', 'button ghost', item('label'));
    link(a, item('href'));
    at('refs').append(a);
  }
  for (const item of entries(page, 'toc', 'label')) {
    const a = el('a', '', item('label'));
    a.href = `#${item('target').replace(/[^a-z]/g, '')}`;
    at('toc').append(a);
  }
  for (const text of values(page, 'problem.body')) at('problem-body').append(el('p', 'body', text));
  for (const text of values(page, 'chip')) at('chips').append(el('span', 'chip', text));
  for (const text of values(page, 'outcome')) at('outcomes').append(el('span', 'outcome', text));
  for (const text of values(page, 'system')) at('systems').append(el('span', 'system', text));
  let first = true;
  for (const text of values(page, 'pipe')) {
    if (!first) at('pipe').append(el('span', 'arrow', '→'));
    at('pipe').append(el('span', 'chip', text));
    first = false;
  }
  let n = 0;
  for (const item of entries(page, 'step', 'title')) {
    n += 1;
    at('steps').append(card(el('p', 'category', number(n)), el('h3', '', item('title')), el('p', 'card-body bright', item('plain')), el('p', 'card-body small ruled', item('tech'))));
  }
  at('pillars').textContent = [...values(page, 'pillar')].join('  ·  ');
  at('code').textContent = [...values(page, 'code')].join('\n');
  for (const item of entries(page, 'output', 'title')) at('outputs').append(card(el('h3', 'big', item('title')), el('p', 'card-body small', item('body'))));
  for (const item of entries(page, 'who', 'title')) at('who-items').append(card(el('h3', '', item('title')), el('p', 'card-body', item('body'))));
  for (const item of entries(page, 'gloss', 'term')) {
    const row = el('div', 'row term');
    row.append(el('dt', 'row-title', item('term')), el('dd', '', item('body')));
    at('gloss').append(row);
  }
}

function entryCard(item, big) {
  const a = el('a', big ? 'entry big' : 'entry');
  link(a, item('href'));
  const cover = el('div', 'entry-cover');
  cover.append(el('div', picture('post', item('image'))));
  const text = el('div', 'entry-text');
  text.append(el('p', 'category', item('category')), el('h3', '', item('title')));
  if (big) text.append(el('p', 'entry-summary', item('summary')));
  text.append(el('p', 'date', item('date')));
  a.append(cover, text);
  return a;
}

// The blog index. Which category is shown is the reader's choice, kept here; the posts and their order are the model's.
function drawBlog(page, chosen = page.get('blog.all') ?? '') {
  const all = page.get('blog.all') ?? '';
  const items = [...entries(page, 'entry', 'title')];
  const categories = [all, ...new Set(items.map((item) => item('category')))];
  at('filters').replaceChildren();
  at('entries').replaceChildren();
  for (const name of categories) {
    const tab = el('button', name === chosen ? 'filter on' : 'filter', name);
    tab.type = 'button';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', String(name === chosen));
    tab.addEventListener('click', () => drawBlog(page, name));
    at('filters').append(tab);
  }
  items.filter((item) => chosen === all || item('category') === chosen).forEach((item, index) => at('entries').append(entryCard(item, index === 0)));
}

function drawPost(page) {
  at('post-cover').className = picture('post', page.get('post.image') ?? '');
  at('prose').append(...prose(page.text, link));
  at('newer').hidden = !page.has('newer.href');
  at('older').hidden = !page.has('older.href');
}

function drawAgents(page) {
  let first = true;
  for (const item of entries(page, 'action', 'label')) {
    const a = el('a', first ? 'button primary' : 'button ghost', item('label'));
    link(a, item('href'));
    at('actions').append(a);
    first = false;
  }
  let n = 0;
  for (const item of entries(page, 'move', 'title')) {
    n += 1;
    at('moves').append(card(el('p', 'step-number', number(n)), el('h3', 'big', item('title')), el('p', 'card-body', item('body'))));
  }
  for (const item of entries(page, 'place', 'name')) {
    const name = el('a', 'place-name', item('name'));
    link(name, item('href'));
    const place = card(name, el('p', 'card-body', item('where')));
    if (item('profile') !== '') {
      const profile = el('a', 'place-profile', page.get('place.profile') ?? '');
      link(profile, item('profile'));
      place.append(profile);
    }
    at('places').append(place);
  }
}

const DRAW = { home: drawHome, about: drawAbout, framework: drawFramework, blog: drawBlog, post: drawPost, agents: drawAgents };
let current = null;

function draw(page) {
  const name = page.get('page');
  if (!Object.hasOwn(DRAW, name)) throw new Error('The model answered a page this View cannot draw.');
  for (const node of document.querySelectorAll('[data-list]')) node.replaceChildren();
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = page.get(node.dataset.text) ?? '';
  for (const node of document.querySelectorAll('[data-lines]')) lines(node, page.get(node.dataset.lines) ?? '');
  for (const node of document.querySelectorAll('[data-href]')) link(node, page.get(node.dataset.href));
  document.title = page.get('brand') ?? document.title;

  // The header's sections are the home page's; from another page they lead there first.
  for (const item of entries(page, 'nav', 'label')) {
    const a = el('a', '', item('label'));
    a.href = '#';
    a.dataset.section = item('target').replace(/[^a-z]/g, '');
    at('nav').append(a);
  }
  for (const item of entries(page, 'footer', 'label')) {
    const a = el('a', '', item('label'));
    link(a, item('href'));
    at('foot-links').append(a);
  }
  DRAW[name](page);
  for (const main of document.querySelectorAll('main[data-page]')) main.hidden = main.dataset.page !== name;
  at('ribbon').hidden = name !== 'home' || at('ribbon').dataset.closed === 'yes';
  current = name;
}

const refused = (message) => {
  at('site').hidden = true;
  at('refused').textContent = message;
  at('refused').hidden = false;
};

/** Ask the model for the page at a path and draw it. The model's refusal is shown as it is given. */
async function open(path, section, told = true) {
  let answer;
  try { answer = await invoke(path); } catch (error) { refused(error.message); return; }
  if (answer === REFUSAL) { refused(`The model holds no page at ${path}.`); return; }
  try { draw(read(answer)); } catch (error) { refused(error.message); return; }
  at('refused').hidden = true;
  at('site').hidden = false;
  if (section) at(section)?.scrollIntoView();
  else window.scrollTo(0, 0);
  if (told) tell(path);
}

// A page that hosts this View may keep its own address in step with the page shown: the View says which path it
// opened, and opens the path the host names. Both are only a path; a host that says nothing changes nothing.
const PATH = /^\/[a-z0-9/-]*$/;
const hosted = window.parent !== window;
function tell(path) {
  if (hosted) window.parent.postMessage({ sitePath: path }, '*');
}
if (hosted) {
  window.addEventListener('message', (event) => {
    if (event.source !== window.parent || typeof event.data !== 'object' || event.data === null) return;
    const path = event.data.sitePath;
    if (typeof path === 'string' && path.length <= 64 && PATH.test(path)) open(path, null, false);
  });
}

function behave() {
  at('ribbon-close').addEventListener('click', () => { at('ribbon').dataset.closed = 'yes'; at('ribbon').hidden = true; });

  const top = at('top');
  const scrolled = () => top.classList.toggle('scrolled', window.scrollY > 8);
  scrolled();
  window.addEventListener('scroll', scrolled, { passive: true });

  const rail = at('rail');
  const slide = (direction) => rail.scrollBy({ left: direction * rail.clientWidth * 0.9, behavior: 'smooth' });
  at('posts-back').addEventListener('click', () => slide(-1));
  at('posts-next').addEventListener('click', () => slide(1));

  // A link to a page of this app asks the model for it; a link to a section moves the page; neither leaves it.
  document.addEventListener('click', (event) => {
    const a = event.target.closest('a');
    if (!a) return;
    if (a.dataset.path) { event.preventDefault(); open(a.dataset.path); return; }
    if (a.dataset.section) {
      event.preventDefault();
      if (current === 'home') at(a.dataset.section)?.scrollIntoView({ behavior: 'smooth' });
      else open(HOME, a.dataset.section);
      return;
    }
    const href = a.getAttribute('href') ?? '';
    if (href.startsWith('#')) {
      event.preventDefault();
      if (href.length > 1) at(decodeURIComponent(href.slice(1)))?.scrollIntoView({ behavior: 'smooth' });
    }
  });

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
      const source = button.querySelector('.command-text');
      let copied = false;
      try { await navigator.clipboard.writeText(source.textContent); copied = true; } catch {
        const range = document.createRange();
        range.selectNodeContents(source);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        try { copied = document.execCommand('copy'); } catch { copied = false; }
      }
      if (!copied) return;
      button.classList.add('copied');
      setTimeout(() => button.classList.remove('copied'), 1500);
    });
  }
}

behave();
// The host may name the first page with data-path on the document; without one it is the home page.
const first = document.documentElement.dataset.path ?? '';
await open(first.length <= 64 && PATH.test(first) ? first : HOME, null, false);
