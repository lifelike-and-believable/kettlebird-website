// The RSS feed and comics in the News list, on the fixture build. Criteria: docs/specs/rss-feed.md.
import { expect, test } from '@playwright/test';

const SITE = 'https://newsite.kettlebird.com';

test('rss-feed#AC-1 AC-2 AC-9 feed', async ({ page, request }) => {
  const res = await request.get('/rss.xml');
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toMatch(/xml/);
  await page.goto('/news');
  const items = await page.evaluate((xml) => {
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    if (doc.querySelector('parsererror')) throw new Error('not well-formed');
    return [...doc.querySelectorAll('item')].map((i) => ({ title: i.querySelector('title')!.textContent, link: i.querySelector('link')!.textContent, guid: i.querySelector('guid')!.textContent }));
  }, await res.text());
  expect(items).toContainEqual({ title: 'Kettle Tales · Chapter 2: The Long Road', link: `${SITE}/comics/kettle-tales/2/1`, guid: 'chapter-kt-2' });
  expect(items.map((i) => i.title)).toEqual(expect.arrayContaining(['The Long Road · Chapter 3', "The Kettle's Song"]));
  expect(new Set(items.map((i) => i.guid)).size).toBe(items.length);
  // Every link on the site opens a page.
  for (const { link } of items.filter((i) => i.link!.startsWith(SITE))) {
    expect((await request.get(link!.replace(SITE, ''))).status(), link!).toBe(200);
  }
  expect(await (await request.get('/sitemap-0.xml')).text()).not.toContain('rss.xml');
});

test('rss-feed#AC-7 finding the feed', async ({ page }) => {
  for (const path of ['/', '/news', '/portfolio', '/comics/kettle-tales/2/1', '/writing/the-long-road']) {
    await page.goto(path);
    const link = page.locator('link[rel="alternate"][type="application/rss+xml"]');
    await expect(link, path).toHaveCount(1);
    await expect(link, path).toHaveAttribute('href', '/rss.xml');
  }
  await page.goto('/news');
  await expect(page.getByText('Use a feed reader? Follow along with the RSS feed.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'RSS feed' })).toHaveAttribute('href', '/rss.xml');
});

test('rss-feed#AC-8 news', async ({ page }) => {
  await page.goto('/news');
  const entry = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'Kettle Tales · Chapter 2: The Long Road' }) });
  await expect(entry.getByRole('link')).toHaveAttribute('href', '/comics/kettle-tales/2/1');
  await expect(entry.getByText('Comics', { exact: true })).toBeVisible();
  await expect(entry.getByText('October 25, 2026')).toBeVisible();
  await expect(entry.locator('img')).toHaveCount(1);
});
