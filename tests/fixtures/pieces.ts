// The Portfolio's pieces and subfolders for the pages the fixture build makes for each (KETTLEBIRD_FIXTURES=1):
// the published pieces of drafts.ts, with Crooked Moon published too, and more words on two of them.
// /portfolio itself stays empty in the fixture build. Spec: docs/specs/portfolio-piece-pages.md.
import type { Subfolder } from '../../src/lib/portfolio/folders';
import type { RawDoc } from '../../src/lib/preview/targets';
import type { GalleryItem } from '../../src/lib/queries';
import { FIXTURE_DRAFTS, FIXTURE_PUBLISHED } from './drafts';

const MORE: Record<string, Record<string, unknown>> = {
  'piece-cover1': { description: 'The harbour at first light.\nInk, then colour.', tags: ['harbour', 'gulls'], altText: 'Boats at a quay before sunrise.' },
  // An address of its own, kept though the title would make another (AC-3).
  'piece-wide': { slug: { current: 'shopfront-at-dusk' } },
};

const moon = FIXTURE_DRAFTS.find((d) => d._id === 'drafts.piece-moon')!;
const docs: RawDoc[] = [...FIXTURE_PUBLISHED, { ...moon, _id: 'piece-moon' }];

export const FIXTURE_PIECES = docs
  .filter((d) => d._type === 'galleryItem')
  .map((d) => ({
    ...d,
    ...MORE[d._id],
    subfolders: ((d.subfolders as { _ref: string }[] | undefined) ?? []).map((s) => s._ref),
  })) as unknown as GalleryItem[];

export const FIXTURE_SUBFOLDERS = docs.filter((d) => d._type === 'portfolioSubfolder') as unknown as Subfolder[];
