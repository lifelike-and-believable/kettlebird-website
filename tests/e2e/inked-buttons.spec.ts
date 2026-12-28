// End-to-end tests for the inked buttons, on the fixture build. Criteria: docs/specs/inked-buttons.md.
import { devices, expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const BEIGE = 'rgb(245, 241, 232)';
const CREAM = 'rgba(245, 241, 232, 0.85)';
const YELLOW = 'rgba(255, 210, 87, 0.8)';
const SOLID_YELLOW = 'rgb(253, 216, 116)';
const INK = 'rgb(43, 43, 43)';
const PURPLE = 'rgb(74, 64, 99)';
const CLEAR = 'rgba(0, 0, 0, 0)';
const PICTURE = readFileSync('public/assets/images/bkgd-artwork.jpg');

const PIECE = '/portfolio/late-night-alibi';
const READER = '/comics/kettle-tales/1/2';
const CHAPTER = '/writing/the-long-road/2';

const look = (l: Locator) =>
  l.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      inside: s.backgroundColor, words: s.color, ink: s.borderImageSource, fills: s.borderImageSlice.includes('fill'),
      border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`, corners: s.borderTopLeftRadius,
      shadow: s.boxShadow, transform: s.transform, transition: s.transitionDuration,
      outline: `${s.outlineWidth} ${s.outlineStyle} ${s.outlineColor} ${s.outlineOffset}`,
    };
  });
const inside = (l: Locator) => expect.poll(async () => (await look(l)).inside);
const box = async (l: Locator) => (await l.boundingBox())!;

async function open(page: Page, path: string) {
  await page.route('https://cdn.sanity.io/**', (route) => route.fulfill({ status: 200, contentType: 'image/jpeg', body: PICTURE }));
  await page.goto(path);
}
const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name }).or(page.getByRole('link', { name })).first();

/** The line, at rest: the drawing is in the style sheet itself (AC-8). */
async function outlined(l: Locator, name: string) {
  await expect(l, name).toBeVisible();
  const s = await look(l);
  expect(s, name).toMatchObject({ inside: CREAM, words: INK, fills: false, border: `2px solid ${INK}`, corners: '0px', shadow: 'none', transform: 'none' });
  expect(s.ink, name).toMatch(/^url\("data:image\/png/);
  expect((await box(l)).height, name).toBeGreaterThanOrEqual(44);
  return s.ink;
}

test('site-inked-buttons#AC-1 AC-2 AC-6 AC-8 outlined', async ({ page }) => {
  await open(page, PIECE);
  await expect(page.getByRole('link', { name: 'Back to Portfolio' })).toHaveCount(2);
  for (const back of await page.getByRole('link', { name: 'Back to Portfolio' }).all()) await outlined(back, 'Back to Portfolio');
  const first = await outlined(button(page, 'Full screen'), 'Full screen');
  expect(await outlined(button(page, 'Share this piece'), 'Share this piece')).not.toBe(first);

  await open(page, READER);
  const controls = page.getByRole('navigation', { name: 'Page navigation' });
  const inks = [];
  for (const name of ['First page', 'Previous page', 'Next page']) inks.push(await outlined(controls.getByRole('link', { name }), name));
  expect(inks[0]).not.toBe(inks[1]);
  expect(inks[1]).not.toBe(inks[2]);
  for (const name of [/^All pages/, 'Page size', 'Share this page']) await outlined(button(page, name), String(name));

  await open(page, CHAPTER);
  for (const name of ['Previous chapter', 'Chapters', 'Next chapter']) await outlined(page.getByRole('link', { name, exact: true }).first(), name);

  await open(page, '/commissions');
  const add = button(page, 'Add pictures');
  await outlined(add, 'Add pictures');
  await page.locator('input[type="file"]').setInputFiles({ name: 'fox.jpg', mimeType: 'image/jpeg', buffer: PICTURE });
  await outlined(button(page, /^Remove/), 'Remove');
});

test('site-inked-buttons#AC-1 AC-3 AC-4 filled', async ({ page }) => {
  for (const [path, name] of [['/writing', 'Read'], ['/writing', 'Read it'], ['/commissions', 'Contact me']] as const) {
    await open(page, path);
    const l = page.getByRole('link', { name, exact: true }).first();
    await l.scrollIntoViewIfNeeded();
    const s = await look(l);
    expect(s, name).toMatchObject({ inside: CLEAR, words: BEIGE, fills: true, shadow: 'none', transform: 'none', corners: '0px' });
    expect(s.ink, name).toMatch(/^url\("data:image\/png/);
    const at = await box(l);
    expect(at.height, name).toBeGreaterThanOrEqual(44);
    await l.hover();
    await inside(l).toBe(YELLOW);
    expect(await look(l), name).toMatchObject({ words: INK, fills: false });
    // A story's card lifts a little under the pointer, and its button with it, so only the size is compared.
    const now = await box(l);
    expect(now.width, name).toBeCloseTo(at.width, 1);
    expect(now.height, name).toBeCloseTo(at.height, 1);
  }
});

test('site-inked-buttons#AC-4 AC-6 states', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
  await open(page, PIECE);
  const back = page.getByRole('link', { name: 'Back to Portfolio' }).first();
  const at = await box(back);
  await back.hover();
  await inside(back).toBe(YELLOW);
  expect(await look(back)).toMatchObject({ words: INK, border: `2px solid ${INK}`, transform: 'none' });
  expect(await box(back)).toEqual(at);
  await page.mouse.down();
  await inside(back).toBe(INK);
  await expect.poll(async () => (await look(back)).words).toBe(BEIGE);
  expect(await box(back)).toEqual(at);
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await inside(back).toBe(CREAM);

  // Shared: yellow until the words change back, with the pointer elsewhere.
  await button(page, 'Share this piece').click();
  const copied = page.getByRole('button', { name: 'Link copied' });
  await expect(copied).toBeVisible();
  await page.mouse.move(2, 2);
  await inside(copied).toBe(YELLOW);
  await inside(page.getByRole('button', { name: 'Share this piece' })).toBe(CREAM);
});

test('site-inked-buttons#AC-4 panel by panel, on', async ({ page }) => {
  await open(page, '/comics/single-sheets/1/4');
  const panels = page.locator('[data-panels-toggle]');
  await outlined(panels, 'Panel by panel');
  await panels.click();
  await expect(panels).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(2, 2);
  await inside(panels).toBe(INK);
  await expect.poll(async () => (await look(panels)).words).toBe(BEIGE);
});

test('site-inked-buttons#AC-5 over a picture', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 800 });
  await open(page, READER);
  const edge = page.locator('.reader__edge--next:visible');
  await inside(edge.locator('.arrow-btn')).toBe(BEIGE);
  await edge.hover();
  await inside(edge.locator('.arrow-btn')).toBe(SOLID_YELLOW);

  await open(page, '/preview/portfolioSubfolder/sub-books?sanity-preview-secret=fixture-preview-key');
  await page.setViewportSize({ width: 640, height: 800 });
  const arrow = page.getByRole('region', { name: 'Original Work' }).getByRole('button', { name: 'Scroll right' });
  await arrow.scrollIntoViewIfNeeded();
  await inside(arrow).toBe(BEIGE);
  await arrow.hover();
  await inside(arrow).toBe(SOLID_YELLOW);
  await page.mouse.down();
  await inside(arrow).toBe(INK);
  await page.mouse.move(2, 2);
  await page.mouse.up();
  await page.setViewportSize({ width: 639, height: 800 });
  await inside(arrow).toBe(CREAM);
});

test('site-inked-buttons#AC-6 accessibility', async ({ page }) => {
  await open(page, PIECE);
  await page.keyboard.press('Shift');
  for (const l of [page.getByRole('link', { name: 'Back to Portfolio' }).first(), button(page, 'Full screen'), button(page, 'Share this piece')]) {
    await l.focus();
    expect((await look(l)).outline).toBe(`2px solid ${PURPLE} 2px`);
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const d of (await look(button(page, 'Full screen'))).transition.split(', ')) expect(d).toBe('0s');

  await page.emulateMedia({ forcedColors: 'active' });
  const plain = await look(button(page, 'Full screen'));
  expect(plain.ink).toBe('none');
  expect(plain.border).toMatch(/^2px solid /);
  await open(page, '/writing');
  const read = await look(page.getByRole('link', { name: 'Read', exact: true }).first());
  expect(read.ink).toBe('none');
  expect(read.border).toMatch(/^2px solid /);
});

test('site-inked-buttons#AC-7 arrows that can\'t be used', async ({ page }) => {
  await open(page, '/comics/kettle-tales/1/1');
  const previous = page.getByRole('navigation', { name: 'Page navigation' }).getByRole('link', { name: 'Previous page' });
  const off = await look(previous);
  expect(off).toMatchObject({ inside: CLEAR, border: '2px dashed rgba(43, 43, 43, 0.4)', words: 'rgba(43, 43, 43, 0.45)' });
  expect(off.ink).toMatch(/^url\("data:image\/png/);
});

// A describe group can't change the browser type, so the phone's other settings are used.
const { defaultBrowserType: _browser, ...pixel } = devices['Pixel 7'];
test.describe('on a touch phone', () => {
  test.use(pixel);
  test('site-inked-buttons#AC-4 a touch phone', async ({ page }) => {
    await open(page, '/commissions');
    const add = button(page, 'Add pictures');
    await add.tap();
    await inside(add).toBe(CREAM);
  });
});
