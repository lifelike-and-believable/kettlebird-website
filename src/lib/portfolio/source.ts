// The Portfolio's pieces and subfolders, for the pages built one for each of them. The fixture build's come
// from tests/fixtures/pieces.ts; its /portfolio stays empty (docs/specs/portfolio-piece-pages.md).
import { getAllGalleryItems, getAllSubfolders, type GalleryItem } from '../queries';
import type { Subfolder } from './folders';

export async function getPortfolio(): Promise<{ items: GalleryItem[]; subfolders: Subfolder[] }> {
  if (import.meta.env.KETTLEBIRD_FIXTURES === '1' || process.env.KETTLEBIRD_FIXTURES === '1') {
    const { FIXTURE_PIECES, FIXTURE_SUBFOLDERS } = await import('../../../tests/fixtures/pieces');
    return { items: FIXTURE_PIECES, subfolders: FIXTURE_SUBFOLDERS };
  }
  try {
    const [items, subfolders] = await Promise.all([getAllGalleryItems(), getAllSubfolders()]);
    return { items, subfolders };
  } catch (e) {
    console.warn('[portfolio] Could not fetch the pieces:', e);
    return { items: [], subfolders: [] };
  }
}
