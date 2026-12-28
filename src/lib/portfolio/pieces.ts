// A piece's page: its address, the folder it shows the piece in, what else is in that folder, its layout,
// and its words for search engines and shared links. Nothing here touches the page or Sanity.
// Design: docs/design/portfolio-piece-pages.md. Spec: docs/specs/portfolio-piece-pages.md.
import { pieceSlugs } from '../../../sanity-studio/lib/piece-address';
import type { GalleryItem } from '../queries';
import { urlFor } from '../sanity';
import { oneLine } from '../text';
import { buildFolders, folderTurnOrder, subfolderPath, type Entry, type FolderView, type Subfolder } from './folders';
import { originalSize } from './full-screen';

export { pieceSlugs };

export const piecePath = (slug: string) => `/portfolio/${slug}`;
/** The Portfolio at one of its sections. */
export const sectionHref = (value: string) => `/portfolio#section-${value}`;

/** The page's picture: the piece whole, at sizes the browser chooses from. */
export interface PagePicture {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

export interface PieceModel {
  item: GalleryItem;
  slug: string;
  picture?: PagePicture;
  /** The folder the page shows the piece in (AC-7), and its tabs' links (AC-8). */
  home: { folder: { title: string; value: string; side: 'left' | 'right'; href: string }; subfolder?: { name: string; href: string } };
  /** The other sections it's in (AC-8). */
  alsoIn: { title: string; href: string }[];
  /** The subfolder's or section's name. */
  name: string;
  /** More from <name> (AC-10). */
  more: Entry[];
  /** What full screen turns through (AC-11). */
  order: GalleryItem[];
  /** Each of those pieces' addresses, by id. */
  addresses: Record<string, string>;
}

const WIDTHS = [480, 800, 1200, 1600, 2400];

/** The piece's picture for its page, never enlarged. */
export function pagePicture(item: GalleryItem): PagePicture | undefined {
  const ref = item.image?.asset?._ref;
  if (!ref) return undefined;
  const { width, height } = originalSize(ref) ?? { width: 1200, height: 1200 };
  const at = (w: number) => urlFor(item.image).ignoreImageParams().width(w).auto('format').url();
  const widths = [...WIDTHS.filter((w) => w < width), Math.min(width, WIDTHS[WIDTHS.length - 1])];
  return {
    src: at(Math.min(width, 1200)),
    srcSet: [...new Set(widths)].map((w) => `${at(w)} ${w}w`).join(', '),
    width,
    height,
  };
}

/** AC-7: the section, and its subfolder if it's in one, whose folder the page shows. */
function homeOf(id: string, views: FolderView[]): { view: FolderView; subfolder?: Subfolder } | undefined {
  const holding = views
    .filter((view) => view.loose.some((p) => p._id === id) || view.subfolders.some((s) => s.pieces.some((p) => p._id === id)))
    .map((view) => ({ view, subfolder: view.subfolders.find((s) => s.pieces.some((p) => p._id === id))?.subfolder }));
  const places = holding.filter(({ view }) => view.folder.value !== 'featured');
  return places.find((p) => p.subfolder) ?? places[0] ?? holding[0];
}

/** Only what a row and full screen show, so the page doesn't carry every piece's words. */
const lean = ({ _id, title, slug, image, altText }: GalleryItem): GalleryItem => ({ _id, title, slug, image, altText });

/** AC-6 to AC-11: everything a piece's page shows, or undefined for a piece that isn't in the Portfolio. */
export function pieceModel(items: GalleryItem[], subfolders: Subfolder[], id: string): PieceModel | undefined {
  const found = items.find((i) => i._id === id);
  // A space typed after a title would show before the dot in the page's title, and in search results; a draft may have no title yet.
  const item = found && { ...found, title: (found.title ?? '').trim() };
  const views = buildFolders(items, subfolders);
  const home = homeOf(id, views);
  if (!item || !home) return undefined;
  const { view, subfolder } = home;
  const { title, value, side } = view.folder;
  const entries: Entry[] = subfolder
    ? view.subfolders.find((s) => s.subfolder === subfolder)!.pieces.map((p) => ({ kind: 'piece', item: p }))
    : view.entries;
  const more = entries
    .filter((e) => e.kind === 'subfolder' || e.item._id !== id)
    .map((e): Entry => (e.kind === 'piece' ? { ...e, item: lean(e.item) } : { ...e, pieces: e.pieces.map(lean) }));
  const order = folderTurnOrder(view, subfolder?._id).map(lean);
  const slugs = pieceSlugs(items);
  const linked = [id, ...order.map((p) => p._id), ...more.flatMap((e) => (e.kind === 'piece' ? [e.item._id] : []))];
  return {
    item,
    slug: slugs.get(id)!,
    picture: pagePicture(item),
    home: {
      folder: { title, value, side, href: sectionHref(value) },
      subfolder: subfolder && { name: subfolder.name, href: subfolderPath(subfolder) ?? sectionHref(value) },
    },
    alsoIn: views
      .filter((v) => v !== view && v.folder.value !== 'featured' && item.category?.includes(v.folder.value))
      .map((v) => ({ title: v.folder.title, href: sectionHref(v.folder.value) })),
    name: subfolder?.name ?? title,
    more,
    order,
    addresses: Object.fromEntries(linked.map((p) => [p, slugs.get(p)!])),
  };
}

/** AC-3: the pages to build: every piece that shows in the Portfolio, at its address. */
export function piecePaths(items: GalleryItem[], subfolders: Subfolder[]): { id: string; slug: string }[] {
  const slugs = pieceSlugs(items);
  const shown = new Set(buildFolders(items, subfolders).flatMap((v) => [...v.loose, ...v.subfolders.flatMap((s) => s.pieces)]).map((p) => p._id));
  return items.filter((i) => shown.has(i._id)).map((i) => ({ id: i._id, slug: slugs.get(i._id)! }));
}

/** AC-9: whether the sheet goes beside the picture on a wide window; a picture of unknown size counts as square. */
export function sheetBeside(item: GalleryItem): boolean {
  const size = item.image?.asset?._ref ? originalSize(item.image.asset._ref) : undefined;
  return !size || size.width <= 1.15 * size.height;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** AC-6: "August 2026", from Sanity's YYYY-MM-DD. */
export function monthYear(date: string | undefined): string | undefined {
  const [, year, month] = /^(\d{4})-(\d{2})/.exec(date ?? '') ?? [];
  const name = MONTHS[Number(month) - 1];
  return name && `${name} ${year}`;
}

/** AC-16 */
export const pieceTitle = (title: string, name: string) => `${title} · ${name} • Kettlebird Creations`;
export function pieceDescription(item: Pick<GalleryItem, 'title' | 'description'>): string {
  return `${item.title}, by Star Goldberg (Kettlebird). ${oneLine(item.description ?? '')}`.trim();
}
