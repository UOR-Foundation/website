// The page's behaviour. The model decides every word and link; this file only places them.
import { invoke } from './prism.js';

const HOME = '/';
const REFUSAL = 'not found';

/** The model's answer for a page, as a map: one `key=value` per line, the key up to the first `=`. */
function read(answer) {
  const page = new Map();
  for (const line of answer.split('\n')) {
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

// A value with `|` in it is several lines; each is text, never markup.
function lines(node, value) {
  node.replaceChildren();
  value.split('|').forEach((part, index) => {
    if (index > 0) node.append(document.createElement('br'));
    node.append(part);
  });
}

// An address the model gives is followed only when it is a web address.
const link = (node, href) => {
  if (/^https:\/\//.test(href ?? '')) { node.href = href; node.target = '_blank'; node.rel = 'noreferrer'; }
};

/** The numbered entries under a prefix, `prefix.1.…`, `prefix.2.…`, for as long as `first` is given. */
function* entries(page, prefix, first) {
  for (let n = 1; page.has(`${prefix}.${n}.${first}`); n += 1) {
    yield (field) => page.get(`${prefix}.${n}.${field}`) ?? '';
  }
}

// An image is one of the View's own files, named by a key of letters, digits and dashes.
const picture = (kind, key) => `pic pic-${kind}-${String(key).toLowerCase().replace(/[^a-z0-9-]/g, '')}`;

function draw(page) {
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = page.get(node.dataset.text) ?? '';
  for (const node of document.querySelectorAll('[data-lines]')) lines(node, page.get(node.dataset.lines) ?? '');
  for (const node of document.querySelectorAll('[data-href]')) link(node, page.get(node.dataset.href));
  document.title = page.get('brand') ?? document.title;

  const nav = document.getElementById('nav');
  for (const item of entries(page, 'nav', 'label')) {
    const a = el('a', '', item('label'));
    a.href = `#${item('target').replace(/[^a-z]/g, '')}`;
    nav.append(a);
  }

  const stats = document.getElementById('stats');
  for (const item of entries(page, 'stat', 'value')) {
    const cell = el('div', 'stat');
    cell.append(el('p', 'stat-value', item('value')), el('p', 'stat-label', item('label')));
    stats.append(cell);
  }

  const orgs = document.getElementById('orgs');
  for (const item of entries(page, 'org', 'name')) {
    const a = el('a', 'org');
    a.setAttribute('aria-label', item('name'));
    link(a, item('href'));
    const logo = el('span', picture('org', item('image')));
    logo.setAttribute('role', 'img');
    logo.setAttribute('aria-label', item('name'));
    a.append(logo);
    orgs.append(a);
  }

  const points = document.getElementById('points');
  for (const item of entries(page, 'point', 'title')) {
    const column = el('div', 'point');
    const title = el('h3');
    lines(title, item('title'));
    const list = el('ul');
    for (let n = 1; item(`line.${n}`) !== ''; n += 1) list.append(el('li', '', item(`line.${n}`)));
    column.append(title, list);
    points.append(column);
  }

  const rail = document.getElementById('rail');
  for (const item of entries(page, 'post', 'title')) {
    const card = el('a', 'post');
    link(card, item('href'));
    const cover = el('div', 'post-cover');
    cover.append(el('div', picture('post', item('image'))), el('div', 'post-shade'));
    const text = el('div', 'post-text');
    text.append(el('p', 'category', item('category')), el('h3', '', item('title')), el('p', 'date', item('date')));
    card.append(cover, text);
    rail.append(card);
  }

  const people = document.getElementById('people');
  for (const item of entries(page, 'person', 'name')) {
    const person = el('div', 'person');
    const hex = el('span', 'hex');
    const face = el('span', picture('person', item('name')));
    face.setAttribute('role', 'img');
    face.setAttribute('aria-label', item('name'));
    hex.append(face);
    person.append(hex, el('p', 'person-name', item('name')), el('p', 'person-role', item('role')));
    people.append(person);
  }
  if (page.has('more.count')) {
    const more = el('div', 'person');
    const hex = el('span', 'hex more', '+');
    more.append(hex, el('p', 'person-name', page.get('more.count')), el('p', 'person-role', page.get('more.label') ?? ''));
    people.append(more);
  }

  const foot = document.getElementById('foot-links');
  for (const item of entries(page, 'footer', 'label')) {
    const a = el('a', '', item('label'));
    link(a, item('href'));
    foot.append(a);
  }
}

function behave() {
  const ribbon = document.getElementById('ribbon');
  document.getElementById('ribbon-close').addEventListener('click', () => { ribbon.hidden = true; });

  const top = document.getElementById('top');
  const scrolled = () => top.classList.toggle('scrolled', window.scrollY > 8);
  scrolled();
  window.addEventListener('scroll', scrolled, { passive: true });

  const rail = document.getElementById('rail');
  const slide = (direction) => rail.scrollBy({ left: direction * rail.clientWidth * 0.9, behavior: 'smooth' });
  document.getElementById('posts-back').addEventListener('click', () => slide(-1));
  document.getElementById('posts-next').addEventListener('click', () => slide(1));

  // A link inside the page moves the page; it never leaves it.
  document.addEventListener('click', (event) => {
    const a = event.target.closest('a[href^="#"]');
    if (!a) return;
    event.preventDefault();
    document.getElementById(a.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth' });
  });

  for (const button of document.querySelectorAll('[data-copy]')) {
    button.addEventListener('click', async () => {
      const text = button.querySelector('.command-text').textContent;
      let copied = false;
      try { await navigator.clipboard.writeText(text); copied = true; } catch {
        const range = document.createRange();
        range.selectNodeContents(button.querySelector('.command-text'));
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

const refused = (message) => {
  const note = document.getElementById('refused');
  note.textContent = message;
  note.hidden = false;
};

try {
  const answer = await invoke(HOME);
  if (answer === REFUSAL) refused('The model holds no page at this path.');
  else {
    draw(read(answer));
    document.getElementById('site').hidden = false;
    behave();
  }
} catch (error) {
  refused(error.message);
}
