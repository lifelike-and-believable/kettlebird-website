// Comic reader sharing and announcements: share titles, link previews, the series link on Page not
// found, what a screen reader hears when a page opens, and when focus returns to a control.
// Design: docs/design/comic-share-and-announce.md. Spec: docs/specs/comic-reader-share-and-announce.md.
// Pure functions only, like model.ts.
import {
  chapterLabel,
  endNote,
  pageCountOf,
  pagePath,
  readerPages,
  seriesPath,
  shortLocation,
  showsChapterList,
  visibleChapters,
  type ComicChapter,
  type ComicSeries,
  type ReaderPage,
} from './model';
import type { ControlKind } from './navigation';
import { oneLine } from '../text';

export interface LinkPreview {
  title: string;
  description: string;
  /** Absolute address of the picture. */
  image: string;
  /** Absolute canonical address of the page. */
  url: string;
}

/** A turn the reader remembers for the next page: which control, from which page, and when. */
export interface RememberedTurn {
  kind: ControlKind;
  from: string;
  at: number;
}

/** How the page was opened, as the browser's navigation timing reports it. */
export type NavigationKind = 'navigate' | 'reload' | 'back_forward' | 'prerender';

/** How long a remembered turn counts, in milliseconds. */
export const TURN_WINDOW_MS = 30_000;

/** The site card (site-search AC-6), used when a series or story has no cover. */
export const FALLBACK_IMAGE_PATH = '/assets/images/site-card.jpg';

export function absoluteUrl(site: string, path: string): string {
  return new URL(path, site).href;
}

/** "Kettle Tales · Chapter 2, page 4", or "One Shot · Page 4". */
export function shareTitle(entry: ReaderPage): string {
  return `${entry.series.title} · ${shortLocation(entry)}`;
}

/** "Chapter 2: The Long Road, page 4 of 12.", or "Page 4 of 12." */
export function placeLine(entry: ReaderPage): string {
  const of = `${entry.pageNumber} of ${entry.pageCount}${entry.page.spread ? ', two-page spread' : ''}.`;
  return showsChapterList(entry.series) ? `${chapterLabel(entry.chapter)}, page ${of}` : `Page ${of}`;
}

export const joined = (...parts: (string | undefined)[]) => parts.filter(Boolean).join(' ');

/** What a screen reader hears when a page opens. */
export function pageAnnouncement(entry: ReaderPage): string {
  const end = entry.isLast ? endNote(entry.series.status) : undefined;
  return joined(placeLine(entry), entry.page.altText?.trim(), end?.heading, end?.line);
}

const previewImage = (series: ComicSeries, site: string) => series.cover?.social ?? absoluteUrl(site, FALLBACK_IMAGE_PATH);

export function pagePreview(entry: ReaderPage, site: string): LinkPreview {
  return {
    title: shareTitle(entry),
    description: joined(placeLine(entry), entry.series.description && oneLine(entry.series.description)),
    image: previewImage(entry.series, site),
    url: absoluteUrl(site, entry.path),
  };
}

export function seriesPreview(series: ComicSeries, site: string): LinkPreview {
  return {
    title: series.title,
    description: series.description ? oneLine(series.description) : `${series.title}, a comic by Star Goldberg.`,
    image: previewImage(series, site),
    url: absoluteUrl(site, seriesPath(series.slug!)),
  };
}

/** A chapter as News and the RSS feed list it (docs/specs/rss-feed.md AC-6). */
export interface ComicEntry {
  id: string;
  series: ComicSeries;
  title: string;
  /** Its first page. */
  path: string;
  /** The series' description, on its first chapter only. */
  description?: string;
  /** When it was added in the editor, an ISO time. */
  added: string;
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** "Kettle Tales · Chapter 2: The Long Road", or the series alone when its one chapter has no name of its own. */
function chapterEntryTitle(series: ComicSeries, chapter: ComicChapter): string {
  const only = visibleChapters(series).length === 1;
  const unnamed = !chapter.title || sameName(chapter.title, series.title);
  return only && unnamed ? series.title : `${series.title} · ${chapterLabel(chapter)}`;
}

/** Every chapter a fan can open, in reading order within each series. */
export function comicEntries(all: ComicSeries[]): ComicEntry[] {
  return all.flatMap((series) => {
    const slug = series.slug;
    if (!slug) return [];
    return visibleChapters(series).flatMap((chapter, i) => {
      const { id, added } = chapter;
      if (!id || !added) return [];
      return [{ id, series, title: chapterEntryTitle(series, chapter), path: pagePath(slug, chapter.number, 1), description: i === 0 ? series.description : undefined, added }];
    });
  });
}

/** The series' newest page, for **Read the newest page**; only on ongoing series with more than one page. */
export function readNewestPath(series: ComicSeries): string | undefined {
  if (series.status !== 'ongoing' || pageCountOf(series) < 2) return undefined;
  return readerPages(series).at(-1)?.path;
}

/** On Page not found: the series an address belongs to, if it still exists. */
export function seriesForMissingPath(
  path: string,
  series: { slug: string; title: string }[],
): { title: string; path: string } | undefined {
  const slug = /^\/comics\/([^/]+)\/./.exec(path)?.[1];
  const found = series.find((s) => s.slug === slug);
  return found && { title: found.title, path: seriesPath(found.slug) };
}

/** Which control should get focus on this page, if the fan arrived by turning with it. */
export function focusAfterTurn(
  turn: RememberedTurn | undefined,
  now: { navigation: NavigationKind; referrerPath: string | undefined; time: number },
): ControlKind | undefined {
  if (!turn || now.navigation !== 'navigate' || now.referrerPath !== turn.from) return undefined;
  const age = now.time - turn.at;
  return age >= 0 && age <= TURN_WINDOW_MS ? turn.kind : undefined;
}

/** Whether this opening of the page is announced: not on a reload. */
export function announcesOnOpen(navigation: NavigationKind): boolean {
  return navigation !== 'reload';
}
