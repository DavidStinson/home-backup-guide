// Behavior checks for the configurator and the run-time chart, run in the page by check.mjs after
// layout-check.js. Each check sets answers the way a reader would (clicking the real inputs), reads
// what the page shows, and puts the form back as it found it. Returns a list of failures.
const settle = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

window.pageCheck = async function pageCheck() {
  /** @type {string[]} */
  const fails = [];
  const W = innerWidth;
  const form = document.querySelector('#fitForm');
  const fit = document.querySelector('#fit');
  const status = document.querySelector('#fitResult');
  const chart = document.querySelector('#runtime');
  if (!(form instanceof HTMLFormElement) || !fit || !status || !chart) {
    return [`missing a configurator part: form ${Boolean(form)}, #fit ${Boolean(fit)}, #fitResult ${Boolean(status)}, #runtime ${Boolean(chart)}`];
  }
  /** @param {string} name @param {string} value */
  const input = (name, value) => form.querySelector(`input[name="${name}"][value="${value}"]`);
  /** @param {string} name @param {string} value */
  const pick = async (name, value) => {
    const el = input(name, value);
    if (!(el instanceof HTMLInputElement)) { fails.push(`no ${name}=${value} choice in the form`); return; }
    if (!el.checked) el.click();
    await settle();
  };
  const reset = async () => {
    for (const el of form.querySelectorAll('input:checked')) if (el instanceof HTMLInputElement) el.click();
    // A radio can't be unchecked by clicking, so clear the rest and tell the page.
    for (const el of form.querySelectorAll('input:checked')) if (el instanceof HTMLInputElement) el.checked = false;
    form.dispatchEvent(new Event('change', { bubbles: true }));
    await settle();
  };
  const primary = () => fit.querySelector('[data-primary]')?.getAttribute('data-primary') ?? null;

  // 1. At load nothing is picked: no outage length is chosen for her, the result asks for one,
  //    and the announcer is present and empty, so its first message is read out.
  if (form.querySelector('input[name="outage"]:checked')) fails.push('an outage length is picked at load; she must choose one');
  if (form.querySelector('input:checked')) fails.push('an answer is picked at load');
  if ((status.textContent ?? '').trim()) fails.push(`#fitResult has text at load: "${status.textContent}"`);
  if (status.getAttribute('role') !== 'status') fails.push('#fitResult is not role="status"');
  if (!fit.querySelector('[data-prompt]')) fails.push('the result shows no prompt before any answer (G16)');

  // 2. G16: the run-time chart shows a prompt, not empty bars, until there's something to draw.
  if (!chart.querySelector('[data-prompt]')) fails.push('the run-time chart shows no prompt before any appliance is picked (G16)');
  if (chart.querySelector('[data-bar]')) fails.push('the run-time chart draws bars before any appliance is picked (G16)');

  // 3. Appliances without an outage length still ask for the outage, by name.
  await pick('appliance', 'fridge');
  if (primary()) fails.push('a setup is suggested before an outage length is picked');
  if (!/how long/i.test(fit.querySelector('[data-prompt]')?.textContent ?? '')) fails.push('with no outage length, the prompt does not ask how long');

  // 4. G5: on a laptop and wider, the result sits beside the questions, so a result appearing
  //    never moves the section below the configurator.
  const next = document.querySelector('#fit-section + section');
  const before = next?.getBoundingClientRect().top ?? 0;

  // 5. A fridge through a day's outage gets a suggestion, and the announcer says it.
  await pick('outage', 'one-day');
  if (!primary()) fails.push('fridge + about a day: no setup suggested');
  if (!(status.textContent ?? '').trim()) fails.push('fridge + about a day: #fitResult announced nothing');
  if (W >= 1100 && next && Math.abs(next.getBoundingClientRect().top - before) > 1) fails.push(`G5 at ${W}px: the section after the configurator moved ${Math.round(next.getBoundingClientRect().top - before)}px when the result appeared`);
  if (!chart.querySelector('[data-bar]')) fails.push('fridge + about a day: the run-time chart drew no bars');

  // 6. Every link in the result goes to a section that exists.
  for (const a of fit.querySelectorAll('a[href^="#"]')) {
    const id = a.getAttribute('href')?.slice(1) ?? '';
    if (!document.getElementById(id)) fails.push(`the result links to #${id}, which is not on the page`);
  }

  // 7. Changing an answer that keeps the same suggestion doesn't announce again.
  for (const [name, value] of /** @type {const} */ ([['gas', 'yes'], ['gas', 'unsure'], ['budget', 'skip']])) {
    const said = status.textContent;
    const was = primary();
    await pick(name, value);
    if (primary() === was && status.textContent !== said) fails.push(`${name}=${value} kept the same suggestion but announced again`);
  }

  // 8. Central air needs 240 V and a big start: nothing portable is suggested for it.
  await pick('appliance', 'central-ac');
  const p = primary();
  if (p === 'portable' || p === 'rav4-outlet') fails.push(`central air conditioning: suggested ${p}, which can't run it`);

  // 9. H-103: each section's sources are folded behind a button that says how many there are. Closed,
  //    its links are hidden from the keyboard too; open, they show one per line.
  const sections = [...document.querySelectorAll('main section')].filter(sec => sec.querySelector('[data-cite]'));
  for (const sec of sections) {
    const button = sec.querySelector('.cite-toggle');
    const panelId = button?.getAttribute('aria-controls') ?? '';
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!(button instanceof HTMLButtonElement) || !panel) { fails.push(`#${sec.id}: no sources button with a panel`); continue; }
    const links = [...panel.querySelectorAll('li > a')];
    if (button.textContent !== `Sources for this section (${links.length})`) fails.push(`#${sec.id}: the sources button says "${button.textContent}" for ${links.length} sources`);
    if (button.getAttribute('aria-expanded') !== 'false') fails.push(`#${sec.id}: the sources start open`);
    if (getComputedStyle(panel).visibility !== 'hidden') fails.push(`#${sec.id}: closed sources can still be reached`);
    button.click();
    await settle();
    if (button.getAttribute('aria-expanded') !== 'true') fails.push(`#${sec.id}: the sources button doesn't open`);
    if (getComputedStyle(panel).visibility !== 'visible' || links.some(a => a.getBoundingClientRect().height === 0)) fails.push(`#${sec.id}: opened sources aren't all showing`);
    button.click();
    await settle();
    if (button.getAttribute('aria-expanded') !== 'false' || getComputedStyle(panel).visibility !== 'hidden') fails.push(`#${sec.id}: the sources button doesn't close`);
  }
  if (sections.length === 0) fails.push('no section cites a source');

  // 10. H-007: every setup card shows its drawing, with a dark version for dark mode. The alt text
  // says what the drawing shows, not the summary again (G15). The picture loads once it's scrolled to.
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const cards = [...document.querySelectorAll('#setupList .setup')];
  if (cards.length === 0) fails.push('no setup cards');
  for (const card of cards) {
    const img = card.querySelector('picture img');
    const source = card.querySelector('picture source[media="(prefers-color-scheme: dark)"]');
    if (!(img instanceof HTMLImageElement) || !source) { fails.push(`#${card.id}: no drawing with a dark version`); continue; }
    const alt = (img.getAttribute('alt') ?? '').trim();
    if (!alt) fails.push(`#${card.id}: the drawing has no alt text`);
    if (alt === (card.querySelector('.summary')?.textContent ?? '').trim()) fails.push(`#${card.id}: the drawing's alt text repeats the summary (G15)`);
    if (!img.getAttribute('width') || !img.getAttribute('height')) fails.push(`#${card.id}: the drawing has no width and height, so the page jumps as it loads`);
    img.scrollIntoView({ block: 'center', behavior: 'instant' });
    await img.decode().catch(() => fails.push(`#${card.id}: the drawing didn't load (${img.currentSrc || img.src})`));
    const ratio = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
    if (img.naturalHeight > 0 && Math.abs(img.naturalWidth / img.naturalHeight - ratio) > 0.01) fails.push(`#${card.id}: the drawing is ${img.naturalWidth} x ${img.naturalHeight} but its width and height attributes give a different shape`);
    const want = dark ? '-dark.webp' : '-light.webp';
    if (!img.currentSrc.endsWith(want)) fails.push(`#${card.id}: in ${dark ? 'dark' : 'light'} mode the drawing is ${img.currentSrc.split('/').pop()}`);
  }
  scrollTo({ top: 0, behavior: 'instant' });

  // 11. H-114: a card that names a setup shows two power lines, running and startup load, each with a bar
  //     filled to her share of that limit. A bar is amber, full, and says "more than its" only when her
  //     picks are over. "Also worth a look" and the prompt show none.
  /** @param {Element} card @param {string} label */
  const powerRows = (card, label) => {
    const rows = [...card.querySelectorAll('.pw-row')];
    const labels = rows.map(r => r.querySelector('.pw-num b')?.textContent ?? '');
    if (labels.join('|') !== 'Running:|Startup load:') fails.push(`${label}: the power lines are [${labels.join(', ')}], not Running: and Startup load:`);
    for (const row of rows) {
      const bar = row.querySelector('.pw-bar');
      const fill = bar?.querySelector('i');
      const text = row.querySelector('.pw-num')?.textContent ?? '';
      if (!bar || !fill) { fails.push(`${label}: "${text}" has no bar`); continue; }
      if (bar.getAttribute('aria-hidden') !== 'true') fails.push(`${label}: the bar for "${text}" is not hidden from screen readers`);
      const share = Number(bar.getAttribute('data-share'));
      const drawn = fill.getBoundingClientRect().width / bar.getBoundingClientRect().width;
      if (!(Math.abs(drawn - share) <= 0.01)) fails.push(`${label}: the bar for "${text}" is drawn at ${drawn.toFixed(3)} of its track, not ${String(share)}`);
      if (bar.classList.contains('over') !== /more than its/.test(text)) fails.push(`${label}: the bar for "${text}" is ${bar.classList.contains('over') ? '' : 'not '}amber`);
    }
    return rows;
  };
  await reset();
  await pick('appliance', 'fridge');
  if (fit.querySelector('.pw')) fails.push('power lines show before every question is answered');
  for (const [name, value] of /** @type {const} */ ([['appliance', 'internet'], ['appliance', 'phones'], ['appliance', 'microwave'], ['outage', 'one-day'], ['switchover', 'manual-ok'], ['gas', 'unsure'], ['rav4', 'maybe'], ['budget', 'skip']])) await pick(name, value);
  const suggested = fit.querySelector('[data-primary]');
  if (!suggested) fails.push('fridge, internet, phones, microwave: no setup suggested');
  else {
    const rows = powerRows(suggested, 'suggested card');
    if (rows.length !== 2) fails.push(`suggested card: ${String(rows.length)} power lines, not 2 (none under "Also worth a look")`);
    if (suggested.querySelector('.pw-bar.over')) fails.push('suggested card: a bar is amber though the suggestion fits');
  }
  await reset();
  for (const [name, value] of /** @type {const} */ ([['appliance', 'kettle'], ['appliance', 'microwave'], ['appliance', 'induction-burner'], ['outage', 'one-day'], ['switchover', 'manual-ok'], ['gas', 'no'], ['rav4', 'no'], ['budget', 'under-5000']])) await pick(name, value);
  const closest = fit.querySelector('[data-closest]');
  if (!closest) fails.push('kettle, microwave, burner, under $5,000: the page did not say nothing fits');
  else {
    powerRows(closest, 'nothing-fits card');
    const over = closest.querySelector('.pw-bar.over i');
    if (!over) fails.push('nothing-fits card: no amber bar, though her picks are over the closest setup\'s running limit');
    else if (Math.abs(over.getBoundingClientRect().width - (over.parentElement?.getBoundingClientRect().width ?? 0)) > 1) fails.push('nothing-fits card: the amber bar is not full');
  }

  // 12. H-121: the RAV4's chart bar runs to its full-tank time, with the tank's part hatched, and its line
  //     and its card both say what a full tank of gas adds.
  await reset();
  for (const [name, value] of /** @type {const} */ ([['appliance', 'fridge'], ['appliance', 'internet'], ['appliance', 'phones'], ['outage', 'week']])) await pick(name, value);
  const rav4Row = [...chart.querySelectorAll('.rt-row')].find(r => r.querySelector('.rt-name')?.textContent === 'RAV4 Plug-in outlet');
  if (!rav4Row) fails.push('essentials: the chart has no RAV4 row');
  else {
    const bar = rav4Row.querySelector('[data-bar]');
    const tank = bar?.querySelector('.rt-tank');
    const charge = bar?.querySelector('.rt-low');
    if (!bar || !tank || !charge) fails.push('essentials: the RAV4 bar has no hatched part for the tank');
    else {
      const b = bar.getBoundingClientRect(), t = tank.getBoundingClientRect(), c = charge.getBoundingClientRect();
      if (Math.abs(t.right - b.right) > 1 || Math.abs(t.left - c.right) > 1) fails.push('essentials: the RAV4 bar\'s hatched part does not run from the end of the charge to the end of the bar');
      if (getComputedStyle(tank).backgroundImage === 'none') fails.push('essentials: the RAV4 bar\'s tank part is not hatched');
    }
    if (!/with a full tank of gas/.test(rav4Row.querySelector('.rt-text')?.textContent ?? '')) fails.push('essentials: the RAV4 line does not say what a full tank of gas adds');
  }
  if (!/hatched/.test(chart.querySelector('.rt-note')?.textContent ?? '')) fails.push('the chart note does not explain the hatched part');
  if (!/full tank of gas/.test(document.querySelector('#setup-rav4-outlet .facts')?.textContent ?? '')) fails.push('#setup-rav4-outlet: the card does not count the full tank of gas');

  // 13. H-122: the page has a light and a dark scheme, and the colors swap between them, so no text names a
  //     mark on the page by how light or dark it looks. (Checked with the chart drawn, note and all.)
  const shade = /\b(?:darker|lighter|dark|light|black|white|pale|paler)\s+(?:parts?|lines?|bars?|areas?|stripes?)\b/gi;
  for (const m of document.body.innerText.matchAll(shade)) fails.push(`the page says "${m[0]}", which is true in only one of the light and dark schemes`);

  // 14. H-124: the ways to connect are alternatives, not steps: no numbered list, no marker before each
  //     one, and no "step" in the section.
  const connect = document.querySelector('#connect');
  if (!connect) fails.push('no #connect section');
  else {
    if (connect.querySelector('ol')) fails.push('#connect: the ways to connect are a numbered list, which reads as steps');
    const ways = connect.querySelectorAll('li:has(> h3)');
    if (ways.length !== 4) fails.push(`#connect: ${String(ways.length)} ways to connect, not 4`);
    for (const li of ways) {
      const marker = getComputedStyle(li, '::before').content;
      if (getComputedStyle(li).listStyleType !== 'none' || !['none', 'normal'].includes(marker)) fails.push(`#connect: "${li.querySelector('h3')?.textContent ?? ''}" has a marker before it`);
    }
    if (/\bsteps?\b/i.test(connect.textContent ?? '')) fails.push('#connect: the section calls the ways to connect steps');
  }

  await reset();
  if ((fit.querySelector('[data-primary]'))) fails.push('after clearing the form, a suggestion still shows');
  return fails;
};
