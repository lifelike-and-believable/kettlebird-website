// Screenshots of the built form, as this design's mock-ups. From the repository root, with the fixture build
// served:  npm run build:fixtures && HOST=127.0.0.1 PORT=4399 node dist/server/entry.mjs &
//          node docs/design/mockups/commission-request-form/render.mjs [folder] [scale]
// The address the form posts to is answered here, so nothing is sent.
import { chromium } from 'playwright';

const out = process.argv[2] ?? 'docs/design/mockups/commission-request-form';
const scale = Number(process.argv[3] ?? 1);
const browser = await chromium.launch();

async function shot(name, width, act, answer) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: scale });
  await page.route('**/api/commission-request', (route) => route.fulfill(answer ?? { json: { ok: true } }));
  await page.goto('http://127.0.0.1:4399/commissions');
  await page.evaluate(() => document.fonts.ready);
  await act?.(page);
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(300);
  const path = `${out}/${name}.png`;
  if (act) await page.locator('.request').screenshot({ path });
  else await page.screenshot({ path, fullPage: true });
  await page.close();
}
const send = (page) => page.getByRole('button', { name: 'Send request' }).click();
async function fill(page) {
  await page.getByLabel('Your name').fill('Dana');
  await page.getByLabel('Your email').fill('dana@example.com');
  const type = page.getByLabel('What would you like?');
  if ((await type.evaluate((el) => el.tagName)) === 'SELECT') await type.selectOption({ index: 1 });
  else await type.fill('A portrait of my character');
  await page.getByLabel('Deadline').fill('2027-03-14');
  await page.getByLabel('Your idea').fill('My orc baker, laughing, with flour everywhere. Warm colours, morning light through a bakery window. Waist up is fine.');
  await page.locator('.request input[type="file"]').setInputFiles(['public/assets/images/bkgd-commissions.jpeg', 'public/assets/images/bkgd-artwork.jpg']);
  await page.getByRole('button', { name: 'Remove bkgd-artwork.jpg' }).waitFor();
}

await shot('1-page-laptop', 1280);
await shot('2-filled-laptop', 1280, fill);
await shot('3-problems-phone', 390, send);
await shot('4-filled-phone', 390, fill);
await shot('5-sent-phone', 390, async (page) => { await fill(page); await send(page); await page.locator('.request__thanks').waitFor(); });
await shot('6-not-sent-laptop', 1280, async (page) => { await fill(page); await send(page); await page.locator('.request__status p').waitFor(); }, { status: 503, json: { ok: false } });
await browser.close();
