// No page heading splits a word across two lines on a phone: "Commissions" broke as "Commission / s".
// A heading of several words may still wrap between them. Its size: .page-title in src/styles/global.css.
import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/commissions', '/about', '/comics', '/portfolio', '/writing', '/shop', '/news', '/help', '/no-such-page'];

/** The words of the page's headings that are split across lines. */
const splitWords = (page: Page) => page.evaluate(async () => {
  await document.fonts.ready;
  const split: string[] = [];
  for (const heading of document.querySelectorAll('h1')) {
    const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const word of (node.textContent ?? '').matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, word.index);
        range.setEnd(node, word.index + word[0].length);
        if (new Set(Array.from(range.getClientRects(), (r) => Math.round(r.top))).size > 1) split.push(word[0]);
      }
    }
  }
  return split;
});

for (const width of [320, 360, 375, 390, 412, 430]) {
  test(`no page heading splits a word on a ${width} px phone`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await page.goto(path);
      expect(await splitWords(page), path).toEqual([]);
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      expect(await splitWords(page), `${path} with text at 200%`).toEqual([]);
    }
  });
}

test('the Commissions heading is only as small as it needs to be', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/commissions');
  // The word fills nearly all of the line it has.
  const used = await page.locator('h1.page-title').evaluate(async (heading) => {
    await document.fonts.ready;
    const range = document.createRange();
    range.selectNodeContents(heading);
    return range.getBoundingClientRect().width / heading.clientWidth;
  });
  expect(used).toBeGreaterThan(0.95);
  // Where there's room, it's the size of every other page's heading.
  await page.setViewportSize({ width: 768, height: 1024 });
  const size = () => page.locator('h1.page-title').evaluate((e) => getComputedStyle(e).fontSize);
  const commissions = await size();
  await page.goto('/comics');
  expect(commissions).toBe(await size());
});
