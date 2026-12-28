// The site's RSS feed: which work is in it, each entry's date and lasting identity, and the file itself.
// Design: docs/design/rss-feed.md. Spec: docs/specs/rss-feed.md. Pure; src/pages/rss.xml.ts loads the content.
import type { ComicSeries } from './comics/model';
import { absoluteUrl, comicEntries } from './comics/sharing';
import { hasPage, MATURE_LINE, storyPath, type Story } from './stories/model';
import { newsEntries } from './stories/sharing';
import { textLines } from './text';

export const FEED_PATH = '/rss.xml';
export const FEED_TITLE = 'Kettlebird Creations';
const LIMIT = 20;

/** A piece of art as the feed uses it. */
export interface FeedArt {
  id: string;
  title: string;
  /** Its page (docs/specs/portfolio-piece-pages.md AC-18); without one, it leads to the Portfolio. */
  path?: string;
  /** When it was added in the editor, an ISO time. */
  added?: string;
  /** Star's own date for it, YYYY-MM-DD. */
  date?: string;
  image?: string;
  alt?: string;
  description?: string;
}

export interface FeedEntry {
  /** The item's Sanity id. It must never change, or feed readers show old work as new (AC-3). */
  id: string;
  kind: 'Art' | 'Writing' | 'Comics';
  title: string;
  link: string;
  image?: { src: string; alt: string };
  /** Its paragraphs. */
  words: string[];
  date?: Date;
}

/** AC-4: the later of its own date, at noon UTC, and when it was added. */
function entryDate(own: string | undefined, added: string | undefined): Date | undefined {
  const times = [own && Date.parse(`${own}T12:00:00Z`), added && Date.parse(added)].filter((t): t is number => typeof t === 'number' && !Number.isNaN(t));
  return times.length > 0 ? new Date(Math.max(...times)) : undefined;
}

/** Only a picture a feed reader can fetch. */
const picture = (src: string | undefined, alt: string) => (src && /^https?:/.test(src) ? { src, alt } : undefined);
const given = (...words: (string | undefined)[]) => words.filter((w): w is string => Boolean(w?.trim()));

/** AC-2: the newest work of every kind, newest first; undated work last. */
export function feedEntries(content: { art: FeedArt[]; stories: Story[]; comics: ComicSeries[] }, site: string, limit = LIMIT): FeedEntry[] {
  const art = content.art.map((piece): FeedEntry => ({
    id: piece.id,
    kind: 'Art',
    title: piece.title,
    link: absoluteUrl(site, piece.path ?? '/portfolio'),
    image: picture(piece.image, piece.alt?.trim() || piece.title),
    words: given(piece.description),
    date: entryDate(piece.date, piece.added),
  }));

  const about = (story: Story) => ({ kind: 'Writing' as const, image: picture(story.cover?.src, `Cover of ${story.title}`) });
  const warning = (story: Story) => (story.mature ? MATURE_LINE : undefined);
  const stories = content.stories.map((story): FeedEntry => ({
    ...about(story),
    id: story.id,
    title: story.title,
    link: absoluteUrl(site, hasPage(story) ? storyPath(story.slug!) : story.link || '/writing'),
    words: given(warning(story), story.description),
    date: entryDate(story.date, story.added),
  }));
  // The chapters News lists on their own, by its rule.
  const chapters = newsEntries([], content.stories, Infinity).flatMap((entry): FeedEntry[] =>
    entry.kind === 'chapter'
      ? [{
          ...about(entry.story),
          id: entry.chapter.id ?? `${entry.story.id}/${entry.chapter.number}`,
          title: entry.title,
          link: absoluteUrl(site, entry.href),
          words: given(warning(entry.story)),
          date: entryDate(entry.date, undefined),
        }]
      : [],
  );

  const comics = comicEntries(content.comics).map((entry): FeedEntry => ({
    id: entry.id,
    kind: 'Comics',
    title: entry.title,
    link: absoluteUrl(site, entry.path),
    image: picture(entry.series.cover?.src, `Cover of ${entry.series.title}`),
    words: given(entry.description),
    date: entryDate(undefined, entry.added),
  }));

  const time = (entry: FeedEntry) => entry.date?.getTime() ?? 0;
  return [...art, ...stories, ...chapters, ...comics].sort((a, b) => time(b) - time(a)).slice(0, limit);
}

/** Text for XML or HTML: escaped, without the control characters XML forbids (Word leaves some in pasted text). */
function escaped(text: string): string {
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
const attribute = (text: string) => escaped(text).replace(/"/g, '&quot;');

function entryHtml({ image, words }: FeedEntry): string {
  const img = image ? `<p><img src="${attribute(image.src)}" alt="${attribute(image.alt)}"></p>` : '';
  return img + words.map((text) => `<p>${textLines(text).map(escaped).join('<br>')}</p>`).join('');
}

function item(entry: FeedEntry): string {
  const html = entryHtml(entry);
  return [
    '<item>',
    `<title>${escaped(entry.title)}</title>`,
    `<link>${escaped(entry.link)}</link>`,
    `<guid isPermaLink="false">${escaped(entry.id)}</guid>`,
    ...(entry.date ? [`<pubDate>${entry.date.toUTCString()}</pubDate>`] : []),
    `<category>${entry.kind}</category>`,
    ...(html ? [`<description>${escaped(html)}</description>`] : []),
    '</item>\n',
  ].join('\n');
}

/** AC-1: the file. */
export function rssXml(entries: FeedEntry[], site: string): string {
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n<channel>\n' +
    `<title>${FEED_TITLE}</title>\n` +
    `<link>${escaped(absoluteUrl(site, '/'))}</link>\n` +
    '<description>New art, comics and stories by Star Goldberg.</description>\n' +
    '<language>en</language>\n' +
    `<atom:link href="${attribute(absoluteUrl(site, FEED_PATH))}" rel="self" type="application/rss+xml"/>\n` +
    entries.map(item).join('') +
    '</channel>\n</rss>\n'
  );
}
