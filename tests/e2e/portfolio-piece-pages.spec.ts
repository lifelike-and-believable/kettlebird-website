// End-to-end tests for a page for each portfolio piece, on the pages the fixture build makes from
// tests/fixtures/pieces.ts. Its /portfolio is empty, so coming back is tested from Book covers' address,
// which is the whole Portfolio with that subfolder open. The image CDN is answered from a local picture.
// Criteria: docs/specs/portfolio-piece-pages.md.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const LAPTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };
const SITE = 'https://newsite.kettlebird.com';
const BOOKS = '/portfolio/past-clients/book-covers';
const KEY = 'sanity-preview-secret=fixture-preview-key';
const PICTURE = readFileSync('public/assets/images/bkgd-artwork.jpg');

async function cdn(page: Page, works = true) {
  await page.route('https://cdn.sanity.io/**', (route) =>
    works ? route.fulfill({ status: 200, contentType: 'image/jpeg', body: PICTURE }) : route.fulfill({ status: 404, body: '' }),
  );
}
const h1 = (page: Page) => page.getByRole('heading', { level: 1 });
const picture = (page: Page) => page.locator('.piece__pic img');
const back = (page: Page) => page.getByRole('link', { name: 'Back to Portfolio' }).first();
const full = (page: Page) => page.getByRole('button', { name: 'Full screen' });
const view = (page: Page) => page.getByRole('dialog', { name: 'Full screen' });
const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const meta = (page: Page, key: string) => page.locator(`meta[property="${key}"]`).getAttribute('content');

test('portfolio-piece-pages#AC-6 AC-8 AC-10 AC-16 the page', async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await cdn(page);
  await page.goto('/portfolio/harbour-cover');
  await expect(page).toHaveTitle('Harbour Cover · Book covers • Kettlebird Creations');
  await expect(h1(page)).toHaveText('Harbour Cover');
  await expect(page.getByText('May 2025')).toBeVisible();
  await expect(picture(page)).toHaveAttribute('alt', 'Boats at a quay before sunrise.');
  const tabs = page.getByRole('group', { name: 'In the Portfolio' }).getByRole('link');
  expect(await tabs.evaluateAll((els) => els.map((e) => [e.textContent, e.getAttribute('href')]))).toEqual([
    ['Past Clients', '/portfolio#section-commission'], ['Book covers', BOOKS],
  ]);
  await expect(page.getByRole('heading', { name: 'More from Book covers' })).toBeVisible();
  const description = 'Harbour Cover, by Star Goldberg (Kettlebird). The harbour at first light. Ink, then colour.';
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE}/portfolio/harbour-cover`);
  expect(await meta(page, 'og:title')).toBe('Harbour Cover · Book covers • Kettlebird Creations');
  expect(await meta(page, 'og:image')).toMatch(/Cover1.*w=1200.*h=630.*fit=fill/);
  expect(await meta(page, 'og:image:alt')).toBe('Boats at a quay before sunrise.');
  await page.getByRole('link', { name: 'Orchard Cover' }).click();
  await expect(h1(page)).toHaveText('Orchard Cover');

  // A piece with an address of its own, and one in two sections.
  await page.goto('/portfolio/shopfront-at-dusk');
  await expect(h1(page)).toHaveText('Shopfront');
  await page.goto('/portfolio/late-night-alibi');
  await expect(page.getByText('Also in Fan Work')).toBeVisible();
  // The section's tab opens the Portfolio at that section.
  await expect(page.getByRole('link', { name: 'Fan Work' })).toHaveAttribute('href', '/portfolio#section-fanart');
});

test('portfolio-piece-pages#AC-9 layout', async ({ page }) => {
  await cdn(page);
  const boxes = async (path: string) => {
    await page.goto(path);
    await expect(picture(page)).toBeVisible();
    return { pic: (await page.locator('.piece__pic').boundingBox())!, sheet: (await page.locator('.piece__sheet').boundingBox())! };
  };
  // On a laptop: beside a tall or square picture, under a wide one.
  for (const [path, beside] of [['/portfolio/jungle-eyes', true], ['/portfolio/late-night-alibi', true], ['/portfolio/night-market', false]] as const) {
    for (const size of [LAPTOP, { width: 900, height: 700 }]) {
      await page.setViewportSize(size);
      const { pic, sheet } = await boxes(path);
      expect(pic.height, path).toBeLessThanOrEqual(size.height);
      expect(pic.x + pic.width, path).toBeLessThanOrEqual(size.width);
      if (beside) expect(sheet.x, path).toBeGreaterThan(pic.x + pic.width);
      else expect(sheet.y, path).toBeGreaterThanOrEqual(pic.y + pic.height);
    }
  }
  // On a phone and a narrow window: under, whole.
  for (const size of [PHONE, { width: 899, height: 800 }]) {
    await page.setViewportSize(size);
    const { pic, sheet } = await boxes('/portfolio/jungle-eyes');
    expect(sheet.y).toBeGreaterThanOrEqual(pic.y + pic.height);
    expect(pic.height).toBeLessThanOrEqual(size.height);
    expect(pic.width / pic.height).toBeCloseTo(1600 / 2000, 1);
  }
});

test('portfolio-piece-pages#AC-11 full screen', async ({ page }) => {
  // As on an iPhone: full screen covers the window and has a step of its own in the history.
  await page.addInitScript(() => {
    // @ts-expect-error removing it on purpose
    delete Element.prototype.requestFullscreen;
  });
  await page.setViewportSize(PHONE);
  await cdn(page);
  await page.goto(BOOKS);
  await page.getByRole('link', { name: 'Harbour Cover' }).click();
  await expect(h1(page)).toHaveText('Harbour Cover');
  await picture(page).click();
  await expect(view(page)).toBeVisible();
  await page.goBack();
  await expect(view(page)).toHaveCount(0);
  await expect(full(page)).toBeFocused();
  await full(page).click();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Escape');
  await expect(page).toHaveURL(/\/portfolio\/orchard-cover$/);
  await expect(h1(page)).toHaveText('Orchard Cover');
  await expect(full(page)).toBeFocused();
  // In place of the first piece's page: one step back is where they came from, at the last piece shown.
  await page.goBack();
  await expect(page).toHaveURL(new RegExp(`${BOOKS}$`));
  await expect(page.getByRole('link', { name: 'Orchard Cover' })).toBeFocused();
});

test('portfolio-piece-pages#AC-12 share', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await cdn(page);
  await page.goto('/portfolio/night-market');
  await page.getByRole('button', { name: 'Share this piece' }).click();
  await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`${SITE}/portfolio/night-market`);
  await expect(page.getByRole('button', { name: 'Share this piece' })).toBeVisible({ timeout: 6000 });
});

test('portfolio-piece-pages#AC-13 AC-14 AC-15 coming back', async ({ page }) => {
  await page.setViewportSize({ width: 700, height: 600 });
  await cdn(page);
  const track = page.locator('[data-cat="original"] .carousel__track');
  const card = (title: string) => page.getByRole('link', { name: title, exact: true });
  const at = () => page.evaluate(() => ({ y: window.scrollY, x: document.querySelector('[data-cat="original"] .carousel__track')!.scrollLeft }));
  const leave = async () => {
    await page.goto(BOOKS);
    await expect(page.getByRole('region', { name: 'Past Clients: Book covers' })).toBeVisible();
    await track.evaluate((el) => { el.scrollLeft = 400; });
    await page.evaluate(() => window.scrollTo(0, 260));
    await page.waitForTimeout(200);
    const where = await at();
    expect(where.y).toBeGreaterThan(200);
    expect(where.x).toBeGreaterThan(200);
    // Followed as a click does, without the test's own scrolling into view.
    await card('Jungle Eyes').evaluate((el: HTMLElement) => el.click());
    await expect(h1(page)).toHaveText('Jungle Eyes');
    return where;
  };
  const same = async (where: { x: number; y: number }) => {
    await expect(page.getByRole('region', { name: 'Past Clients: Book covers' })).toBeVisible();
    await expect.poll(async () => Math.abs((await at()).y - where.y)).toBeLessThanOrEqual(2);
    await expect.poll(async () => Math.abs((await at()).x - where.x)).toBeLessThanOrEqual(2);
  };

  // The browser's Back.
  let where = await leave();
  await page.goBack();
  await same(where);
  await expect(card('Jungle Eyes')).toBeFocused();

  // Back to Portfolio, after another piece.
  where = await leave();
  await page.getByRole('link', { name: 'Night Market' }).click();
  await expect(h1(page)).toHaveText('Night Market');
  await back(page).click();
  await same(where);
  await expect(card('Jungle Eyes')).toBeFocused();

  // For someone who came by a link, the Portfolio's start.
  await page.goto('/portfolio/night-market');
  await expect(back(page)).toHaveAttribute('href', '/portfolio');
});

test('portfolio-piece-pages#AC-17 sitemap', async ({ page, request }) => {
  const list = await (await request.get('/sitemap-0.xml')).text();
  const entries = [...list.matchAll(/<url>.*?<\/url>/g)].map((m) => m[0]).filter((u) => u.includes('/portfolio/harbour-cover<'));
  expect(entries).toHaveLength(1);
  expect(entries[0]).toMatch(/<image:image><image:loc>https:\/\/cdn\.sanity\.io\/[^<]*Cover1[^<]*<\/image:loc><\/image:image>/);
  await cdn(page);
  await page.goto('/portfolio/harbour-cover');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(['VisualArtwork', 'BreadcrumbList']);
  expect(data['@graph'][0].keywords).toEqual(['harbour', 'gulls']);
});

test('portfolio-piece-pages#AC-20 preview', async ({ page }) => {
  await cdn(page);
  await page.goto(`/preview/galleryItem/piece-moon?${KEY}&opened=1`);
  await expect(h1(page)).toHaveText('Crooked Moon Party Portrait');
  await expect(full(page)).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Share this piece' })).toHaveCount(0);
  await expect(page.locator('[data-part="piece-title"]')).toHaveCSS('outline-style', 'dashed');
  await expect(page.locator('[data-part="piece-picture"]')).toHaveCSS('outline-style', 'dashed');
  await page.goto(`/preview/galleryItem/piece-moon?${KEY}`);
  await expect(h1(page)).toHaveText('Portfolio');
});

test('portfolio-piece-pages#AC-3 AC-21 not found', async ({ page }) => {
  const res = await page.goto('/portfolio/no-such-piece');
  expect(res?.status()).toBe(404);
  await expect(h1(page)).toHaveText('Page not found');
  const links = page.locator('.not-found__links a:visible');
  await expect(links.first()).toHaveText('Portfolio');
  await expect(links.first()).toHaveAttribute('href', '/portfolio');
  await page.goto('/no-such-page');
  await expect(page.locator('.not-found__links a:visible').first()).toHaveText('Comics');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('portfolio-piece-pages#AC-22 without JavaScript', async ({ page }) => {
    await cdn(page);
    await page.goto('/portfolio/harbour-cover');
    await expect(h1(page)).toBeVisible();
    await expect(picture(page)).toBeVisible();
    await expect(page.getByText('The harbour at first light.')).toBeVisible();
    await expect(full(page)).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Share this piece' })).toHaveCount(0);
    await expect(back(page)).toHaveAttribute('href', '/portfolio');
    await page.getByRole('link', { name: 'Orchard Cover' }).click();
    await expect(h1(page)).toHaveText('Orchard Cover');
  });
});

test('portfolio-piece-pages#AC-22 without JavaScript or the picture: its words show', async ({ page }) => {
  await cdn(page, false);
  await page.goto('/portfolio/harbour-cover');
  await expect.poll(() => picture(page).evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth === 0)).toBe(true);
  // The browser draws the alt text in the picture's space, which stays.
  const box = (await picture(page).boundingBox())!;
  expect(box.height).toBeGreaterThan(200);
  await expect(page.getByRole('img', { name: 'Boats at a quay before sunrise.' })).toBeVisible();
});

for (const width of [320, 390, 1280]) {
  test(`portfolio-piece-pages#AC-23 reflow and axe at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await cdn(page);
    for (const path of ['/portfolio/harbour-cover', '/portfolio/crooked-moon-party-portrait']) {
      await page.goto(path);
      await expect(full(page)).toBeVisible();
      const results = await new AxeBuilder({ page }).analyze();
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.help}`), path).toEqual([]);
      for (const control of [back(page), full(page), page.getByRole('button', { name: 'Share this piece' })]) {
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      // The tabs' words shrink to fit on the next frame (lib/portfolio/tab-fit.ts), so wait for that.
      await expect.poll(() => sideways(page), path).toBeLessThanOrEqual(0);
      for (const selector of ['.piece__sheet', '.piece__pic', '.folder-tabs', '.back-link']) {
        const right = await page.locator(selector).first().evaluate((e) => e.getBoundingClientRect().right);
        expect(right, selector).toBeLessThanOrEqual(width);
      }
    }
  });
}
