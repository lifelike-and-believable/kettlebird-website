// Loads what a preview page shows: published content, with this item's draft in place of its
// published version (and, for a chapter of a never-published series, the series' draft too).
// From Sanity with the preview token, or from tests/fixtures/drafts.ts in the fixture build.
// Spec: docs/specs/content-editing-preview.md (AC-3, AC-4, AC-5, AC-8, AC-10).
import { createClient, type SanityClient } from '@sanity/client';
import { validatePreviewUrl } from '@sanity/preview-url-secret';
import type { TypeCard } from '../../components/settings/CommissionsContent.astro';
import { commissionTypeCards } from '../commission-cards';
import { readerPages, type ComicSeries, type ReaderPage } from '../comics/model';
import { fromSanity, type SanitySeries } from '../comics/source';
import type { CommissionType, GalleryItem, Product } from '../queries';
import { FOLDERS, type Subfolder } from '../portfolio/folders';
import type { Story, StoryChapter } from '../stories/model';
import { fromSanity as storyFromSanity, type SanityStory } from '../stories/source';
import { readSettings, type RawSettings, type Settings } from '../site-settings';
import { picture } from '../site-settings-source';
import { overlay, previewChanges, type PreviewChanges } from './changes';
import { partSelector } from './parts';
import { isPreviewKind, PORTFOLIO_SECTION_TITLES, previewTarget, type PreviewKind, type RawDoc } from './targets';

export interface PreviewInfo {
  /** "the Commissions page", for "Preview of …". */
  name: string;
  /** Lines for the yellow line. */
  notes: string[];
  /** The element to scroll to, if not the top. */
  anchor?: string;
  /** Changed fields and the selector of the part that shows each. */
  outlined: { field: string; selector: string }[];
  /** Shown instead of the page when it can't be shown. */
  message?: string;
}

export type PreviewModel =
  | { page: 'commissions'; settings: Settings; types: TypeCard[] }
  | { page: 'about'; settings: Settings }
  | { page: 'home'; settings: Settings }
  | { page: 'series'; series: ComicSeries }
  | { page: 'reader'; entry: ReaderPage }
  | { page: 'portfolio'; items: GalleryItem[]; subfolders: Subfolder[]; focusId: string; openSubfolder?: string }
  | { page: 'piece'; items: GalleryItem[]; subfolders: Subfolder[]; id: string }
  | { page: 'writing'; stories: Story[] }
  | { page: 'story'; story: Story }
  | { page: 'chapter'; story: Story; chapter: StoryChapter }
  | { page: 'shop'; products: Product[] }
  | { page: 'message' };

/** Where the preview gets its documents. */
export interface PreviewSource {
  isValid(url: URL): Promise<boolean>;
  /** The published document, if there is one. */
  published(id: string): Promise<RawDoc | undefined>;
  /** The draft (drafts.<id>), if there is one. */
  draft(id: string): Promise<RawDoc | undefined>;
  /** Every published document of these types. */
  publishedOfType(types: string[]): Promise<RawDoc[]>;
  /** A series' published chapters, with their pages' sizes. */
  chapters(seriesId: string): Promise<RawDoc[]>;
  /** A story's published chapters. */
  storyChapters(storyId: string): Promise<RawDoc[]>;
}

const SETTINGS_TYPES = ['commissionSettings', 'aboutPage', 'homePage', 'contactSettings'];
const ref = (value: unknown) => (value as { _ref?: string } | undefined)?._ref;

/** A piece as the portfolio reads it: its subfolders as ids, as the site's query gives them. */
const pieceFrom = (doc: RawDoc): GalleryItem =>
  ({ ...doc, subfolders: (Array.isArray(doc.subfolders) ? doc.subfolders : []).map(ref).filter(Boolean) }) as unknown as GalleryItem;

function settingsFrom(docs: RawDoc[]): Settings {
  const raw: RawSettings = Object.fromEntries(docs.map((d) => [d._type, d]));
  return readSettings(raw, picture);
}

function outlinedParts(kind: PreviewKind, id: string, changes: PreviewChanges, opened: boolean): PreviewInfo['outlined'] {
  return changes.outlined.flatMap((field) => {
    const selector = partSelector(kind, field, id, opened);
    return selector ? [{ field, selector }] : [];
  });
}

const hasText = (doc: RawDoc) => Array.isArray(doc.content) && doc.content.length > 0;

/** A story in the site's model, with these chapters (story-reader-pages AC-12). */
function storyFrom(story: RawDoc, chapters: RawDoc[]): Story {
  return storyFromSanity({ ...story, chapters: [...chapters].sort((a, b) => Number(a.number ?? 0) - Number(b.number ?? 0)) } as unknown as SanityStory);
}

function seriesFrom(series: RawDoc, chapters: RawDoc[]): ComicSeries {
  const raw = { ...series, chapters: [...chapters].sort((a, b) => Number(a.number ?? 0) - Number(b.number ?? 0)) };
  return fromSanity(raw as unknown as SanitySeries);
}

/** The preview for /preview/<kind>/<id>, or undefined for Page not found. */
export async function loadPreview(
  kind: string,
  id: string,
  url: URL,
  source: PreviewSource,
): Promise<{ model: PreviewModel; info: PreviewInfo } | undefined> {
  if (!isPreviewKind(kind) || !(await source.isValid(url))) return undefined;
  const [published, draft] = await Promise.all([source.published(id), source.draft(id)]);
  const current = draft ?? published;
  if (!current || current._type !== kind) return undefined;
  const item: RawDoc = { ...current, _id: id };

  const page = Number(url.searchParams.get('page')) || undefined;
  const opened = url.searchParams.get('opened') === '1';
  let context: Parameters<typeof previewChanges>[2] = {};
  let series: RawDoc | undefined;
  let story: RawDoc | undefined;
  let storyChapters: RawDoc[] = [];
  if (kind === 'writtenWork') storyChapters = await source.storyChapters(id);
  if (kind === 'storyChapter') {
    const storyId = ref(item.story);
    if (storyId) {
      const [pubStory, draftStory] = await Promise.all([source.published(storyId), source.draft(storyId)]);
      // The story's draft when it has never been published, as for comic chapters.
      story = pubStory ?? (draftStory && { ...draftStory, _id: storyId });
      if (!pubStory && draftStory) context = { ...context, storyUnpublished: true };
      if (story) storyChapters = await source.storyChapters(storyId);
    }
  }
  if (kind === 'comicChapter') {
    const seriesId = ref(item.series);
    if (seriesId) {
      const [pubSeries, draftSeries] = await Promise.all([source.published(seriesId), source.draft(seriesId)]);
      series = pubSeries ?? (draftSeries && { ...draftSeries, _id: seriesId });
      if (!pubSeries && draftSeries) context = { ...context, seriesUnpublished: true };
      // How it reads as it is now, unpublished changes included (comic-reader-comic-settings AC-8).
      // And how pages fit on a computer (comic-reader-page-size AC-22).
      if (series && draftSeries) {
        series = { ...series, twoUp: draftSeries.twoUp, pageFlip: draftSeries.pageFlip, pageSize: draftSeries.pageSize, largestPageWidth: draftSeries.largestPageWidth };
      }
    }
  }
  const changes0 = previewChanges(published, { ...item, _id: draft?._id ?? id });
  const target = previewTarget(item, {
    series, page, opened, firstChanged: changes0.outlined[0], story, storyHasChapters: storyChapters.some(hasText),
  });
  const base = { name: target.name, anchor: target.anchor };
  if (target.message) {
    return { model: { page: 'message' }, info: { ...base, notes: [], outlined: [], message: target.message } };
  }

  let model: PreviewModel;
  switch (kind) {
    case 'commissionSettings':
    case 'aboutPage':
    case 'homePage':
    case 'contactSettings':
    case 'commissionType': {
      const docs = await source.publishedOfType(kind === 'commissionType' ? [...SETTINGS_TYPES, 'commissionType'] : SETTINGS_TYPES);
      const all = overlay(docs, item);
      const settings = settingsFrom(all.filter((d) => SETTINGS_TYPES.includes(d._type)));
      if (target.page === 'commissions') {
        const types = all.filter((d) => d._type === 'commissionType') as unknown as CommissionType[];
        types.sort((a, b) => Number((a as unknown as RawDoc).order ?? 0) - Number((b as unknown as RawDoc).order ?? 0));
        model = { page: 'commissions', settings, types: commissionTypeCards(types) };
      } else model = { page: target.page as 'about' | 'home', settings };
      break;
    }
    case 'comicSeries':
      model = { page: 'series', series: seriesFrom(item, await source.chapters(id)) };
      break;
    case 'comicChapter': {
      const chapters = overlay(await source.chapters(series!._id), item);
      const others = chapters.filter((c) => c._id !== id && c.number === item.number);
      if (others.length) context = { ...context, duplicateNumber: Number(item.number) };
      const comic = seriesFrom(series!, chapters);
      const entries = readerPages(comic).filter((e) => e.chapter.number === item.number);
      const pageNumber = Math.min(Math.max(page ?? 1, 1), entries.length);
      model = { page: 'reader', entry: entries[pageNumber - 1] };
      break;
    }
    case 'galleryItem':
    case 'portfolioSubfolder': {
      // portfolio-folders AC-23: the pieces and subfolders, this item's draft in place.
      const docs = overlay(await source.publishedOfType(['galleryItem', 'portfolioSubfolder']), item);
      const items = docs.filter((d) => d._type === 'galleryItem').map(pieceFrom);
      const subfolders = docs.filter((d) => d._type === 'portfolioSubfolder') as unknown as Subfolder[];
      if (kind === 'portfolioSubfolder') {
        model = { page: 'portfolio', items, subfolders, focusId: id, openSubfolder: id };
        break;
      }
      const sections = ((item.category as string[] | undefined) ?? []).slice(1);
      context = { ...context, otherSections: sections.map((s) => PORTFOLIO_SECTION_TITLES[s] ?? s) };
      if (opened) {
        model = { page: 'piece', items, subfolders, id };
        break;
      }
      // A piece in a subfolder opens it, in the first of its sections that has one.
      const piece = items.find((i) => i._id === id);
      const holding = FOLDERS.filter((f) => piece?.category?.includes(f.value))
        .map((f) => subfolders.find((s) => s.section === f.value && piece?.subfolders?.includes(s._id)))
        .find(Boolean);
      model = { page: 'portfolio', items, subfolders, focusId: id, openSubfolder: holding?._id };
      break;
    }
    case 'writtenWork': {
      if (target.page === 'story') {
        model = { page: 'story', story: storyFrom(item, storyChapters) };
        break;
      }
      const [stories, chapters] = await Promise.all([source.publishedOfType(['writtenWork']), source.publishedOfType(['storyChapter'])]);
      model = { page: 'writing', stories: overlay(stories, item).map((s) => storyFrom(s, chapters.filter((c) => ref(c.story) === s._id))) };
      break;
    }
    case 'storyChapter': {
      const shown = storyFrom(story!, overlay(storyChapters, item));
      const chapter = shown.chapters.find((c) => c.number === item.number)!;
      model = { page: 'chapter', story: shown, chapter };
      break;
    }
    case 'product':
      model = { page: 'shop', products: overlay(await source.publishedOfType(['product']), item) as unknown as Product[] };
      break;
  }
  const changes = previewChanges(published, { ...item, _id: draft?._id ?? id }, context);
  return { model: model!, info: { ...base, notes: changes.notes, outlined: outlinedParts(kind, id, changes, opened) } };
}

// ── Sanity ─────────────────────────────────────────────────────────────────

const NOT_DRAFT = '!(_id in path("drafts.**"))';
const PAGE_PROJECTION = 'pages[]{ _key, asset, altText, "dimensions": asset->metadata.dimensions }';
const COVER_PROJECTION = 'coverImage{ asset, hotspot, "dimensions": asset->metadata.dimensions }';
// Pictures from Word documents with their sizes, as the site's stories query reads them (story-import-word AC-21).
const STORY_TEXT_PROJECTION = 'content[]{ ..., _type == "storyPicture" => { _key, _type, alt, decorative, image, "dimensions": image.asset->metadata.dimensions } }';
const project = (type: string | undefined) =>
  type === 'comicChapter'
    ? `{ ..., "pages": ${PAGE_PROJECTION} }`
    : type === 'writtenWork'
      ? `{ ..., "coverImage": ${COVER_PROJECTION}, ${STORY_TEXT_PROJECTION} }`
      : type === 'comicSeries'
        ? `{ ..., "coverImage": ${COVER_PROJECTION} }`
        : type === 'storyChapter'
          ? `{ ..., ${STORY_TEXT_PROJECTION} }`
          : '';

/** Reads with the preview token. Called only when a preview is requested, never at build time. */
export function sanitySource(token: string, projectId: string, dataset: string): PreviewSource {
  const client: SanityClient = createClient({ projectId, dataset, apiVersion: '2024-01-01', useCdn: false, token, perspective: 'raw' });
  const one = async (docId: string) => {
    const type = await client.fetch<string | null>('*[_id == $docId][0]._type', { docId });
    if (!type) return undefined;
    return (await client.fetch<RawDoc | null>(`*[_id == $docId][0]${project(type)}`, { docId })) ?? undefined;
  };
  return {
    isValid: async (url) => (await validatePreviewUrl(client, url.toString())).isValid,
    published: (id) => one(id),
    draft: (id) => one(`drafts.${id}`),
    publishedOfType: (types) => client.fetch<RawDoc[]>(`*[_type in $types && ${NOT_DRAFT}]`, { types }),
    chapters: (seriesId) =>
      client.fetch<RawDoc[]>(
        `*[_type == "comicChapter" && series._ref == $seriesId && ${NOT_DRAFT}] | order(number asc) { ..., "pages": ${PAGE_PROJECTION} }`,
        { seriesId },
      ),
    storyChapters: (storyId) =>
      client.fetch<RawDoc[]>(`*[_type == "storyChapter" && story._ref == $storyId && ${NOT_DRAFT}] | order(number asc) { ..., ${STORY_TEXT_PROJECTION} }`, { storyId }),
  };
}

// ── Fixtures ───────────────────────────────────────────────────────────────

/** The fixture build's documents (tests/fixtures/drafts.ts), with a fixed key. */
export function fixtureSource(fixtures: { key: string; published: RawDoc[]; drafts: RawDoc[] }): PreviewSource {
  const byId = (docs: RawDoc[], docId: string) => docs.find((d) => d._id === docId);
  return {
    isValid: async (url) => url.searchParams.get('sanity-preview-secret') === fixtures.key,
    published: async (id) => byId(fixtures.published, id),
    draft: async (id) => byId(fixtures.drafts, `drafts.${id}`),
    publishedOfType: async (types) => fixtures.published.filter((d) => types.includes(d._type)),
    chapters: async (seriesId) => {
      // Fixture series carry their published chapters inline; drafts of chapters are documents.
      const series = byId(fixtures.published, seriesId) ?? byId(fixtures.drafts, `drafts.${seriesId}`);
      const inline = ((series?.chapters as RawDoc[] | undefined) ?? []).map((c, i) => ({ ...c, _id: `${seriesId}-chapter-${i}`, _type: 'comicChapter' }));
      return inline;
    },
    storyChapters: async (storyId) => fixtures.published.filter((d) => d._type === 'storyChapter' && ref(d.story) === storyId),
  };
}
