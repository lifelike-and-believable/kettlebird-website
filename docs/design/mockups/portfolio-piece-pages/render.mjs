// Renders each mock-up in mockups.html to <name>.png beside this file: node render.mjs
// Needs cdn.sanity.io (Star's pieces) and Google Fonts.
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const sharp = require('sharp');
const dir = path.dirname(fileURLToPath(import.meta.url));
const names = { m1: '1-page-tall-laptop', m2: '2-page-wide-laptop', m3: '3-page-phone', m4: '4-page-plain-phone', m5: '5-window-laptop', m6: '6-shared-and-found', m7: '7-other-look-plain-paper', m8: '8-editor-web-address', m9: '9-page-large-text', m10: '10-share-states', m11: '11-window-phone', m12: '12-missing-phone' };
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 2000, height: 1200 }, deviceScaleFactor: Number(process.env.SCALE ?? 1) });
await page.goto('file://' + path.join(dir, 'mockups.html'), { waitUntil: 'networkidle' });
await page.waitForSelector('body[data-ready=yes]');
const broken = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
if (broken.length) throw new Error('Pictures that did not load: ' + broken.join(', '));
for (const [id, name] of Object.entries(names)) {
  const shot = await page.locator('#' + id).screenshot();
  await sharp(shot).png({ palette: true, quality: 90 }).toFile(path.join(process.env.OUT ?? dir, name + '.png'));
}
await browser.close();
