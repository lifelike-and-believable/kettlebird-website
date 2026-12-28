// A reader who has already moved on isn't pulled back when a picture's full-screen view finishes closing.
// The dialog hides at once but its `close` event comes later, so the two are put in that order here on purpose.
// Criterion: docs/specs/story-import-word.md AC-24.
import { expect, test } from '@playwright/test';

test('story-import-word#AC-24 focus stays where the reader has moved it', async ({ page }) => {
  await page.goto('/writing/the-long-road/3');
  await page.getByRole('button', { name: 'Show full screen: A map of the valley' }).click();
  await expect(page.getByRole('dialog', { name: 'A map of the valley' })).toBeVisible();
  const focused = await page.evaluate(async () => {
    const view = document.querySelector<HTMLDialogElement>('dialog.story-picture-view')!;
    const closed = new Promise((done) => view.addEventListener('close', done, { once: true }));
    view.close();
    document.querySelector<HTMLElement>('[aria-label="Show full screen: A small sketch"]')!.focus();
    await closed;
    return document.activeElement?.getAttribute('aria-label');
  });
  expect(focused).toBe('Show full screen: A small sketch');
});
