// Turns the setup drawings in art/setups/ into the small WebP files the page serves.
//
//   node tools/images.mjs
//
// Each master is art/setups/<setup type>-<light|dark>.png, a large PNG with a transparent background,
// as the image model made it. Every master is cropped to one shared box (the smallest box that holds
// the drawing in all of them, plus a margin), so the house sits at the same size and place on every
// card. Then each is scaled to WIDTH pixels and saved as site/img/setups/<same name>.webp with its
// transparency kept. Chromium does the cropping and encoding, so no image library is needed. Prints
// each file's size and the shared pixel size, which setup-cards.js gives the <img> as width and height.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { REPO } from './lib/site.mjs';
import { SETUP_TYPES } from '../site/domain/setups.js';

const ART = path.join(REPO, 'art', 'setups');
const OUT = path.join(REPO, 'site', 'img', 'setups');
// Twice the widest the drawing shows on a card (about 400 CSS px), for sharp lines on a 2x screen.
const WIDTH = 800;
const QUALITY = 0.82;
// A pixel counts as part of the drawing once it is more than this opaque (0 to 255).
const ALPHA_FLOOR = 8;
const MARGIN = 0.02;

/** @param {string} name */
const isMasterName = name => SETUP_TYPES.some(t => name === `${t}-light.png` || name === `${t}-dark.png`);

const names = (await fs.readdir(ART)).filter(f => f.endsWith('.png')).toSorted();
const unknown = names.filter(n => !isMasterName(n));
if (unknown.length) throw new Error(`not named <setup type>-<light|dark>.png: ${unknown.join(', ')}`);
const missing = SETUP_TYPES.flatMap(t => [`${t}-light.png`, `${t}-dark.png`]).filter(n => !names.includes(n));
if (missing.length) console.log(`WARN no master yet for: ${missing.join(', ')}`);

const masters = await Promise.all(names.map(async name => ({ name, data: (await fs.readFile(path.join(ART, name))).toString('base64') })));

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const out = await page.evaluate(async ({ pngs, outW, quality, floor, margin }) => {
    const bitmaps = await Promise.all(pngs.map(async m => createImageBitmap(await (await fetch(`data:image/png;base64,${m.data}`)).blob())));
    // The shared box: the union of every master's opaque area.
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    /** @type {string[]} */
    const backdrops = [];
    for (const [i, bmp] of bitmaps.entries()) {
      const c = new OffscreenCanvas(bmp.width, bmp.height);
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('no 2d canvas');
      ctx.drawImage(bmp, 0, 0);
      const { data } = ctx.getImageData(0, 0, bmp.width, bmp.height);
      // The sky above the roof (the top tenth) must be clear. A backdrop or haze there would show as a
      // band or a shadow on the card.
      for (let p = 3; p < bmp.width * Math.floor(bmp.height / 10) * 4; p += 4) {
        if ((data[p] ?? 0) > floor) { backdrops.push(pngs[i]?.name ?? ''); break; }
      }
      for (let y = 0; y < bmp.height; y++) for (let x = 0; x < bmp.width; x++) {
        if ((data[(y * bmp.width + x) * 4 + 3] ?? 0) > floor) {
          if (x < left) left = x; if (x > right) right = x; if (y < top) top = y; if (y > bottom) bottom = y;
        }
      }
    }
    if (backdrops.length) throw new Error(`these have a background where the sky should be clear: ${backdrops.join(', ')}`);
    const first = bitmaps[0];
    if (!first || right < left) throw new Error('no drawing found in the masters');
    const pad = Math.round(Math.max(right - left, bottom - top) * margin);
    left = Math.max(0, left - pad); top = Math.max(0, top - pad);
    right = Math.min(first.width - 1, right + pad); bottom = Math.min(first.height - 1, bottom + pad);
    const boxW = right - left + 1, boxH = bottom - top + 1;
    const height = Math.round(outW * boxH / boxW);
    const files = [];
    for (const [i, bmp] of bitmaps.entries()) {
      const c = new OffscreenCanvas(outW, height);
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('no 2d canvas');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, left, top, boxW, boxH, 0, 0, outW, height);
      const blob = await c.convertToBlob({ type: 'image/webp', quality });
      if (blob.type !== 'image/webp') throw new Error(`the browser made ${blob.type}, not WebP`);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (const b of bytes) bin += String.fromCharCode(b);
      files.push({ name: pngs[i]?.name ?? '', webp: btoa(bin) });
    }
    return { files, width: outW, height, box: { left, top, boxW, boxH } };
  }, { pngs: masters, outW: WIDTH, quality: QUALITY, floor: ALPHA_FLOOR, margin: MARGIN });

  await fs.rm(OUT, { recursive: true, force: true });
  await fs.mkdir(OUT, { recursive: true });
  for (const f of out.files) {
    const file = path.join(OUT, f.name.replace(/\.png$/, '.webp'));
    const body = Buffer.from(f.webp, 'base64');
    await fs.writeFile(file, body);
    console.log(`${path.relative(REPO, file)}  ${Math.round(body.length / 1024)} KB`);
  }
  console.log(`each ${out.width} x ${out.height} px, cropped from ${out.box.boxW} x ${out.box.boxH} at ${out.box.left},${out.box.top}`);
} finally {
  await browser.close();
}
