// Screenshots of each section, to look at a design at real size before calling it done.
//
//   node tools/shoot.mjs                       every section at 1400 and 390 px, light mode
//   node tools/shoot.mjs --widths 1100,700     other widths
//   node tools/shoot.mjs --dark                dark mode
//
// Before the shots it answers the configurator the way a reader might (fridge, internet and phones for
// about a day), so the result box, the run-time chart and the cards show real content.
// Writes .check/sections/<width>[-dark]/<section id>.png.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { REPO, PAGE, options, serve, freeze, loadAllPhotos } from './lib/site.mjs';

const { flag, opt } = options();
const WIDTHS = String(opt('--widths', '1400,390')).split(',').map(Number);
const SCHEME = flag('--dark') ? 'dark' : 'light';
const ANSWERS = [['appliance', 'fridge'], ['appliance', 'internet'], ['appliance', 'phones'], ['outage', 'one-day'], ['switchover', 'manual-ok'], ['gas', 'unsure'], ['rav4', 'maybe'], ['budget', 'skip']];

const server = await serve(REPO);
const browser = await chromium.launch();
try {
  for (const width of WIDTHS) {
    const dir = path.join(REPO, '.check', 'sections', `${width}${SCHEME === 'dark' ? '-dark' : ''}`);
    await fs.rm(dir, { recursive: true, force: true });
    await fs.mkdir(dir, { recursive: true });
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: SCHEME, reducedMotion: 'reduce' });
    await page.goto(`${server.base}/${PAGE}`, { waitUntil: 'load' });
    await loadAllPhotos(page);
    for (const [name, value] of ANSWERS) await page.check(`input[name="${name}"][value="${value}"]`);
    await freeze(page);
    const ids = await page.$$eval('main > section[id], footer[id]', els => els.map(e => e.id));
    for (const id of ids) await page.locator(`#${id}`).screenshot({ path: path.join(dir, `${id}.png`) });
    await page.close();
    console.log(`${ids.length} sections at ${width}px: ${path.relative(REPO, dir)}/`);
  }
} finally {
  await browser.close();
  server.close();
}
