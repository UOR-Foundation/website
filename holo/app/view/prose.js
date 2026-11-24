// Draws a post's text. The text is the model's, in the plain marks the posts are written with: headings, lists,
// quotes, tables, fenced code, and bold, italic, code and links within a line. Everything is placed as text
// nodes and elements made here; nothing in the text is ever read as markup.

const el = (tag, text) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; return node; };

/** A link is followed only when it is a page of this app or an https address; `follow` sets it on the element. */
function inline(parent, text, follow) {
  const pattern = /`([^`]+)`|\*\*([^*]+(?:\*(?!\*)[^*]+)*)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(^|[^\w*])\*([^*\s][^*]*)\*|(^|[^\w])_([^_\s][^_]*)_(?!\w)/g;
  let last = 0;
  for (let m = pattern.exec(text); m; m = pattern.exec(text)) {
    const lead = m[5] ?? m[7] ?? '';
    parent.append(text.slice(last, m.index) + lead);
    if (m[1] !== undefined) parent.append(el('code', m[1]));
    else if (m[2] !== undefined) { const strong = el('strong'); inline(strong, m[2], follow); parent.append(strong); }
    else if (m[3] !== undefined) { const a = el('a'); inline(a, m[3], follow); follow(a, m[4]); parent.append(a); }
    else { const em = el('em'); inline(em, m[6] ?? m[8], follow); parent.append(em); }
    last = m.index + m[0].length;
  }
  parent.append(text.slice(last));
}

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim());
const isRule = (line) => /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/.test(line);
const idOf = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().replace(/ /g, '_');

/** The elements of a post's text, in order. */
export function prose(text, follow) {
  const lines = text.replace(/\n+$/, '').split('\n');
  const out = [];
  let i = 0;
  const startsBlock = (line) => /^(#{1,6} |```|> |\||[-*] |\d+\. )/.test(line);
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') { i += 1; continue; }
    if (line.startsWith('```')) {
      const body = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) { body.push(lines[i]); i += 1; }
      i += 1;
      const pre = el('pre');
      pre.append(el('code', body.join('\n')));
      out.push(pre);
      continue;
    }
    const heading = /^(#{1,6}) (.*)$/.exec(line);
    if (heading) {
      const node = el(`h${Math.min(heading[1].length, 4)}`);
      inline(node, heading[2], follow);
      node.id = idOf(node.textContent);
      out.push(node);
      i += 1;
      continue;
    }
    if (line.startsWith('|') && i + 1 < lines.length && isRule(lines[i + 1])) {
      const table = el('table');
      const head = el('tr');
      for (const cell of cells(line)) { const th = el('th'); inline(th, cell, follow); head.append(th); }
      const thead = el('thead');
      thead.append(head);
      const tbody = el('tbody');
      i += 2;
      while (i < lines.length && lines[i].startsWith('|')) {
        const row = el('tr');
        for (const cell of cells(lines[i])) { const td = el('td'); inline(td, cell, follow); row.append(td); }
        tbody.append(row);
        i += 1;
      }
      table.append(thead, tbody);
      out.push(table);
      continue;
    }
    if (line.startsWith('> ')) {
      const quote = el('blockquote');
      const parts = [];
      while (i < lines.length && lines[i].startsWith('>')) { parts.push(lines[i].replace(/^> ?/, '')); i += 1; }
      const p = el('p');
      inline(p, parts.join(' '), follow);
      quote.append(p);
      out.push(quote);
      continue;
    }
    const bullet = /^[-*] (.*)$/.exec(line);
    const numbered = /^\d+\. (.*)$/.exec(line);
    if (bullet || numbered) {
      const list = el(bullet ? 'ul' : 'ol');
      const item = bullet ? /^[-*] (.*)$/ : /^\d+\. (.*)$/;
      while (i < lines.length) {
        const m = item.exec(lines[i]);
        if (!m) break;
        let textOf = m[1];
        i += 1;
        // A line set in under an item continues it.
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !item.test(lines[i].trim())) { textOf += ` ${lines[i].trim()}`; i += 1; }
        const li = el('li');
        inline(li, textOf, follow);
        list.append(li);
      }
      out.push(list);
      continue;
    }
    const parts = [];
    while (i < lines.length && lines[i].trim() !== '' && !startsBlock(lines[i])) { parts.push(lines[i].trim()); i += 1; }
    if (parts.length === 0) { parts.push(line); i += 1; }
    const p = el('p');
    inline(p, parts.join(' '), follow);
    out.push(p);
  }
  return out;
}
