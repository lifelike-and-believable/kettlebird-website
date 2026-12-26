// The Commissions page's request form, on the fixture build. The address it posts to is answered here, so
// no email is sent. Criteria: docs/specs/commission-request-form.md. The commission types come from
// Sanity when the build can reach it, so the tests answer with or without a list of them.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const API = '**/api/commission-request';
const PICTURE = 'public/apple-touch-icon.png';

async function fill(page: Page) {
  await page.getByLabel('Your name').fill('Dana');
  await page.getByLabel('Your email').fill('dana@example.com');
  const type = page.getByLabel('What would you like?');
  if ((await type.evaluate((el) => el.tagName)) === 'SELECT') await type.selectOption('Something else, or not sure yet');
  else await type.fill('A portrait');
  await page.getByLabel('Your idea').fill('My orc, laughing.');
}
const send = (page: Page) => page.getByRole('button', { name: 'Send request' }).click();

test.beforeEach(async ({ page }) => {
  await page.goto('/commissions');
  await expect(page.getByRole('heading', { level: 2, name: 'Request a commission' })).toBeVisible();
});

test('commission-request-form#AC-3 says what is missing, and goes to the first problem', async ({ page }) => {
  let posts = 0;
  await page.route(API, (route) => { posts += 1; return route.abort(); });
  await send(page);
  await expect(page.getByLabel('Your name')).toBeFocused();
  await expect(page.getByLabel('Your name')).toHaveAccessibleDescription('Add your name.');
  await expect(page.getByText('Add your email address, so I can reply.')).toBeVisible();
  await expect(page.getByText("Say what you'd like.")).toBeVisible();
  await expect(page.getByText('Tell me a little about your idea.')).toBeVisible();
  await page.getByLabel('Your name').fill('Dana');
  await expect(page.getByText('Add your name.')).toBeHidden();
  expect(posts).toBe(0);
});

test('commission-request-form#AC-6 AC-7 sends the answers and pictures, then thanks the client', async ({ page }) => {
  let body = '';
  await page.route(API, (route) => {
    body = route.request().postDataBuffer()!.toString('latin1');
    return route.fulfill({ json: { ok: true } });
  });
  await fill(page);
  await page.locator('.request input[type="file"]').setInputFiles([PICTURE, 'public/favicon-48.png']);
  await expect(page.getByRole('list', { name: 'Pictures to send' }).getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Remove favicon-48.png' }).click();
  await expect(page.getByRole('button', { name: 'Add pictures' })).toBeFocused();
  await expect(page.getByRole('list', { name: 'Pictures to send' }).getByRole('listitem')).toHaveCount(1);
  await send(page);
  const thanks = page.getByRole('heading', { name: 'Thank you! Your request is on its way.' });
  await expect(thanks).toBeVisible();
  await expect(page.getByText("I'll reply to dana@example.com as soon as I can.")).toBeVisible();
  await expect(page.locator('.request__form')).toHaveCount(0);
  expect(body).toContain('My orc, laughing.');
  expect(body.match(/name="pictures"/g)).toHaveLength(1);
  expect(body).toContain('filename="reference-1.jpg"');
  expect(body).toContain('Content-Type: image/jpeg');
});

test('commission-request-form#AC-7 pictures: at most four, each made small, and only pictures', async ({ page }) => {
  let bytes = 0;
  await page.route(API, (route) => { bytes = route.request().postDataBuffer()!.length; return route.fulfill({ json: { ok: true } }); });
  // Noise is the hardest picture to make small: 4000 × 3000 of it.
  const noisy = await page.evaluate(async () => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 4000, height: 3000 });
    const context = canvas.getContext('2d')!;
    const image = context.createImageData(4000, 3000);
    for (let i = 0; i < image.data.length; i += 65536) crypto.getRandomValues(new Uint8Array(image.data.buffer, i, Math.min(65536, image.data.length - i)));
    context.putImageData(image, 0, 0);
    return canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
  });
  const file = { name: 'noise.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(noisy, 'base64') };
  const picker = page.locator('.request input[type="file"]');
  await picker.setInputFiles({ name: 'notes.png', mimeType: 'image/png', buffer: Buffer.from('not a picture') });
  await expect(page.getByText("notes.png couldn't be read. Try a JPEG or PNG.")).toBeVisible();
  await picker.setInputFiles([file, file, file, file, file]);
  await expect(page.getByText('Send up to 4 pictures.')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('list', { name: 'Pictures to send' }).getByRole('listitem')).toHaveCount(4);
  await fill(page);
  await send(page);
  await expect(page.getByRole('heading', { name: /^Thank you!/ })).toBeVisible();
  expect(bytes).toBeGreaterThan(100_000);
  expect(bytes).toBeLessThan(4_500_000);
});

test('commission-request-form#AC-8 a request that cannot be sent keeps what was written and offers the email', async ({ page }) => {
  for (const status of [502, 503, 429]) {
    await page.route(API, (route) => route.fulfill({ status, json: { ok: false } }));
    await fill(page);
    await send(page);
    const message = page.locator('.request__status');
    await expect(message).toContainText(status === 429 ? 'Try again in an hour' : "Your request couldn't be sent. Nothing you wrote is lost");
    await expect(message.getByRole('link')).toHaveAttribute('href', 'mailto:kettlebirdillustration@gmail.com');
    await expect(page.getByLabel('Your idea')).toHaveValue('My orc, laughing.');
    await expect(page.getByRole('button', { name: 'Send request' })).toBeEnabled();
  }
});

test('commission-request-form#AC-5 AC-8 the address it posts to', async ({ page, request, baseURL }) => {
  const multipart = { name: 'Dana', email: 'dana@example.com', type: 'Bust', idea: 'My orc.' };
  // From another site: refused.
  expect((await request.post('/api/commission-request', { multipart, headers: { Origin: 'https://elsewhere.example' } })).status()).toBe(403);
  // From the page, in a build with no mailbox password: it says it can't send.
  const reply = await page.evaluate(async () => {
    const body = new FormData();
    for (const [k, v] of Object.entries({ name: 'Dana', email: 'dana@example.com', type: 'Bust', idea: 'My orc.' })) body.set(k, v);
    const response = await fetch('/api/commission-request', { method: 'POST', body });
    return [response.status, await response.json()];
  });
  expect(reply, baseURL).toEqual([503, { ok: false }]);
});

test('commission-request-form#AC-9 in the preview nothing is sent', async ({ page }) => {
  let posts = 0;
  await page.route(API, (route) => { posts += 1; return route.abort(); });
  await page.evaluate(() => document.body.append(Object.assign(document.createElement('script'), { type: 'application/json', id: 'kb-preview' })));
  await fill(page);
  await send(page);
  await expect(page.getByText('This is a preview, so nothing was sent.')).toBeVisible();
  expect(posts).toBe(0);
});

for (const width of [320, 390, 1280]) {
  test(`commission-request-form#AC-10 reflow and axe at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await send(page);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    const past = await page.locator('.request__form').evaluate((form) =>
      [...form.querySelectorAll<HTMLElement>('.field input:not([hidden]), .field select, .field textarea')]
        .filter((box) => box.getBoundingClientRect().right > form.getBoundingClientRect().right + 0.5)
        .map((box) => box.id));
    expect(past).toEqual([]);
    // With its own look on, iOS makes a date box wider than its place (WebKit bug 301648); Chromium doesn't.
    await expect(page.getByLabel('Deadline')).toHaveCSS('appearance', 'none');
    const { violations } = await new AxeBuilder({ page }).include('.request').analyze();
    expect(violations).toEqual([]);
  });
}
