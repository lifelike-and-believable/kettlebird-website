// @vitest-environment jsdom
// The RSS feed, and comics in the News list. Criteria: docs/specs/rss-feed.md.
import { describe, expect, it } from 'vitest';
import { comicEntries } from '../../src/lib/comics/sharing';
import type { ComicSeries } from '../../src/lib/comics/model';
import { fromSanity as comicFromSanity } from '../../src/lib/comics/source';
import { feedEntries, rssXml, type FeedArt } from '../../src/lib/feed';
import type { NewsPost } from '../../src/lib/queries';
import type { Story } from '../../src/lib/stories/model';
import { newsEntries } from '../../src/lib/stories/sharing';
import { fromSanity as storyFromSanity } from '../../src/lib/stories/source';
import { FIXTURE_SERIES } from '../fixtures/comics';

const SITE = 'https://kettlebird.com/';
const image = (src: string) => ({ src, width: 500, height: 700 });
const page = { image: image('https://cdn/page.jpg') };
const text = [{ _type: 'block', children: [{ _type: 'span', text: 'Once.' }] }];

const art = (over: Partial<FeedArt> = {}): FeedArt => ({ id: 'art-1', title: 'Moon', added: '2026-11-08T21:00:00Z', date: '2026-08-31', image: 'https://cdn/moon.jpg', ...over });
const story = (over: Partial<Story> = {}): Story => ({ id: 'story-1', slug: 'the-long-road', title: 'The Long Road', genres: [], mature: false, text, chapters: [], ...over });
const comic = (over: Partial<ComicSeries> = {}): ComicSeries => ({
  slug: 'kettle-tales',
  title: 'Kettle Tales',
  description: 'A fox and a kettle.',
  cover: image('https://cdn/cover.jpg'),
  chapters: [
    { id: 'c2', added: '2026-12-02T10:00:00Z', number: 2, title: 'The Long Road', pages: [page] },
    { id: 'c1', added: '2026-12-01T10:00:00Z', number: 1, title: 'The Kettle', pages: [page] },
  ],
  ...over,
});
const entries = (given: { art?: FeedArt[]; stories?: Story[]; comics?: ComicSeries[] }, limit?: number) => feedEntries({ art: [], stories: [], comics: [], ...given }, SITE, limit);

describe('rss-feed#AC-6 comic entries', () => {
  const titles = (series: ComicSeries) => comicEntries([series]).map((e) => e.title);

  it('names the comic and the chapter, with the description on the first chapter only', () => {
    expect(comicEntries([comic()]).map((e) => [e.id, e.title, e.path, e.description, e.added])).toEqual([
      ['c1', 'Kettle Tales · Chapter 1: The Kettle', '/comics/kettle-tales/1/1', 'A fox and a kettle.', '2026-12-01T10:00:00Z'],
      ['c2', 'Kettle Tales · Chapter 2: The Long Road', '/comics/kettle-tales/2/1', undefined, '2026-12-02T10:00:00Z'],
    ]);
  });

  it('goes by the comic\'s title alone when its only chapter has no title or the comic\'s own', () => {
    const only = (title?: string) => comic({ title: "A Fool's Errand", chapters: [{ id: 'c', added: '2026-12-01T10:00:00Z', number: 1, title, pages: [page] }] });
    expect(titles(only())).toEqual(["A Fool's Errand"]);
    expect(titles(only(" A fool's errand "))).toEqual(["A Fool's Errand"]);
    expect(titles(only('Lament'))).toEqual(["A Fool's Errand · Chapter 1: Lament"]);
    // With a second chapter, the first is a chapter like any other.
    const two = comic({ chapters: comic().chapters.map((c) => (c.number === 1 ? { ...c, title: 'Kettle Tales' } : c)) });
    expect(titles(two)[0]).toBe('Kettle Tales · Chapter 1: Kettle Tales');
  });

  it('leaves out chapters without pages, comics without an address, and chapters with no id or time', () => {
    const [two, one] = comic().chapters;
    expect(titles(comic({ chapters: [two, { ...one, pages: [] }] }))).toHaveLength(1);
    expect(titles(comic({ slug: undefined }))).toEqual([]);
    expect(titles(comic({ chapters: [{ ...one, id: undefined }, { ...two, added: undefined }] }))).toEqual([]);
  });
});

describe('rss-feed#AC-2 entries', () => {
  it('gives each kind its title, link, picture and words', () => {
    const got = entries({
      art: [art({ description: 'A moon.\nOver a hill.', alt: ' The moon ' })],
      stories: [story({ added: '2026-10-01T00:00:00Z', date: '2026-10-01', description: 'A fox walks home.', cover: image('https://cdn/road.jpg'), text: [], chapters: [{ number: 1, date: '2026-10-01', text }, { id: 'ch3', number: 3, date: '2026-11-01', text }] })],
      comics: [comic()],
    });
    expect(got.map((e) => [e.id, e.kind, e.title, e.link, e.image?.src, e.image?.alt, e.words])).toEqual([
      ['c2', 'Comics', 'Kettle Tales · Chapter 2: The Long Road', 'https://kettlebird.com/comics/kettle-tales/2/1', 'https://cdn/cover.jpg', 'Cover of Kettle Tales', []],
      ['c1', 'Comics', 'Kettle Tales · Chapter 1: The Kettle', 'https://kettlebird.com/comics/kettle-tales/1/1', 'https://cdn/cover.jpg', 'Cover of Kettle Tales', ['A fox and a kettle.']],
      ['art-1', 'Art', 'Moon', 'https://kettlebird.com/portfolio', 'https://cdn/moon.jpg', 'The moon', ['A moon.\nOver a hill.']],
      ['ch3', 'Writing', 'The Long Road · Chapter 3', 'https://kettlebird.com/writing/the-long-road/3', 'https://cdn/road.jpg', 'Cover of The Long Road', []],
      ['story-1', 'Writing', 'The Long Road', 'https://kettlebird.com/writing/the-long-road', 'https://cdn/road.jpg', 'Cover of The Long Road', ['A fox walks home.']],
    ]);
  });

  it('sends a story without a page to its link, else the Writing page', () => {
    expect(entries({ stories: [story({ text: [], link: 'https://archiveofourown.org/works/1' })] })[0].link).toBe('https://archiveofourown.org/works/1');
    expect(entries({ stories: [story({ text: [] })] })[0].link).toBe('https://kettlebird.com/writing');
  });

  it('uses the title for a piece without alt text, and leaves out a picture without a web address', () => {
    expect(entries({ art: [art({ alt: '  ' })] })[0].image?.alt).toBe('Moon');
    expect(entries({ art: [art({ image: undefined })] })[0].image).toBeUndefined();
    expect(entries({ comics: [comic({ cover: image('data:image/svg+xml;utf8,x') })] })[0].image).toBeUndefined();
  });

  it('keeps the 20 newest', () => {
    const many = Array.from({ length: 25 }, (_, i) => art({ id: `a${i}`, added: `2026-11-${String(i + 1).padStart(2, '0')}T00:00:00Z` }));
    const got = entries({ art: many });
    expect(got).toHaveLength(20);
    expect(got[0].id).toBe('a24');
    expect(entries({ art: many }, 3)).toHaveLength(3);
  });
});

describe('rss-feed#AC-3 identity', () => {
  it('stays the same when the title, date and address change', () => {
    const before = [...entries({ art: [art()] }), ...entries({ stories: [story()] }), ...entries({ comics: [comic()] })].map((e) => e.id);
    const renamed = comic({ slug: 'kt', title: 'KT' });
    const after = [...entries({ art: [art({ title: 'Sun', date: '2027-01-01' })] }), ...entries({ stories: [story({ slug: 'road', title: 'Road' })] }), ...entries({ comics: [renamed] })].map((e) => e.id);
    expect(after).toEqual(before);
  });

  it('comes from Sanity for stories\' and comics\' chapters', () => {
    const raw = storyFromSanity({ _id: 's', _createdAt: '2026-11-01T00:00:00Z', title: 'S', chapters: [{ _id: 'sc', number: 1 }] });
    expect([raw.added, raw.chapters[0].id]).toEqual(['2026-11-01T00:00:00Z', 'sc']);
    const series = comicFromSanity({ title: 'C', chapters: [{ _id: 'cc', _createdAt: '2026-11-02T00:00:00Z', number: 1 }] });
    expect(series.chapters[0]).toMatchObject({ id: 'cc', added: '2026-11-02T00:00:00Z' });
  });

  it('tells a story\'s chapters apart without their ids', () => {
    const got = entries({ stories: [story({ date: '2026-10-01', chapters: [{ number: 2, date: '2026-11-01', text }] })] });
    expect(got.map((e) => e.id)).toEqual(['story-1/2', 'story-1']);
  });
});

describe('rss-feed#AC-4 dates', () => {
  const date = (e: FeedArt) => entries({ art: [e] })[0].date?.toISOString();

  it('is the later of its own date, at noon, and when it was added', () => {
    expect(date(art({ date: '2026-08-31', added: '2026-11-08T21:00:00Z' }))).toBe('2026-11-08T21:00:00.000Z');
    expect(date(art({ date: '2026-12-25', added: '2026-11-08T21:00:00Z' }))).toBe('2026-12-25T12:00:00.000Z');
    expect(date(art({ date: undefined }))).toBe('2026-11-08T21:00:00.000Z');
    expect(date(art({ date: undefined, added: undefined }))).toBeUndefined();
    expect(date(art({ date: 'soon', added: undefined }))).toBeUndefined();
  });

  it('puts work with no date at all last', () => {
    expect(entries({ art: [art({ id: 'none', date: undefined, added: undefined }), art()] }).map((e) => e.id)).toEqual(['art-1', 'none']);
  });
});

describe('rss-feed#AC-5 mature', () => {
  it('starts a ticked story\'s entry and its chapters\' with the line', () => {
    const ticked = story({ mature: true, date: '2026-10-01', description: 'Night.', chapters: [{ number: 2, date: '2026-11-01', text }] });
    const line = 'This story has mature or explicit content.';
    expect(entries({ stories: [ticked] }).map((e) => e.words)).toEqual([[line], [line, 'Night.']]);
  });
});

describe('rss-feed#AC-1 AC-9 the file', () => {
  it('is RSS 2.0 with its own address, and no entries when there\'s nothing', () => {
    expect(rssXml([], SITE)).toBe(
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n' +
        '<title>Kettlebird Creations</title>\n' +
        '<link>https://kettlebird.com/</link>\n' +
        '<description>New art, comics and stories by Star Goldberg.</description>\n' +
        '<language>en</language>\n' +
        '<atom:link href="https://kettlebird.com/rss.xml" rel="self" type="application/rss+xml"/>\n' +
        '</channel>\n</rss>\n',
    );
  });

  it('writes an entry, with its HTML escaped inside the XML', () => {
    const xml = rssXml(entries({ art: [art({ title: 'Rock & <Roll>', alt: 'A "rock"', image: 'https://cdn/m.jpg?w=1&h=2', description: 'One\u000b & two\n\nThree' })] }), SITE);
    expect(xml).toContain(
      '<item>\n<title>Rock &amp; &lt;Roll&gt;</title>\n' +
        '<link>https://kettlebird.com/portfolio</link>\n' +
        '<guid isPermaLink="false">art-1</guid>\n' +
        '<pubDate>Sun, 08 Nov 2026 21:00:00 GMT</pubDate>\n' +
        '<category>Art</category>\n' +
        '<description>&lt;p&gt;&lt;img src="https://cdn/m.jpg?w=1&amp;amp;h=2" alt="A &amp;quot;rock&amp;quot;"&gt;&lt;/p&gt;&lt;p&gt;One &amp;amp; two&lt;br&gt;&lt;br&gt;Three&lt;/p&gt;</description>\n' +
        '</item>\n',
    );
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    expect(doc.querySelector('parsererror')).toBeNull();
    expect(doc.querySelector('item > title')?.textContent).toBe('Rock & <Roll>');
  });

  it('leaves out the date and the words when there are none', () => {
    const xml = rssXml(entries({ art: [art({ date: undefined, added: undefined, image: undefined })] }), SITE);
    expect(xml).not.toMatch(/pubDate|<description><\/description>/);
    expect(xml.match(/<description>/g)).toHaveLength(1);
  });
});

describe('rss-feed#AC-8 news', () => {
  const post = { _id: 'art-1', _type: 'galleryItem', title: 'Moon', slug: { current: '' }, publishDate: '2026-12-01' } as NewsPost;

  it('lists comic chapters among the rest, by the day they were added', () => {
    expect(newsEntries([post], [], 20, [comic()]).map((e) => [e.kind, e.href, e.date])).toEqual([
      ['comic', '/comics/kettle-tales/2/1', '2026-12-02'],
      ['post', '/portfolio', '2026-12-01'],
      ['comic', '/comics/kettle-tales/1/1', '2026-12-01'],
    ]);
    expect(newsEntries([post], [], 1, [comic()])).toHaveLength(1);
  });

  it('has the fixtures\' chapters, but not the one without pages', () => {
    const titles = newsEntries([], [], 20, FIXTURE_SERIES).map((e) => (e.kind === 'comic' ? e.title : ''));
    expect(titles).toEqual(['Kettle Tales · Chapter 4: Homeward', 'Kettle Tales · Chapter 2: The Long Road', 'Kettle Tales · Chapter 1: The Kettle']);
  });
});
