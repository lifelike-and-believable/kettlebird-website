// Site settings for the build: the four published items from Sanity, read once per build, or the
// starting values for the fixture build (KETTLEBIRD_FIXTURES=1) and whenever Sanity can't be reached
// (content-editing-site-settings AC-6; REQ-site-5).
import { sanityClient, urlFor } from './sanity';
import { readSettings, TOP_PICTURE_WIDTHS, type Picture, type RawSettings, type Settings } from './site-settings';

const TYPES = ['commissionSettings', 'aboutPage', 'homePage', 'contactSettings'];
const QUERY = '*[_id in $ids]';
const PORTRAIT_WIDTH = 640;

export { TOP_PICTURE_WIDTHS };

/**
 * A Sanity image as a picture, keeping its shape from the asset's id (image-<id>-<w>x<h>-<ext>). With `widths`, it's
 * offered in each of them up to its own (commissions-picture AC-4).
 */
export function picture(image: unknown, widths?: number[]): Picture | null {
  const ref = (image as { asset?: { _ref?: string } }).asset?._ref ?? '';
  const size = /-(\d+)x(\d+)-/.exec(ref);
  if (!size) return null;
  const [w, h] = [Number(size[1]), Number(size[2])];
  const width = Math.min(widths ? Math.max(...widths) : PORTRAIT_WIDTH, w);
  const at = (size: number) => urlFor(image as object).width(size).fit('max').auto('format').url();
  const shown = { src: at(width), width, height: Math.round((h * width) / w) };
  if (!widths) return shown;
  return { ...shown, srcset: [...widths.filter((size) => size < width), width].map((size) => `${at(size)} ${size}w`).join(', ') };
}

let cache: Promise<Settings> | undefined;

export function getSettings(): Promise<Settings> {
  cache ??= load();
  return cache;
}

async function load(): Promise<Settings> {
  if (import.meta.env.KETTLEBIRD_FIXTURES === '1' || process.env.KETTLEBIRD_FIXTURES === '1') return readSettings({});
  try {
    const docs: { _type: string }[] = await sanityClient.fetch(QUERY, { ids: TYPES }, { perspective: 'published' });
    const raw: RawSettings = Object.fromEntries(docs.map((d) => [d._type, d as Record<string, unknown>]));
    return readSettings(raw, picture);
  } catch (e) {
    console.warn('[site settings] Could not fetch site settings; using the starting values:', e);
    return readSettings({});
  }
}
