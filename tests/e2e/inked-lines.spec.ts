// End-to-end tests for the site's inked lines, on the fixture build. Criteria: docs/specs/inked-lines.md.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const PICTURE = readFileSync('public/assets/images/bkgd-artwork.jpg');
const INK = 'rgb(43, 43, 43)';
const BEIGE = 'rgb(245, 241, 232)';

const PIECE = '/portfolio/late-night-alibi';
const PAGES = [
  '/', '/portfolio', PIECE, '/portfolio/shopfront-at-dusk', '/comics', '/comics/kettle-tales', '/comics/big-pages',
  '/comics/kettle-tales/1/2', '/comics/kettle-tales/2/2/pages', '/writing', '/writing/the-long-road', '/writing/the-long-road/2',
  '/writing/night-market', '/shop', '/commissions', '/about', '/news', '/help', '/help/getting-started', '/not-a-page',
];

async function open(page: Page, path: string) {
  await page.route('https://cdn.sanity.io/**', (route) => route.fulfill({ status: 200, contentType: 'image/jpeg', body: PICTURE }));
  await page.goto(path);
}

const line = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => {
    const s = getComputedStyle(el);
    const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).filter((side) => s[`border${side}Style`] !== 'none');
    return { width: s[`border${sides[0]}Width`], style: s[`border${sides[0]}Style`], colour: s[`border${sides[0]}Color`], ink: s.borderImageSource.slice(0, 15) };
  });
const DRAWN = 'url("data:image';

/** What's wrong with the lines on the page: ruled, thinned by a shallow box, or with colour outside them. */
const wrong = (page: Page) =>
  page.evaluate(() => {
    for (const d of document.querySelectorAll('details')) d.open = true;
    for (const h of document.querySelectorAll<HTMLElement>('[hidden]:not(input)')) h.hidden = false;
    const clear = (colour: string) => /^rgba\(.*, 0\)$/.test(colour);
    const found: string[] = [];
    let inked = 0;
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (el.closest('svg') || el.matches('input[type="file"], .piece__pic, .request__trap *')) continue;
      for (const part of [undefined, '::before', '::after']) {
        const s = getComputedStyle(el, part);
        if (s.display === 'none' || (part && s.content === 'none')) continue;
        const sides = (['Top', 'Right', 'Bottom', 'Left'] as const).filter((side) =>
          parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== 'none' && !clear(s[`border${side}Color`]));
        if (!sides.length) continue;
        const name = `${el.tagName.toLowerCase()}.${el.className}${part ?? ''}`;
        if (!s.borderImageSource.startsWith('url("data:image/png')) { found.push(`ruled: ${name}`); continue; }
        inked++;
        if (part || s.borderImageWidth !== '4') continue;
        const deep = 4 * (parseFloat(s.borderTopWidth) + parseFloat(s.borderBottomWidth));
        if (el.offsetHeight && deep > el.offsetHeight + 0.5) found.push(`thinned: ${name}`);
        if (sides.length === 4 && !clear(s.backgroundColor) && s.backgroundClip !== 'padding-box') found.push(`colour outside the line: ${name}`);
      }
    }
    return { found: [...new Set(found)], inked };
  });

for (const width of [390, 1280]) {
  test(`site-inked-lines#AC-1 AC-4 AC-7 every page at ${width} px`, async ({ page }) => {
    test.slow();
    await page.setViewportSize({ width, height: 800 });
    for (const path of PAGES) {
      await open(page, path);
      const { found, inked } = await wrong(page);
      expect(found, path).toEqual([]);
      expect(inked, path).toBeGreaterThan(0);
    }
  });
}

test('site-inked-lines#AC-2 AC-3 boxes and tags', async ({ page }) => {
  // A browser that can't share or copy shows the box with the link.
  await page.addInitScript(() => {
    for (const name of ['share', 'clipboard']) Object.defineProperty(navigator, name, { value: undefined, configurable: true });
  });
  const boxes: [string, string[]][] = [
    ['/commissions', ['.request', '.field input', '.field textarea', '.status-banner', '.step', '.cta-block']],
    ['/about', ['.contact-block']],
    ['/writing', ['.work-card']],
    ['/comics', ['.series-card']],
    ['/help/getting-started', ['.toc', '.help-table']],
    ['/comics/kettle-tales/1/2', ['.reader__size-menu', '.reader__copy input']],
    ['/comics/kettle-tales/2/2/pages', ['.sheet__chapters']],
    [PIECE, ['.piece__copy input']],
  ];
  for (const [path, selectors] of boxes) {
    await open(page, path);
    if (path === PIECE) await page.getByRole('button', { name: 'Share this piece' }).click();
    for (const s of selectors) expect(await line(page, s), s).toEqual({ width: '3px', style: 'solid', colour: INK, ink: DRAWN });
  }
  const tags: [string, string[]][] = [
    ['/portfolio/harbour-cover', ['.piece__tags li']],
    ['/writing', ['.tag']],
    ['/writing/the-long-road', ['.tag']],
    ['/comics', ['.series-card__status', '.meta-tag']],
    ['/news', ['.news-item__type']],
  ];
  for (const [path, selectors] of tags) {
    await open(page, path);
    for (const s of selectors) expect(await line(page, s), s).toEqual({ width: '2px', style: 'solid', colour: INK, ink: DRAWN });
  }
});

test('site-inked-lines#AC-5 red and dashed', async ({ page }) => {
  await open(page, '/commissions');
  const drawing = (selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).borderImageSource);
  const before = await drawing('#request-name');
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('#request-name')).toHaveAttribute('aria-invalid', 'true');
  expect(await line(page, '#request-name')).toEqual({ width: '3px', style: 'solid', colour: 'rgb(163, 24, 42)', ink: DRAWN });
  expect(await drawing('#request-name')).not.toBe(before);

  await open(page, '/shop');
  expect(await line(page, '.empty-state')).toMatchObject({ width: '3px', style: 'dashed', ink: DRAWN });
  await open(page, '/help/getting-started');
  expect(await line(page, '.help__crumb')).toMatchObject({ width: '2px', style: 'dashed', ink: DRAWN });
});

test('site-inked-lines#AC-6 full screen', async ({ page }) => {
  await open(page, PIECE);
  await page.getByRole('button', { name: 'Full screen' }).click();
  const next = page.locator('.fs__side:not(.is-off)').first();
  await expect(next).toBeVisible();
  const side = '.fs__side:not(.is-off)';
  await page.mouse.move(640, 300);
  expect(await line(page, side)).toEqual({ width: '3px', style: 'solid', colour: BEIGE, ink: DRAWN });
  // The beige drawing, not the dark one the page's own arrows alternate with.
  const beige = await page.locator('.fs__zoom').evaluate((el) => getComputedStyle(el).borderImageSource);
  expect(await next.evaluate((el) => getComputedStyle(el).borderImageSource)).toBe(beige);
  await next.hover();
  await expect.poll(async () => (await line(page, side)).ink).toBe('none');
  const off = page.locator('.fs__btn.is-off').first();
  expect(await off.evaluate((el) => getComputedStyle(el).borderImageSource)).not.toBe(beige);
  expect(await line(page, '.fs__btn.is-off')).toMatchObject({ style: 'dashed', ink: DRAWN });
});

test('site-inked-lines#AC-8 high contrast', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  for (const path of ['/commissions', PIECE, '/writing']) {
    await open(page, path);
    const drawn = await page.locator('body *').evaluateAll((all) =>
      all.flatMap((el) => [undefined, '::before', '::after'].filter((part) => getComputedStyle(el, part).borderImageSource !== 'none').map(() => el.className)));
    expect(drawn, path).toEqual([]);
  }
  expect(await line(page, '.work-card')).toMatchObject({ width: '3px', style: 'solid', ink: 'none' });
});
