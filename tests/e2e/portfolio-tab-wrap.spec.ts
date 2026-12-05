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
  ['Monster Mash and Other Ghoulish Commissions', 3],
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
