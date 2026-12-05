// A folder's tabs whose words wrap push its folder down (docs/design/portfolio-folders.md); the folder
// above must still reach under them, so there's no gap of page between the folders beside the tabs
// (portfolio-folders AC-2, AC-16). Uses Preview with the fixture pieces, Book covers open in Past Clients,
// and gives the open tab a long name so it wraps to two and three lines on a phone.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const KEY = 'sanity-preview-secret=fixture-preview-key';
const BOOKS = `/preview/portfolioSubfolder/sub-books?${KEY}`;
const PICTURE = readFileSync('public/assets/images/bkgd-artwork.jpg');

async function cdn(page: Page) {
  await page.route('https://cdn.sanity.io/**', (route) =>
    route.fulfill({ status: 200, contentType: 'image/jpeg', body: PICTURE }),
  );
}

// For each folder after the first: how many pixels of page show between the folder above's body and
// its own (0 when the folder above reaches under it), and how many lines its tallest tab has.
async function gaps(page: Page) {
  return page.evaluate(() => {
    const sections = [...document.querySelectorAll('.folder-section')];
    return sections.slice(1).map((section, i) => {
      const above = sections[i].querySelector('.folder-body')!.getBoundingClientRect();
      const body = section.querySelector('.folder-body')!.getBoundingClientRect();
      const lines = Math.max(
        ...[...section.querySelectorAll('.folder-tab')].map((tab) => {
          const style = getComputedStyle(tab);
          const text = tab.getBoundingClientRect().height - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
          return Math.round(text / parseFloat(style.lineHeight));
        }),
      );
      return { gap: Math.max(0, Math.round(body.top - above.bottom)), lines };
    });
  });
}

const NAMES: [string, number][] = [
  ['Book covers', 1],
  ['Monster Mash (Commissions)', 2],
  ['Monster Mash and All the Other Odd Bits and Bobs From the Lab', 3],
];

for (const width of [320, 390]) {
  for (const [name, lines] of NAMES) {
    test(`portfolio-folders#AC-2 AC-16 no gap beside a ${lines}-line tab at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await cdn(page);
      await page.goto(BOOKS);
      const tab = page.locator('.folder-tab--open');
      await expect(tab).toBeVisible();
      await tab.evaluate((e, text) => { e.textContent = text; }, name);
      const all = await gaps(page);
      const past = all[all.length - 1];
      if (lines > 1) expect(past.lines, 'the open tab wraps').toBeGreaterThanOrEqual(lines);
      for (const [i, g] of all.entries()) expect(g.gap, `folder ${i + 2}`).toBe(0);
    });
  }
}

// A tab's words wrap whole: rather than split a word, the tabs' words get smaller until each fits
// (the lead's choice, 2026-12-05). A word's pieces on two lines show as two boxes.
async function splitWords(page: Page) {
  return page.evaluate(() => {
    const split: string[] = [];
    for (const tab of document.querySelectorAll('.folder-tab')) {
      const walker = document.createTreeWalker(tab, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        const text = node.textContent ?? '';
        for (const match of text.matchAll(/\S+/g)) {
          const range = document.createRange();
          range.setStart(node, match.index!);
          range.setEnd(node, match.index! + match[0].length);
          const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top)));
          if (tops.size > 1) split.push(match[0]);
        }
      }
    }
    return split;
  });
}

const fontSize = (page: Page, selector: string) =>
  page.locator(selector).evaluate((e) => parseFloat(getComputedStyle(e).fontSize));

for (const width of [320, 390]) {
  for (const name of ['Monster Mash and Other Ghoulish Commissions', 'Monster Mash Supercalifragilistic']) {
    test(`portfolio-folders#AC-16 no word split on a tab, "${name}" at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await cdn(page);
      await page.goto(BOOKS);
      const tab = page.locator('.folder-tab--open');
      await expect(tab).toBeVisible();
      await tab.evaluate((e, text) => { e.textContent = text; }, name);
      await expect.poll(() => splitWords(page)).toEqual([]);
      const sideways = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(sideways).toBeLessThanOrEqual(0);
    });
  }
}

test('portfolio-folders#AC-16 a tab that fits keeps its size, and one that does not gets smaller', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await cdn(page);
  await page.goto(BOOKS);
  const tab = page.locator('.folder-tab--open');
  await expect(tab).toBeVisible();
  expect(await fontSize(page, '.folder-tab--open')).toBe(1.15 * 16);
  expect(await fontSize(page, '.folder-tab--index')).toBe(1.1 * 16);
  await tab.evaluate((e) => { e.textContent = 'Monster Mash Supercalifragilistic'; });
  await expect.poll(() => fontSize(page, '.folder-tab--open')).toBeLessThan(1.15 * 16);
  await tab.evaluate((e) => { e.textContent = 'Book covers'; });
  await expect.poll(() => fontSize(page, '.folder-tab--open')).toBe(1.15 * 16);
});
