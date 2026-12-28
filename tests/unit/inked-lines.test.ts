// Every line on the site is inked, not ruled. Criteria: docs/specs/inked-lines.md.
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /\.(astro|css)$/.test(f)).map((f) => `src/${f}`);

/** Every rule that draws a border: its selector and its declarations. */
const bordered = (file: string) => {
  const text = readFileSync(file, 'utf8');
  const css = (file.endsWith('.css') ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n')).replace(/\/\*[\s\S]*?\*\//g, '');
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map(([, selector, body]) => ({ selector: selector.split(';').pop()!.replace(/\s+/g, ' ').trim(), body }))
    .filter(({ body }) => /(^|[;\s])border(-(top|right|bottom|left))?:\s*[1-9.][^;]*\b(solid|dashed|dotted|double)\b/.test(body));
};

/** Ruled on purpose (design-inked-buttons, "Left as they are"), or sample styles no page uses. */
const RULED: Record<string, string[]> = {
  // The map's marker; the ring that turns while a picture loads.
  'src/styles/portfolio.css': ['.fs__map i', '.fs__loading'],
  // The paper edge of the artwork.
  'src/components/pages/PiecePage.astro': ['.piece__pic'],
};
/** Sample styles in global.css that no page uses, and first versions that BaseLayout and SiteFooter replace. */
const unused = (selector: string, pages: string) => [...selector.matchAll(/\.([\w-]+)/g)].some(([, name]) => !new RegExp(`(?<![\\w-])${name}(?![\\w-])`).test(pages));
const REPLACED = ['.card', '.site-header', '.menu-toggle', '.main-nav', '.nav-list a', '.site-footer', '.footer-copyright', '.commission-banner'];

describe('site-inked-lines#AC-1 AC-5 no ruled lines', () => {
  const pages = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /\.(astro|tsx|ts)$/.test(f)).map((f) => readFileSync(`src/${f}`, 'utf8')).join('\n');

  it.each(files.filter((f) => bordered(f).length))('%s has the ink beside every border', (file) => {
    const ruled = bordered(file)
      .filter(({ body }) => !/border-image:/.test(body))
      .map(({ selector }) => selector)
      .filter((s) => !RULED[file]?.includes(s))
      .filter((s) => file !== 'src/styles/global.css' || !(REPLACED.includes(s) || unused(s, pages)));
    expect(ruled).toEqual([]);
  });

  it('draws dashed borders with dashes, and solid ones without', () => {
    for (const file of files) {
      for (const { selector, body } of bordered(file)) {
        const image = body.match(/border-image: var\((--ink-[\w-]+)\)/)?.[1];
        if (image?.startsWith('--ink-frame')) continue;
        if (image) expect(image.startsWith('--ink-dash'), `${selector} in ${file}`).toBe(/\bdashed\b/.test(body));
      }
    }
  });
});
