// A page for each portfolio piece: addresses, the folder a page shows, its row, words, structured data,
// and what the editor says and does. Criteria: docs/specs/portfolio-piece-pages.md.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FOLDERS, type Subfolder } from '../../src/lib/portfolio/folders';
import {
  monthYear, pieceDescription, pieceModel, piecePaths, pieceTitle, sheetBeside,
} from '../../src/lib/portfolio/pieces';
import { loadPreview, fixtureSource } from '../../src/lib/preview/load';
import { partSelector } from '../../src/lib/preview/parts';
import { previewTarget } from '../../src/lib/preview/targets';
import type { GalleryItem, NewsPost } from '../../src/lib/queries';
import { pieceData, sitemapXml } from '../../src/lib/seo';
import { feedEntries, rssXml } from '../../src/lib/feed';
import { newsEntries } from '../../src/lib/stories/sharing';
import { FIELDS, fieldText, HIDDEN } from '../../sanity-studio/lib/editor-content';
import { viewOnSitePath } from '../../sanity-studio/lib/live-status';
import {
  addressToSet, freeSlug, isAddress, PIECE_ADDRESS_MESSAGES, pieceAddressProblem, pieceSlugs, SECTION_ADDRESSES, titleSlug,
} from '../../sanity-studio/lib/piece-address';
import { PREVIEW_TEXT } from '../../sanity-studio/lib/preview';
import { FIXTURE_DRAFTS, FIXTURE_PREVIEW_KEY, FIXTURE_PUBLISHED } from '../fixtures/drafts';

const piece = (id: string, title: string, category: string[], over: Partial<GalleryItem> = {}): GalleryItem => ({
  _id: id, title, slug: { current: '' }, category, image: { asset: { _ref: `image-${id}aaaa-1200x1600-jpg` } }, ...over,
});
const covers: Subfolder = { _id: 'covers', name: 'Fan Covers', slug: { current: 'fan-covers' }, section: 'fanart' };
const mash: Subfolder = { _id: 'mash', name: 'Monster Mash', slug: { current: 'monster-mash' }, section: 'commission', order: 'oldest' };
const items = [
  piece('a', 'Alpha', ['featured', 'fanart'], { date: '2026-08-14', subfolders: ['covers'], description: 'One line.\nAnother.', tags: ['fox', 'kettle'], altText: 'A fox.' }),
  piece('b', 'Beta', ['fanart'], { date: '2026-07-01', subfolders: ['covers'] }),
  piece('c', 'Gamma', ['fanart'], { date: '2026-06-01' }),
  piece('d', 'Sixer', ['original', 'commission'], { date: '2026-05-01', subfolders: ['mash'] }),
  piece('e', 'Mona', ['commission'], { date: '2026-04-01', subfolders: ['mash'] }),
  piece('f', 'Diner', ['original', 'commission'], { date: '2026-03-01', image: { asset: { _ref: 'image-faaaa-2041x1379-jpg' } } }),
  piece('g', 'Only', ['featured'], { date: '2026-02-01' }),
];
const subs = [covers, mash];
const model = (id: string, from = items) => pieceModel(from, subs, id)!;
const SITE = 'https://kettlebird.com/';

describe('portfolio-piece-pages#AC-1 addresses', () => {
  it.each([
    ['System Collapse cover', 'system-collapse-cover'],
    ['Monster Mash: Mona', 'monster-mash-mona'],
    ["The Kettle's Song", 'the-kettles-song'],
    ['Star’s Café, Été!', 'stars-cafe-ete'],
    ['  --Night   Market-- ', 'night-market'],
    ['2 + 2', '2-2'],
    ['!!!', 'piece'],
    ['', 'piece'],
  ])('%j is %s', (title, slug) => expect(titleSlug(title)).toBe(slug));

  it('is at most 80 characters, cut at a dash', () => {
    const long = titleSlug('abcdefghi '.repeat(12));
    expect(long).toBe(Array(8).fill('abcdefghi').join('-'));
    expect(titleSlug('x'.repeat(100))).toBe('x'.repeat(80));
    // Exactly 80 is kept whole, and a cut that lands on a word's end keeps the word.
    expect(titleSlug(`${'y'.repeat(40)} ${'z'.repeat(39)}`)).toHaveLength(80);
    expect(titleSlug(`${'y'.repeat(40)} ${'z'.repeat(39)} more`)).toBe(`${'y'.repeat(40)}-${'z'.repeat(39)}`);
  });

  it('numbers one that is taken or is a section', () => {
    expect(freeSlug('Night Market', [])).toBe('night-market');
    expect(freeSlug('Night Market', ['night-market'])).toBe('night-market-2');
    expect(freeSlug('Night Market', ['night-market', 'night-market-2'])).toBe('night-market-3');
    expect(freeSlug('Fan Work', [])).toBe('fan-work-2');
    expect(freeSlug('?', ['piece'])).toBe('piece-2');
    expect(SECTION_ADDRESSES).toEqual(FOLDERS.map((f) => f.slug));
  });
});

describe('portfolio-piece-pages#AC-3 addresses', () => {
  const at = (list: { _id: string; title: string; slug?: string; date?: string; _createdAt?: string }[]) =>
    Object.fromEntries(pieceSlugs(list.map((p) => ({ ...p, slug: p.slug === undefined ? undefined : { current: p.slug } }))));

  it('keeps a stored address and makes the rest from titles, oldest first', () => {
    expect(at([
      { _id: 'new', title: 'Moon', _createdAt: '2026-02-01T00:00:00Z' },
      { _id: 'old', title: 'Moon', _createdAt: '2026-01-01T00:00:00Z' },
      { _id: 'kept', title: 'Renamed', slug: 'moon', _createdAt: '2026-03-01T00:00:00Z' },
    ])).toEqual({ kept: 'moon', old: 'moon-2', new: 'moon-3' });
  });
  it('gives a doubled address to the one made first, and remakes one that can\'t be an address', () => {
    expect(at([
      { _id: 'second', title: 'Copy', slug: 'moon', _createdAt: '2026-02-01T00:00:00Z' },
      { _id: 'first', title: 'Moon', slug: 'moon', _createdAt: '2026-01-01T00:00:00Z' },
      { _id: 'bad', title: 'Night Market', slug: 'Night Market!' },
      { _id: 'section', title: 'Fan Work', slug: 'fan-work' },
    ])).toEqual({ first: 'moon', second: 'copy', bad: 'night-market', section: 'fan-work-2' });
  });
  it('is the same whatever order the pieces come in', () => {
    const list = [{ _id: 'x', title: 'Moon' }, { _id: 'y', title: 'Moon' }];
    expect(at(list)).toEqual(at([...list].reverse()));
  });
  it('builds a page for each piece that shows in the Portfolio', () => {
    expect(piecePaths([...items, piece('z', 'Nowhere', []), piece('y', 'Elsewhere', ['gone'])], subs).map((p) => p.slug)).toEqual([
      'alpha', 'beta', 'gamma', 'sixer', 'mona', 'diner', 'only',
    ]);
    expect(pieceModel(items, subs, 'nobody')).toBeUndefined();
  });
});

describe('portfolio-piece-pages#AC-2 publishing', () => {
  const other = (id: string, title: string, slug?: string) => ({ _id: id, title, ...(slug ? { slug: { current: slug } } : {}) });
  it('gives an empty address, against drafts and published pieces', () => {
    const draft = { _id: 'drafts.n', title: 'Night Market' };
    expect(addressToSet({ draft }, [])).toBe('night-market');
    expect(addressToSet({ draft }, [other('p', 'Else', 'night-market')])).toBe('night-market-2');
    expect(addressToSet({ draft }, [other('drafts.p', 'Else', 'night-market')])).toBe('night-market-2');
    // A published piece whose address is still made from its title has it too; a draft without one doesn't.
    expect(addressToSet({ draft }, [other('p', 'Night Market')])).toBe('night-market-2');
    expect(addressToSet({ draft }, [other('drafts.p', 'Night Market')])).toBe('night-market');
  });
  it('never changes one that is there', () => {
    expect(addressToSet({ draft: { _id: 'drafts.n', title: 'New name', slug: { current: 'old-name' } } }, [])).toBeUndefined();
    expect(addressToSet({ published: { _id: 'n', title: 'New name', slug: { current: 'old-name' } } }, [])).toBeUndefined();
    expect(addressToSet({}, [])).toBeUndefined();
  });
  it('makes a cleared one again from the title as it is', () => {
    const published = { _id: 'n', title: 'Old name', slug: { current: 'old-name' } };
    expect(addressToSet({ draft: { _id: 'drafts.n', title: 'New name' }, published }, [])).toBe('new-name');
    expect(addressToSet({ draft: { _id: 'drafts.n', title: 'New name', slug: { current: ' ' } }, published }, [])).toBe('new-name');
  });
  it('keeps the address a piece already shows at, though it was never stored, when it is renamed', () => {
    const published = { _id: 'n', title: 'Old name' };
    expect(addressToSet({ draft: { _id: 'drafts.n', title: 'New name' }, published }, [other('p', 'Else', 'old-name')])).toBe('old-name-2');
  });
  it("is wired into a piece's Publish", () => {
    expect(readFileSync('sanity-studio/sanity.config.ts', 'utf8')).toMatch(/galleryItem'\).*withPieceAddress/s);
    expect(readFileSync('sanity-studio/actions/pieceAddress.tsx', 'utf8')).toContain('addressToSet(');
  });
});

describe('portfolio-piece-pages#AC-4 the field', () => {
  it('comes after Title, isn\'t required, and has the design\'s words', () => {
    expect(Object.keys(FIELDS.galleryItem).slice(0, 3)).toEqual(['title', 'slug', 'image']);
    expect(HIDDEN.galleryItem).toEqual(['featured']);
    expect(fieldText('galleryItem', 'slug')).toEqual({
      title: 'Web address',
      description: "Made from the title the first time you publish. Leave it as it is once people may have shared links to it. The piece's page is kettlebird.com/portfolio/ and this.",
    });
    expect(FIELDS.galleryItem.slug.missing).toBeUndefined();
  });
  it('has the three messages', () => {
    expect(PIECE_ADDRESS_MESSAGES).toEqual({
      taken: 'Another piece already has this web address. Clear it to get a new one when you publish.',
      section: 'The Portfolio already uses this web address. Clear it to get a new one when you publish.',
      signs: 'Use only small letters, numbers and dashes, like night-market.',
    });
    expect(pieceAddressProblem(undefined, ['x'])).toBeUndefined();
    expect(pieceAddressProblem('', ['x'])).toBeUndefined();
    expect(pieceAddressProblem('night-market', ['x'])).toBeUndefined();
    expect(pieceAddressProblem('night-market', ['night-market'])).toBe(PIECE_ADDRESS_MESSAGES.taken);
    expect(pieceAddressProblem('fan-work', [])).toBe(PIECE_ADDRESS_MESSAGES.section);
    for (const bad of ['Night', 'night market', 'night--market', '-night', 'night-', 'café', 'a/b', ' ']) {
      expect(isAddress(bad), bad).toBe(false);
      expect(pieceAddressProblem(bad, []), bad).toBe(PIECE_ADDRESS_MESSAGES.signs);
    }
  });
  it('has no button to make a new one, and none of Sanity\'s own message', () => {
    const source = readFileSync('sanity-studio/schemas/objects/galleryItem.ts', 'utf8');
    const field = source.slice(source.indexOf("name: 'slug'"), source.indexOf("name: 'image'"));
    expect(field).toContain('pieceAddressProblem(');
    expect(field).toContain('isUnique: () => true');
    expect(field).not.toContain('source:');
    expect(field).not.toContain('hidden');
  });
});

describe('portfolio-piece-pages#AC-7 the folder', () => {
  const home = (id: string) => [model(id).home.folder.title, model(id).home.subfolder?.name];
  it('leaves out Featured, prefers a subfolder, then the Portfolio\'s order', () => {
    expect(home('a')).toEqual(['Fan Work', 'Fan Covers']);
    expect(home('c')).toEqual(['Fan Work', undefined]);
    // Loose in Original Work, in a subfolder in Past Clients.
    expect(home('d')).toEqual(['Past Clients', 'Monster Mash']);
    expect(home('f')).toEqual(['Original Work', undefined]);
    expect(home('g')).toEqual(['Featured', undefined]);
  });
  it('names the other sections, not Featured (AC-8)', () => {
    expect(model('a').alsoIn).toEqual([]);
    expect(model('d').alsoIn).toEqual([{ title: 'Original Work', href: '/portfolio#section-original' }]);
    expect(model('f').alsoIn).toEqual([{ title: 'Past Clients', href: '/portfolio#section-commission' }]);
  });
  it('links the tabs (AC-8)', () => {
    expect(model('a').home).toEqual({
      folder: { title: 'Fan Work', value: 'fanart', side: 'right', href: '/portfolio#section-fanart' },
      subfolder: { name: 'Fan Covers', href: '/portfolio/fan-work/fan-covers' },
    });
  });
});

describe('portfolio-piece-pages#AC-10 more from', () => {
  const row = (id: string) => model(id).more.map((e) => (e.kind === 'piece' ? e.item.title : `[${e.subfolder.name}]`));
  it('is the subfolder\'s pieces in its order, without this one', () => {
    expect(model('a').name).toBe('Fan Covers');
    expect(row('a')).toEqual(['Beta']);
    expect(row('d')).toEqual(['Mona']);
  });
  it('is the section\'s row, with its subfolders, without this one', () => {
    expect(model('c').name).toBe('Fan Work');
    expect(row('c')).toEqual(['[Fan Covers]']);
    expect(row('f')).toEqual(['Sixer']);
  });
  it('is empty when there is nothing else', () => {
    expect(model('g', items.filter((p) => p._id === 'g')).more).toEqual([]);
  });
  it('knows the address of each piece in it', () => {
    expect(model('a').addresses).toMatchObject({ a: 'alpha', b: 'beta' });
  });
});

describe('portfolio-piece-pages#AC-11 full screen', () => {
  it('goes through the subfolder\'s pieces, or the section\'s loose ones', () => {
    expect(model('a').order.map((p) => p.title)).toEqual(['Alpha', 'Beta']);
    expect(model('c').order.map((p) => p.title)).toEqual(['Gamma']);
    expect(model('d').order.map((p) => p.title)).toEqual(['Mona', 'Sixer']);
    expect(model('f').order.map((p) => p.title)).toEqual(['Sixer', 'Diner']);
  });
});

describe('portfolio-piece-pages#AC-9 layout', () => {
  const shaped = (size: string) => piece('s', 'S', ['original'], { image: { asset: { _ref: `image-aaaa-${size}-jpg` } } });
  it('puts the sheet beside a picture no wider than 1.15 times its height', () => {
    expect(sheetBeside(shaped('1000x1500'))).toBe(true);
    expect(sheetBeside(shaped('1000x1000'))).toBe(true);
    expect(sheetBeside(shaped('1150x1000'))).toBe(true);
    expect(sheetBeside(shaped('1160x1000'))).toBe(false);
    expect(sheetBeside(shaped('2041x1379'))).toBe(false);
  });
});

describe('portfolio-piece-pages#AC-6 the page', () => {
  it.each([['2026-08-14', 'August 2026'], ['2026-01-01', 'January 2026'], ['2026-12-31', 'December 2026'], [undefined, undefined], ['', undefined], ['soon', undefined], ['2026-13-01', undefined]])(
    'the date %j reads %j', (date, words) => expect(monthYear(date)).toBe(words),
  );
});

describe('portfolio-piece-pages#AC-16 found and shared', () => {
  it('has a title and description of its own', () => {
    expect(pieceTitle('Alpha', 'Fan Covers')).toBe('Alpha · Fan Covers • Kettlebird Creations');
    expect(pieceDescription(items[0])).toBe('Alpha, by Star Goldberg (Kettlebird). One line. Another.');
    expect(pieceDescription(items[1])).toBe('Beta, by Star Goldberg (Kettlebird).');
    expect(pieceDescription({ ...items[1], description: ' \n ' })).toBe('Beta, by Star Goldberg (Kettlebird).');
  });
  it('leaves out spaces at the ends of the title', () => {
    const spaced = model('b', items.map((i) => (i._id === 'b' ? { ...i, title: ' Beta ' } : i)));
    expect(spaced.item.title).toBe('Beta');
    expect(pieceData(SITE, spaced)['@graph'][0].name).toBe('Beta');
  });
});

describe('portfolio-piece-pages#AC-17 found and shared', () => {
  const data = (id: string) => pieceData(SITE, model(id));
  it('says what the piece is, with a credit and no copyright or licence', () => {
    const [art, trail] = data('a')['@graph'];
    expect(art).toMatchObject({
      '@type': 'VisualArtwork', name: 'Alpha', url: 'https://kettlebird.com/portfolio/alpha', dateCreated: '2026-08-14',
      description: 'One line. Another.', keywords: ['fox', 'kettle'],
      creator: { '@type': 'Person', '@id': 'https://kettlebird.com/#star', name: 'Star Goldberg' },
      image: { '@type': 'ImageObject', caption: 'A fox.', creditText: 'Star Goldberg (Kettlebird)', creator: { name: 'Star Goldberg' } },
    });
    expect(art.image.contentUrl).toMatch(/^https:\/\/cdn\.sanity\.io\/.*aaaa-1200x1600\.jpg/);
    expect(JSON.stringify(data('a'))).not.toMatch(/copyright|licen[cs]e/i);
    expect(trail['@type']).toBe('BreadcrumbList');
    expect(trail.itemListElement.map((s: { name: string; item: string }) => [s.name, s.item])).toEqual([
      ['Portfolio', 'https://kettlebird.com/portfolio'],
      ['Fan Work', 'https://kettlebird.com/portfolio#section-fanart'],
      ['Fan Covers', 'https://kettlebird.com/portfolio/fan-work/fan-covers'],
      ['Alpha', 'https://kettlebird.com/portfolio/alpha'],
    ]);
  });
  it('leaves out what isn\'t given', () => {
    const [art, trail] = pieceData(SITE, model('c', items.map((i) => (i._id === 'c' ? { ...i, date: undefined } : i))))['@graph'];
    for (const key of ['dateCreated', 'description', 'keywords']) expect(art).not.toHaveProperty(key);
    expect(trail.itemListElement).toHaveLength(3);
    const bare = pieceData(SITE, model('g', items.map((i) => (i._id === 'g' ? { ...i, image: undefined as never } : i))))['@graph'][0];
    expect(bare).not.toHaveProperty('image');
  });
  it('names each page\'s picture in the sitemap', () => {
    const picture = 'https://cdn.sanity.io/a.jpg?w=1200&auto=format';
    const xml = sitemapXml(SITE, ['/about', '/portfolio/alpha'], new Map([['/portfolio/alpha', picture]]));
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(xml).toContain('<url><loc>https://kettlebird.com/about</loc></url>');
    expect(xml).toContain('<url><loc>https://kettlebird.com/portfolio/alpha</loc><image:image><image:loc>https://cdn.sanity.io/a.jpg?w=1200&amp;auto=format</image:loc></image:image></url>');
    expect(sitemapXml(SITE, ['/about'])).not.toContain('image');
  });
});

describe('portfolio-piece-pages#AC-18 news and the feed', () => {
  it('links a piece to its page', () => {
    const post = (id: string) => ({ _id: id, _type: 'galleryItem', title: id, publishDate: '2026-01-01' }) as NewsPost;
    const hrefs = newsEntries([post('a'), post('unknown')], [], 20, [], new Map([['a', 'alpha']])).map((e) => e.href);
    expect(hrefs).toEqual(['/portfolio/alpha', '/portfolio']);
    expect(readFileSync('src/pages/news.astro', 'utf8')).toContain('pieceSlugs(');
  });
  it('links it from the feed too, where it keeps its identity', () => {
    const art = [{ id: 'a', title: 'Alpha', path: '/portfolio/alpha' }, { id: 'unknown', title: 'Unknown' }];
    const entries = feedEntries({ art, stories: [], comics: [] }, SITE);
    expect(entries.map((e) => [e.id, e.link])).toEqual([['a', 'https://kettlebird.com/portfolio/alpha'], ['unknown', 'https://kettlebird.com/portfolio']]);
    expect(rssXml(entries, SITE)).toContain('<guid isPermaLink="false">a</guid>');
    expect(readFileSync('src/pages/rss.xml.ts', 'utf8')).toContain('pieceSlugs(');
  });
});

describe('portfolio-piece-pages#AC-19 view on site', () => {
  it('opens the piece\'s page', () => {
    expect(viewOnSitePath({ _type: 'galleryItem', _updatedAt: '', slug: 'system-collapse-cover' })).toBe('/portfolio/system-collapse-cover');
    expect(viewOnSitePath({ _type: 'galleryItem', _updatedAt: '' })).toBe('/portfolio');
  });
});

describe('portfolio-piece-pages#AC-20 preview', () => {
  const source = fixtureSource({ key: FIXTURE_PREVIEW_KEY, published: FIXTURE_PUBLISHED, drafts: FIXTURE_DRAFTS });
  const load = (id: string, more = '') => loadPreview('galleryItem', id, new URL(`https://x.test/preview/galleryItem/${id}?sanity-preview-secret=${FIXTURE_PREVIEW_KEY}${more}`), source);

  it('has the switch, and names the page', () => {
    expect(PREVIEW_TEXT.showOpened).toBe('Show its page');
    const doc = { _id: 'p', _type: 'galleryItem', category: ['fanart'], image: { asset: {} } };
    expect(previewTarget(doc, { opened: true })).toEqual({ page: 'piece', name: "this piece's page" });
    expect(previewTarget(doc)).toEqual({ page: 'portfolio', name: 'the Portfolio', anchor: 'section-fanart' });
  });
  it('shows the page with the draft on it, its changed parts outlined on their own', async () => {
    const { model: shown, info } = (await load('piece-moon', '&opened=1'))!;
    expect(shown).toMatchObject({ page: 'piece', id: 'piece-moon' });
    expect(info.anchor).toBeUndefined();
    expect(info.outlined).toContainEqual({ field: 'title', selector: '[data-part="piece-title"]' });
    expect((await load('piece-moon'))!.model.page).toBe('portfolio');
  });
  it('knows the part that shows each field', () => {
    const at = (field: string) => partSelector('galleryItem', field, 'p', true);
    expect(['title', 'image', 'date', 'description', 'tags', 'category', 'subfolders', 'slug'].map(at)).toEqual([
      '[data-part="piece-title"]', '[data-part="piece-picture"]', '[data-part="piece-date"]', '[data-part="piece-description"]',
      '[data-part="piece-tags"]', '[data-part="piece-folder"]', '[data-part="piece-folder"]', undefined,
    ]);
    expect(partSelector('galleryItem', 'title', 'p')).toBe('[data-part="piece-p"]');
  });
});

describe('portfolio-piece-pages#AC-24 documents', () => {
  const read = (path: string) => readFileSync(path, 'utf8');
  it('the guides describe the page', () => {
    const fans = read('docs/user/viewing-artwork.md');
    for (const words of ['## Look at a piece', '## Share a piece', '**Back to Portfolio**', '**More from**', '**Copy this link:**']) expect(fans).toContain(words);
    expect(fans).not.toMatch(/opens in a window|piece's window/);
    const star = read('docs/user/editing-your-site.md');
    for (const words of [FIELDS.galleryItem.title.help, ...Object.values(PIECE_ADDRESS_MESSAGES)]) expect(star).toContain(words);
    expect(read('docs/user/going-live.md')).toContain('- a piece of art: its own page;');
    for (const path of ['docs/user/previewing.md', 'docs/tutorials/previewing.md']) {
      expect(read(path), path).toContain('**Show its page**');
      expect(read(path), path).not.toContain('Show it opened');
    }
  });
  it('the older requirement and designs say what took the dialog\'s place', () => {
    expect(read('docs/product/requirements/portfolio.md')).toMatch(/REQ-portfolio-4[^#]*Retired[^#]*REQ-portfolio-5/);
    for (const name of ['portfolio-full-screen', 'portfolio-folders', 'preview']) expect(read(`docs/design/${name}.md`), name).toContain('design-portfolio-piece-pages');
  });
});
