// Screenshots of the News page for docs/design/rss-feed.md, from a running fixture build:
// node docs/design/mockups/rss-feed/render.mjs http://127.0.0.1:4330
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:4330';
const browser = await chromium.launch();
for (const [name, width, height] of [['1-news-laptop', 1280, 900], ['2-news-phone', 390, 844]]) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await page.goto(`${base}/news`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: new URL(`${name}.png`, import.meta.url).pathname });
}
await browser.close();
