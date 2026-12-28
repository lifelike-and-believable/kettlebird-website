// Star's diner picture at the top of the Commissions page, with its prices in words for people who can't see it.
import { expect, test } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`the diner picture is under the heading and above the banner at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/commissions');
    const picture = page.getByRole('img', { name: /^A diner drawn by Star/ });
    await expect(picture).toBeVisible();
    await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    const top = (selector: string) => page.locator(selector).evaluate((e) => e.getBoundingClientRect().top);
    expect(await top('.diner')).toBeGreaterThan(await top('h1'));
    expect(await top('.diner')).toBeLessThan(await top('.status-banner'));
    const box = (await picture.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.width / box.height).toBeCloseTo(1476 / 2048, 2);
  });
}

test('the picture\'s description gives every price on the board', async ({ page }) => {
  await page.goto('/commissions');
  const alt = await page.locator('.diner').getAttribute('alt');
  for (const price of ['Sketch: half $30, full $40', 'Lines: half $55, full $75', 'Color: half $80, full $100', 'Render: half $95, full $115', 'plus $25']) {
    expect(alt).toContain(price);
  }
});
