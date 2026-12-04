// Layout and type checks for the guide, run in the page by check.mjs at each width. Returns a list
// of failures; an empty list means every check passed. Each check names the design rule it holds
// (G-numbers are the designing-ui rules; H-numbers are entries in the project's design-decisions.md).
// The helpers are top-level names in the page; page-check.js uses different ones.
/** @param {Element} el */
const visible = el => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
/** @param {Element} el */
const name = el => `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.className && typeof el.className === 'string' ? `.${el.className.trim().split(/\s+/).join('.')}` : ''}`;
/** @param {Element} root */
const textNodes = root => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  /** @type {Text[]} */
  const out = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) if (n instanceof Text && n.data.trim() && n.parentElement && visible(n.parentElement)) out.push(n);
  return out;
};

window.layoutCheck = function layoutCheck() {
  /** @type {string[]} */
  const fails = [];
  const W = innerWidth;
  const main = document.querySelector('main') ?? document.body;

  // 1. The page never scrolls sideways.
  if (document.documentElement.scrollWidth > W + 1) fails.push(`page is ${document.documentElement.scrollWidth}px wide at ${W}px`);

  // 2. On a laptop and wider, every section link fits without scrolling the nav.
  const nav = document.querySelector('.nav');
  if (nav && W >= 1024 && nav.scrollWidth > nav.clientWidth + 1) fails.push(`section nav overflows at ${W}px: ${nav.scrollWidth}px of links in ${nav.clientWidth}px`);

  // 3. G11: nothing a reader needs is set under 15px.
  const small = new Set();
  for (const t of textNodes(document.body)) {
    const el = t.parentElement;
    if (el && parseFloat(getComputedStyle(el).fontSize) < 15 && !el.closest('.sr-only')) small.add(`${name(el)} (${getComputedStyle(el).fontSize}): "${t.data.trim().slice(0, 40)}"`);
  }
  for (const s of small) fails.push(`G11 text under 15px: ${s}`);

  // 4. G13: a number and its unit are joined by a no-break space, so they never split across lines.
  const UNIT = /\d[\d,.]*[ ](W|kW|kWh|V|A|amps?|watts?|volts?|hours?|days?|weeks?|months?|years?|mi|miles|°F|lb|gallons?)\b/;
  for (const t of textNodes(main)) {
    const m = UNIT.exec(t.data);
    if (m) fails.push(`G13 "${m[0]}" in ${t.parentElement ? name(t.parentElement) : '?'} uses a plain space; use a no-break space`);
  }

  // 5. G2: a hyphenated word in a heading, label or name never breaks at its hyphen.
  for (const el of main.querySelectorAll('h1,h2,h3,h4,label,legend,summary,th,dt,button,.name')) {
    for (const t of textNodes(el)) {
      if (!/\w-\w/.test(t.data)) continue;
      const ws = t.parentElement ? getComputedStyle(t.parentElement).whiteSpace : 'normal';
      if (ws !== 'nowrap' && ws !== 'pre') fails.push(`G2 "${t.data.trim().slice(0, 40)}" in ${name(el)} can break at its hyphen; wrap the word in <span class="nw">`);
    }
  }

  // 6. G6: marks are drawn, not typed.
  const GLYPH = /[✓✔✗✘→←★☆•▸▶✕]/;
  for (const t of textNodes(main)) if (GLYPH.test(t.data)) fails.push(`G6 typed mark in ${t.parentElement ? name(t.parentElement) : '?'}: "${t.data.trim().slice(0, 40)}"`);

  // 7. G9: every hover rule sits inside @media (hover: hover), so taps don't leave a stuck hover.
  /** @param {CSSRuleList} rules @param {boolean} inHover */
  const sweep = (rules, inHover) => {
    for (const r of rules) {
      if (r instanceof CSSMediaRule) sweep(r.cssRules, inHover || /hover:\s*hover/.test(r.conditionText));
      else if (r instanceof CSSStyleRule && r.selectorText.includes(':hover') && !inHover) fails.push(`G9 hover rule outside @media (hover: hover): ${r.selectorText}`);
    }
  };
  for (const sheet of document.styleSheets) { try { sweep(sheet.cssRules, false); } catch { /* a cross-origin sheet; the page has none */ } }

  // 8. G12: running text never ends on a line holding one word.
  for (const p of main.querySelectorAll('p, li, .note')) {
    if (!visible(p) || p.closest('.nowrap-ok')) continue;
    const words = [];
    for (const t of textNodes(p)) {
      for (const m of t.data.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(t, m.index);
        range.setEnd(t, m.index + m[0].length);
        const rect = range.getClientRects()[0];
        if (rect) words.push(rect);
      }
    }
    const first = words[0];
    const last = words.at(-1);
    if (words.length < 3 || !first || !last) continue;
    const lastTop = last.top;
    const firstTop = first.top;
    if (Math.abs(lastTop - firstTop) < 2) continue;
    const onLast = words.filter(r => Math.abs(r.top - lastTop) < 4).length;
    if (onLast < 2) fails.push(`G12 orphan at ${W}px: ${name(p)} "${(p.textContent ?? '').trim().slice(-40)}"`);
  }

  // 9. H-102: the setup cards stack one per row at every width, so each reads top to bottom.
  const cards = [...document.querySelectorAll('#setupList .setup')].map(c => c.getBoundingClientRect());
  if (cards.length < 2) fails.push(`H-102 at ${W}px: ${cards.length} setup cards`);
  for (let i = 1; i < cards.length; i++) {
    const above = cards[i - 1];
    const card = cards[i];
    if (above && card && card.top < above.bottom) fails.push(`H-102 at ${W}px: setup card ${i + 1} sits beside card ${i}, not below it`);
  }

  // 10. H-101: one reading width. A box (anything with its own background) is never wider than it,
  //     and text in a box or in the reading column is never held narrower than its container, so
  //     text fills its container.
  const reading = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--reading'));
  const paper = getComputedStyle(document.body).backgroundColor;
  /** @param {Element} el */
  const isBox = el => { const bg = getComputedStyle(el).backgroundColor; return bg !== 'rgba(0, 0, 0, 0)' && bg !== paper; };
  for (const el of main.querySelectorAll('*')) {
    if (!visible(el) || !isBox(el)) continue;
    const w = el.getBoundingClientRect().width;
    if (w > reading + 1) fails.push(`H-101 at ${W}px: ${name(el)} is ${Math.round(w)}px wide, wider than the ${reading}px reading width`);
  }
  for (const el of main.querySelectorAll('p, ul, ol, dl, li, h3, h4, details, table')) {
    const parent = el.parentElement;
    if (!parent || !visible(el) || getComputedStyle(el).maxWidth === 'none') continue;
    let box = parent;
    while (box !== main && !isBox(box) && !box.classList.contains('reading') && box.parentElement) box = box.parentElement;
    if (box === main) continue;
    // Measured at the right edge, so a grid column beside the text doesn't count.
    const pr = parent.getBoundingClientRect();
    const contentRight = pr.left + parent.clientLeft + parent.clientWidth - parseFloat(getComputedStyle(parent).paddingRight);
    const short = contentRight - el.getBoundingClientRect().right - parseFloat(getComputedStyle(el).marginRight);
    if (short > 1) fails.push(`H-101 at ${W}px: ${name(el)} stops ${Math.round(short)}px short of its container ${name(box)}`);
  }

  // 11. H-106: the budget answers sit in even rows, one per row on a phone and three across wider,
  //     and no answer's words break across two lines.
  const budget = [...document.querySelectorAll('#budgetChoices .choice')];
  const across = W < 600 ? 1 : 3;
  if (budget.length !== 6) fails.push(`H-106 at ${W}px: ${budget.length} budget answers, expected 6`);
  /** @type {Map<number, number>} */
  const rows = new Map();
  for (const c of budget) { const top = Math.round(c.getBoundingClientRect().top); rows.set(top, (rows.get(top) ?? 0) + 1); }
  const counts = [...rows.values()];
  if (counts.some(n => n !== across)) fails.push(`H-106 at ${W}px: budget answers sit ${counts.join(' + ')} to a row, expected ${across} to a row`);
  for (const c of budget) {
    const label = c.querySelector('span');
    if (!label) continue;
    const range = document.createRange();
    range.selectNodeContents(label);
    const lines = new Set([...range.getClientRects()].map(r => Math.round(r.top))).size;
    if (lines > 1) fails.push(`H-106 at ${W}px: budget answer "${(label.textContent ?? '').trim()}" breaks over ${lines} lines`);
  }

  // 12. H-107: an appliance counted for part of the day says how long under its name ("15 minutes a day").
  //     Where the tiles sit several to a row, every tile is the same height, so the rows stay even. Where
  //     they sit one to a row, the time follows the name on the same line.
  const tiles = [...document.querySelectorAll('#applianceChoices .choice')];
  const uses = [...document.querySelectorAll('#applianceChoices .choice .use')];
  if (uses.length === 0) fails.push(`H-107 at ${W}px: no appliance shows how long a day it is counted`);
  for (const u of uses) {
    if (!(u.textContent ?? '').trim().endsWith(' a day')) fails.push(`H-107 at ${W}px: "${(u.textContent ?? '').trim()}" does not end "a day"`);
  }
  const tileTops = new Set(tiles.map(t => Math.round(t.getBoundingClientRect().top)));
  if (tileTops.size < tiles.length) {
    const heights = tiles.map(t => t.getBoundingClientRect().height);
    if (Math.max(...heights) - Math.min(...heights) > 1) {
      fails.push(`H-107 at ${W}px: appliance tiles range from ${Math.round(Math.min(...heights))} to ${Math.round(Math.max(...heights))}px tall`);
    }
  } else {
    for (const u of uses) {
      const text = u.parentElement;
      if (!text) continue;
      const range = document.createRange();
      range.selectNodeContents(text);
      // The time is set smaller than the name, so their boxes start at different heights on one line.
      // Count a new line only where a box starts below the bottom of the line before.
      let lines = 0, bottom = -Infinity;
      for (const r of [...range.getClientRects()].toSorted((x, y) => x.top - y.top)) {
        if (r.top >= bottom - 2) { lines++; bottom = r.bottom; } else bottom = Math.max(bottom, r.bottom);
      }
      if (lines > 1) fails.push(`H-107 at ${W}px: "${(text.textContent ?? '').trim()}" takes ${lines} lines, expected the time beside the name`);
    }
  }

  return fails;
};
