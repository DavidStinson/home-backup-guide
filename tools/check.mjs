// Runs every check on the guide. ALL PASS means the page is ready to publish.
//
//   npm run check                     every gate, then the page at 390, 700, 1100, 1400 and 1500 px
//   npm run check -- --quick          the page at 390 and 1400 only
//   npm run check -- --no-shots       skip the screenshots
//
// First the static gates, in order, stopping at the first that fails: the type check (tsc), the
// linter (oxlint, type-aware), and the unit tests (node --test). Then, in a headless browser at each
// width (plus 1400 px in dark mode), it loads site/index.html, takes a full-page screenshot to
// .check/shots/<width>[-dark].png, runs the axe accessibility rules, then layout-check.js and
// page-check.js in the page. Anything the page throws or logs with console.error and any file that
// fails to load counts as a failure. Sources checked more than six months ago print a warning but
// don't fail. Results go to .check/results.json. Exits 1 on any failure.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { REPO, PAGE, options, serve, freeze, loadAllPhotos } from './lib/site.mjs';
import { SOURCES } from '../site/domain/sources.js';
import { staleSources } from '../site/domain/facts.js';
import { CHECKLIST_KEY } from '../site/ui/checklist.js';

const { flag } = options();
const OUT = path.join(REPO, '.check');
const WIDTHS = flag('--quick') ? [390, 1400] : [390, 700, 1100, 1400, 1500];
const SHOTS = !flag('--no-shots');
const HEIGHT = 900;
const CHECKS = ['layout-check.js', 'page-check.js'];
// WCAG 2.2 A and AA, the level most accessibility laws point to.
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const GATES = /** @type {const} */ ([
  ['types', 'tsc', ['--noEmit', '-p', '.']],
  ['lint', 'oxlint', ['--type-aware']],
  ['tests', process.execPath, ['--test', 'test/**/*.test.js']],
]);

const started = Date.now();
for (const [name, bin, args] of GATES) {
  const cmd = bin === process.execPath ? bin : path.join(REPO, 'node_modules', '.bin', bin);
  const r = spawnSync(cmd, args, { cwd: REPO, encoding: 'utf8' });
  if (r.status !== 0) {
    console.log(`${r.stdout}${r.stderr}`.trim());
    console.log(`FAILED at ${name}. Fix it, then run the check again.`);
    process.exit(1);
  }
  console.log(`pass ${name}`);
}

/** @param {string} month @returns {month is import('../site/domain/facts.js').CheckedMonth} */
const isMonth = month => /^\d{4}-\d{2}$/.test(month);
const thisMonth = new Date().toISOString().slice(0, 7);
if (!isMonth(thisMonth)) throw new Error(`not a YYYY-MM month: ${thisMonth}`);
for (const s of staleSources(SOURCES, thisMonth, 6)) {
  console.log(`WARN source "${s.id}" was last checked ${s.checked}; check it again: ${s.url}`);
}

// H-007: each drawing stays small enough for a slow phone connection.
const IMG_DIR = path.join(REPO, 'site', 'img');
const MAX_IMG_BYTES = 150 * 1024;
/** @type {string[]} */
const imageFails = [];
for (const f of await fs.readdir(IMG_DIR, { recursive: true }).catch(() => [])) {
  const { size } = await fs.stat(path.join(IMG_DIR, f));
  if (path.extname(f) && size > MAX_IMG_BYTES) imageFails.push(`site/img/${f} is ${Math.round(size / 1024)} KB, over ${MAX_IMG_BYTES / 1024} KB`);
}

// The installer checklist keeps its ticks across a reload, and saved data it can't use (bad JSON, an
// item no longer on the list) loads as unticked instead of breaking the page. Page errors are caught
// by run()'s listeners.
/** @param {import('playwright').Page} page @returns {Promise<string[]>} */
async function checklistKeepsTicks(page) {
  const boxes = page.locator('#installer .checklist input[type="checkbox"]');
  const count = await boxes.count();
  if (count < 2) return [`the installer checklist has ${count} tick boxes`];
  /** @type {string[]} */
  const fails = [];
  const ticked = async () => { const out = []; for (let i = 0; i < count; i++) if (await boxes.nth(i).isChecked()) out.push(i); return out.join(','); };
  await boxes.nth(1).check();
  await page.reload({ waitUntil: 'load' });
  if (await ticked() !== '1') fails.push(`after ticking the second item and reloading, ticked items are [${await ticked()}]`);
  const first = await boxes.nth(0).getAttribute('value');
  for (const [raw, want] of /** @type {const} */ ([['{not json', ''], [JSON.stringify([first, 'no-longer-listed', 3]), '0']])) {
    await page.evaluate(({ k, v }) => localStorage.setItem(k, v), { k: CHECKLIST_KEY, v: raw });
    await page.reload({ waitUntil: 'load' });
    if (await ticked() !== want) fails.push(`saved ${raw} loads as ticked [${await ticked()}], expected [${want}]`);
  }
  await page.evaluate(k => localStorage.removeItem(k), CHECKLIST_KEY);
  return fails;
}

// H-103's motion, with the reader's reduced-motion setting off: opening the sources grows the panel
// from the button within the 400 ms ceiling, never linearly, and closing runs shorter than opening.
// With it on (the other runs), the panel opens at once.
/** @param {import('playwright').Browser} browser @param {string} base @returns {Promise<string[]>} */
async function sourcesMotion(browser, base) {
  const context = await browser.newContext({ viewport: { width: 1400, height: HEIGHT }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.goto(`${base}/${PAGE}`, { waitUntil: 'load' });
  /** @type {string[]} */
  const fails = [];
  // Read one frame after the click, so the transitions have started.
  const timings = () => page.evaluate(async () => {
    await new Promise(r => { requestAnimationFrame(() => r(undefined)); });
    return document.getAnimations().map(a => {
      const t = a.effect?.getTiming();
      return { props: a instanceof CSSTransition ? a.transitionProperty : '', duration: Number(t?.duration ?? 0), easing: t?.easing ?? '', delay: t?.delay ?? 0 };
    });
  });
  const button = page.locator('#connect .cite-toggle');
  if (await button.count() !== 1) { await context.close(); return ['motion: #connect has no sources button']; }
  await button.click();
  const open = await timings();
  const grow = open.find(a => a.props === 'grid-template-rows');
  if (!grow) fails.push('motion: opening the sources animates no height');
  for (const a of open) {
    if (a.duration > 400) fails.push(`motion: ${a.props} takes ${a.duration} ms, over 400`);
    if (a.delay > 0) fails.push(`motion: ${a.props} waits ${a.delay} ms before starting`);
    if (a.props !== 'opacity' && a.props !== 'visibility' && a.easing === 'linear') fails.push(`motion: ${a.props} moves linearly`);
  }
  await page.waitForTimeout(450);
  await button.click();
  const close = await timings();
  const shrink = close.find(a => a.props === 'grid-template-rows');
  if (grow && (!shrink || shrink.duration >= grow.duration)) fails.push(`motion: closing (${shrink?.duration} ms) is not shorter than opening (${grow.duration} ms)`);
  await context.close();
  return fails;
}

/**
 * @param {import('playwright').Browser} browser
 * @param {string} base
 * @param {number} width
 * @param {'light' | 'dark'} scheme
 * @param {string[]} sources
 */
async function run(browser, base, width, scheme, sources) {
  const context = await browser.newContext({ viewport: { width, height: HEIGHT }, reducedMotion: 'reduce', colorScheme: scheme });
  const page = await context.newPage();
  /** @type {string[]} */
  const errors = [];
  page.on('pageerror', e => errors.push(`page error: ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') errors.push(`console error: ${m.text()}`); });
  page.on('response', r => { if (r.status() >= 400) errors.push(`file failed to load (${r.status()}): ${r.url().replace(base, '')}`); });
  page.on('requestfailed', r => { if (!r.failure()?.errorText.includes('ERR_ABORTED')) errors.push(`file failed to load: ${r.url().replace(base, '')} (${r.failure()?.errorText})`); });

  await page.goto(`${base}/${PAGE}`, { waitUntil: 'load' });
  await loadAllPhotos(page);
  if (SHOTS) {
    const unfreeze = await freeze(page);
    await page.screenshot({ path: path.join(OUT, 'shots', `${width}${scheme === 'dark' ? '-dark' : ''}.png`), fullPage: true });
    await unfreeze();
  }
  const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const fails = axe.violations.map(v => `accessibility: ${v.id} (${v.impact}) on ${v.nodes.length} element(s), e.g. ${v.nodes[0]?.target.join(' ')}: ${v.help}`);
  for (const src of sources) await page.addScriptTag({ content: src });
  // The page checks change the configurator's answers, so the layout checks run first.
  fails.push(...await page.evaluate(async () => [...window.layoutCheck(), ...await window.pageCheck()]));
  fails.push(...await checklistKeepsTicks(page));
  fails.push(...new Set(errors));
  await context.close();
  return fails;
}

if (SHOTS) await fs.rm(path.join(OUT, 'shots'), { recursive: true, force: true });
await fs.mkdir(path.join(OUT, 'shots'), { recursive: true });
const sources = await Promise.all(CHECKS.map(f => fs.readFile(path.join(REPO, 'tools', f), 'utf8')));
const server = await serve(REPO);
const browser = await chromium.launch();
/** @type {Record<string, string[]>} */
const results = {};
try {
  /** @type {Array<[number, 'light' | 'dark']>} */
  const jobs = [...WIDTHS.map(w => /** @satisfies {[number, 'light']} */ ([w, 'light'])), [1400, 'dark']];
  await Promise.all(jobs.map(async ([w, scheme]) => {
    results[`${w}${scheme === 'dark' ? '-dark' : ''}`] = await run(browser, server.base, w, scheme, sources);
  }));
  results.motion = await sourcesMotion(browser, server.base);
  results.images = imageFails;
} finally {
  await browser.close();
  server.close();
}

await fs.writeFile(path.join(OUT, 'results.json'), JSON.stringify(results, null, 2));
const failed = Object.entries(results).filter(([, f]) => f.length);
for (const [key, fails] of Object.entries(results)) console.log(`${fails.length ? 'FAIL' : 'pass'} page at ${key}${fails.length ? `: ${fails.length}` : ''}`);
for (const [key, fails] of failed) for (const f of fails) console.log(`  ${key}  ${f}`);
console.log(`${failed.length ? 'FAILED' : 'ALL PASS'} in ${((Date.now() - started) / 1000).toFixed(0)}s. Results: .check/results.json${SHOTS ? ', screenshots: .check/shots/' : ''}`);
process.exit(failed.length ? 1 : 0);
