// The site's bordered buttons share one inked style. Criteria: docs/specs/inked-buttons.md.
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import ShopPage from '../../src/components/pages/ShopPage.astro';

const read = (path: string) => readFileSync(path, 'utf8');
/** The declarations of every rule in a file's styles whose selector names the class, not a part drawn beside it. */
const rules = (source: string, name: string) => {
  const css = source.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector]) => !selector.includes('::') && new RegExp(`\\.${name}(?![\\w-])`).test(selector))
    .map(([, , body]) => body);
};

describe('site-inked-buttons#AC-1 one style', () => {
  it.each([
    ['src/components/pages/PiecePage.astro', ['back-link', 'piece__button']],
    ['src/components/pages/ReaderPage.astro', ['reader__size-button', 'reader__panels', 'reader__all', 'reader__share-button', 'reader__control']],
    ['src/components/stories/ChapterNav.astro', ['chapter-nav__link']],
    ['src/components/settings/CommissionForm.astro', ['request__add']],
    ['src/components/settings/CommissionsContent.astro', ['status-banner__btn']],
    ['src/components/pages/WritingPage.astro', ['work-card__read']],
    ['src/components/pages/ShopPage.astro', ['product-card__buy']],
  ])('%s sets no border, background, colour or shadow of its own', (file, names) => {
    for (const name of names) {
      for (const body of rules(read(file), name)) {
        // "Link copied" is the one state a page adds, in the shared hover colour (AC-4).
        const own = body.replace(/background(-color)?: var\(--button-colour-hover\);?/g, '');
        expect(own, `.${name} in ${file}`).not.toMatch(/(^|[;\s])(border(-(color|width|style|image|radius))?|background(-color)?|color|box-shadow|transform)\s*:/);
      }
    }
  });

  it('gives the shop\'s Buy on Ko-fi the filled style', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ShopPage, {
      props: { products: [{ _id: 'p', name: 'Print', slug: { current: 'print' }, category: 'print', kofiLink: 'https://ko-fi.com/s/print' }] },
    });
    const buy = html.match(/<a[^>]*href="https:\/\/ko-fi\.com\/s\/print"[^>]*>/)![0];
    expect(buy).toMatch(/class="[^"]*\bink-btn ink-btn--filled\b/);
    // The fixture shop is empty, so its height can't be measured in the browser (AC-6).
    expect(rules(read('src/components/pages/ShopPage.astro'), 'product-card__buy').join()).toContain('min-height: 44px');
  }, 20_000);
});

describe('site-inked-buttons#AC-8 site-inked-lines#AC-7 the ink', () => {
  it('is drawings each small enough to go in the style sheet', () => {
    const files = readdirSync('src/styles/ink').sort();
    expect(files).toEqual([
      'ink-dash-beige.png', 'ink-dash-purple.png', 'ink-dash.png',
      'ink-fill.png', 'ink-frame-2.png', 'ink-frame-small.png', 'ink-frame.png',
      'ink-line-beige-faint.png', 'ink-line-beige.png', 'ink-line-faint.png', 'ink-line-red.png', 'ink-line.png',
    ]);
    for (const file of files) expect(readFileSync(`src/styles/ink/${file}`).length, file).toBeLessThan(4096);
  });
});
