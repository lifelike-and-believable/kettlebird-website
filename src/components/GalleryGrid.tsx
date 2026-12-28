import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import type { GalleryItem } from '../lib/queries';
import { urlFor } from '../lib/sanity';
import {
  arrowsUsable, buildFolders, folderBySlug, FOLDERS, gridCells, indexAction, openAnnouncement, pieceWidth,
  subfolderLinkName, subfolderPath, tabLabel, type FolderView, type Subfolder,
} from '../lib/portfolio/folders';
import { piecePath, pieceSlugs } from '../lib/portfolio/pieces';
import { leaveForPiece, takePlace } from '../lib/portfolio/place';
import { watchTabs } from '../lib/portfolio/tab-fit';
import Arrow from './Arrow';

// The portfolio as folders, with subfolders (docs/specs/portfolio-folders.md; design-portfolio-folders).
// A piece is a link to its own page, whose More from row is this one (docs/specs/portfolio-piece-pages.md).

type DisplayItem = GalleryItem;

/** Picture heights fetched for a row (AC-6): the browser picks by the row's width and the screen. */
const ROW_HEIGHTS = [240, 480, 960];

function pieceSources(item: DisplayItem): { src: string; srcSet: string; sizes: string } | null {
  if (!item.image?.asset) return null;
  const ratio = pieceWidth(item, 1000) / 1000;
  const at = (h: number) => urlFor(item.image).height(h).auto('format').url();
  return {
    src: at(240),
    srcSet: ROW_HEIGHTS.map((h) => `${at(h)} ${Math.round(h * ratio)}w`).join(', '),
    // The row's height (AC-3) times the piece's shape.
    sizes: `calc(min(100vw * 9 / 16, 240px) * ${ratio.toFixed(4)})`,
  };
}

/** A grid cell, cropped square around Star's hotspot (AC-8). */
function cellUrl(item: DisplayItem, size: number): string | null {
  if (!item.image?.asset) return null;
  const side = Math.ceil(960 / size);
  return urlFor(item.image).width(side).height(side).fit('crop').auto('format').url();
}

interface GalleryGridProps {
  items: DisplayItem[];
  /** The Portfolio's subfolders (AC-8). */
  subfolders?: Subfolder[];
  /** The subfolder open when the page loads: its own address (AC-12) or its Preview (AC-23). */
  openSubfolder?: string;
  /** Preview only (docs/specs/content-editing-preview.md): move carousels to this piece. */
  focusId?: string;
  /** Preview only: never take focus or scroll the page, or change the address. */
  preview?: boolean;
}

/** Fetches a page ahead of time, once, unless the browser is saving data (portfolio-piece-pages AC-13). */
function fetchAhead(href: string) {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  if (Array.from(document.head.querySelectorAll('link[rel="prefetch"]')).some((l) => l.getAttribute('href') === href)) return;
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.href = href;
  document.head.append(link);
}

interface GalleryCardProps {
  item: DisplayItem;
  /** Its page's address. */
  href: string;
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
  eager: boolean;
  /** Preview, where links don't work: nothing is fetched. */
  preview?: boolean;
}

export function GalleryCard({ item, href, onClick, eager, preview = false }: GalleryCardProps) {
  const pic = pieceSources(item);
  const ahead = preview ? undefined : () => fetchAhead(href);
  return (
    <a
      className="gallery-card"
      href={href}
      aria-label={item.title}
      data-piece={item._id}
      data-part={`piece-${item._id}`}
      onClick={onClick}
      onPointerEnter={ahead}
      onFocus={ahead}
    >
      {pic ? (
        <img
          src={pic.src}
          srcSet={pic.srcSet}
          sizes={pic.sizes}
          alt={item.altText ?? item.title}
          className="gallery-card__img"
          style={{ aspectRatio: `${pieceWidth(item, 1000)} / 1000` }}
          loading={eager ? undefined : 'lazy'}
        />
      ) : (
        <div className="gallery-card__placeholder" aria-hidden="true">🖼</div>
      )}
      <div className="gallery-card__overlay">
        <span className="gallery-card__title">{item.title}</span>
      </div>
    </a>
  );
}

export function SubfolderCard({ subfolder, pieces, onOpen }: { subfolder: Subfolder; pieces: DisplayItem[]; onOpen?: (e: MouseEvent<HTMLAnchorElement>) => void }) {
  const cells = gridCells(pieces, subfolder.gridSize, false);
  const size = Math.sqrt(cells.length);
  return (
    <a
      className="subfolder-card"
      href={subfolderPath(subfolder) ?? '/portfolio'}
      aria-label={subfolderLinkName(subfolder.name, pieces.length)}
      data-sub={subfolder._id}
      data-part={`subfolder-${subfolder._id}`}
      onClick={onOpen}
    >
      <span className="subfolder-grid" data-size={size}>
        {cells.map((cell, i) => {
          const src = cell && cellUrl(cell, size);
          return (
            <span key={i} className="subfolder-grid__cell" data-cell="">
              {src && <img src={src} alt="" loading="lazy" />}
            </span>
          );
        })}
      </span>
      <span className="subfolder-card__name" aria-hidden="true">
        {subfolder.name}
        <span className="subfolder-card__count"> · {pieces.length}</span>
      </span>
    </a>
  );
}

/** The row: its pieces (and subfolders) at the row's height, and the arrows (AC-3, AC-5). */
export function FolderRow({ children, focusId, resetKey }: { children: React.ReactNode; focusId?: string; resetKey: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  // Before it's measured, as most rows are: at the start, with more to the right.
  const [usable, setUsable] = useState({ left: false, right: true });
  const measure = useCallback(() => {
    const track = trackRef.current;
    if (track) setUsable(arrowsUsable(track));
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    track.scrollLeft = 0;
    // Preview: move the row to the piece, without scrolling anything else.
    const card = focusId ? byData(track, 'piece', focusId) : undefined;
    if (card) track.scrollLeft = card.offsetLeft - track.offsetLeft;
    measure();
    track.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    const imgs = Array.from(track.querySelectorAll('img'));
    for (const img of imgs) img.addEventListener('load', measure);
    return () => {
      track.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      for (const img of imgs) img.removeEventListener('load', measure);
    };
  }, [focusId, measure, resetKey]);

  const scroll = (dir: 'left' | 'right') => {
    const track = trackRef.current;
    if (!track || !usable[dir]) return;
    const amount = track.clientWidth * 0.75;
    track.scrollBy({ left: dir === 'right' ? amount : -amount, behavior: 'smooth' });
  };

  const arrow = (dir: 'left' | 'right') => (
    <button
      type="button"
      className={`arrow-btn arrow-btn--small carousel__arrow carousel__arrow--${dir}${usable[dir] ? '' : ' is-off'}`}
      onClick={() => scroll(dir)}
      aria-label={dir === 'left' ? 'Scroll left' : 'Scroll right'}
      aria-disabled={!usable[dir]}
      tabIndex={usable[dir] ? undefined : -1}
    >
      <Arrow kind={dir === 'left' ? 'previous' : 'next'} />
    </button>
  );

  return (
    <div className="folder-row carousel">
      <div className="carousel__track" ref={trackRef}>
        {children}
      </div>
      {arrow('left')}
      {arrow('right')}
    </div>
  );
}

/** The subfolder an address names, if any (AC-12). */
function subfolderAt(pathname: string, subfolders: Subfolder[]): string | undefined {
  const match = /^\/portfolio\/([^/]+)\/([^/]+)\/?$/.exec(pathname);
  if (!match) return undefined;
  const folder = folderBySlug(match[1]);
  return subfolders.find((s) => folder && s.section === folder.value && s.slug?.current === match[2])?._id;
}

/** The first element under `root` whose data attribute `name` is `value`. */
function byData(root: ParentNode | null | undefined, name: string, value: string): HTMLElement | undefined {
  return Array.from(root?.querySelectorAll<HTMLElement>(`[data-${name}]`) ?? []).find((el) => el.getAttribute(`data-${name}`) === value);
}

/** A click that follows a link here, not in another tab or window. */
export const plainClick = (e: MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

export default function GalleryGrid({ items, subfolders = [], openSubfolder, focusId, preview = false }: GalleryGridProps) {
  const folders = useMemo(() => buildFolders(items, subfolders), [items, subfolders]);
  const slugs = useMemo(() => pieceSlugs(items), [items]);

  // ---------------------------------------------------------------- subfolders (AC-9 to AC-13)

  const [openSub, setOpenSub] = useState<string | undefined>(openSubfolder);
  const openSubRef = useRef(openSub);
  openSubRef.current = openSub;
  const [announcement, setAnnouncement] = useState('');
  /** Whether the history entry before this one is the Portfolio's top level, pushed in this visit (AC-13). */
  const beforeIsTop = useRef(false);
  /** Where focus goes once the row has changed: the subfolder's first piece, or its thumbnail. */
  const pendingFocus = useRef<{ kind: 'first' | 'thumb'; sub: string } | null>(null);

  const viewOf = (subId: string | undefined): FolderView | undefined =>
    subId ? folders.find((f) => f.folder.value === subfolders.find((s) => s._id === subId)?.section) : undefined;
  const announce = (subId: string | undefined, folder: FolderView | undefined) => {
    if (!folder) return;
    const sub = folder.subfolders.find((s) => s.subfolder._id === subId);
    const all = folder.loose.length + folder.subfolders.reduce((n, s) => n + s.pieces.length, 0);
    setAnnouncement(openAnnouncement(folder.folder.title, sub?.subfolder.name, sub ? sub.pieces.length : all));
  };

  const open = (subfolder: Subfolder) => (event: MouseEvent<HTMLAnchorElement>) => {
    // A click with a key held follows the link, as any link does.
    if (!plainClick(event)) return;
    event.preventDefault();
    if (!preview) {
      beforeIsTop.current = openSubRef.current === undefined;
      window.history.pushState({ kbPortfolio: subfolder._id }, '', subfolderPath(subfolder));
    }
    pendingFocus.current = preview ? null : { kind: 'first', sub: subfolder._id };
    setOpenSub(subfolder._id);
    announce(subfolder._id, viewOf(subfolder._id));
  };

  const index = (subId: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (!plainClick(event)) return;
    event.preventDefault();
    pendingFocus.current = preview ? null : { kind: 'thumb', sub: subId };
    if (!preview && indexAction(beforeIsTop.current) === 'back') {
      // The popstate that follows shows the top level.
      window.history.back();
      return;
    }
    if (!preview) window.history.replaceState(null, '', '/portfolio');
    setOpenSub(undefined);
    announce(undefined, viewOf(subId));
  };

  // Back and Forward show what the address says (AC-13).
  useEffect(() => {
    if (preview) return undefined;
    const onPop = () => {
      const next = subfolderAt(window.location.pathname, subfolders);
      const was = openSubRef.current;
      if (next === was) return;
      beforeIsTop.current = false;
      setOpenSub(next);
      announce(next, viewOf(next ?? was));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  });

  // Tabs' words wrap whole, getting smaller rather than splitting a word (lib/portfolio/tab-fit.ts).
  const stopTabs = useRef<(() => void) | undefined>(undefined);
  const stackRef = useCallback((el: HTMLDivElement | null) => {
    stopTabs.current?.();
    stopTabs.current = el ? watchTabs(el) : undefined;
  }, []);

  // Focus after the row changes (AC-10).
  useEffect(() => {
    const pending = pendingFocus.current;
    if (!pending) return;
    pendingFocus.current = null;
    const section = byData(document, 'sub-open', pending.sub)?.closest('section');
    const target = pending.kind === 'first' ? section?.querySelector<HTMLElement>('[data-piece]') : byData(document, 'sub', pending.sub);
    target?.focus();
    if (pending.kind === 'thumb') target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [openSub]);

  // ---------------------------------------------------------------- a piece's page, and coming back

  /** Remembers where someone is as they go to a piece's page (portfolio-piece-pages AC-14). */
  const leave = (section: string, piece: DisplayItem) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (preview || !plainClick(event)) return;
    const rows = Object.fromEntries(
      Array.from(document.querySelectorAll<HTMLElement>('section[data-cat]')).map((s) => [s.dataset.cat!, s.querySelector('.carousel__track')?.scrollLeft ?? 0]),
    );
    leaveForPiece({ path: window.location.pathname, y: window.scrollY, rows, section, piece: piece._id });
  };

  useEffect(() => {
    if (preview) return undefined;
    const restore = () => {
      const place = takePlace(window.location.pathname);
      if (!place) return;
      const trackOf = (section: string) => byData(document, 'cat', section)?.querySelector<HTMLElement>('.carousel__track');
      for (const [section, left] of Object.entries(place.rows)) {
        const track = trackOf(section);
        if (track) track.scrollLeft = left;
      }
      const track = trackOf(place.section);
      const last = place.last ? byData(track, 'piece', place.last) : undefined;
      if (track && last) {
        // The row moves only if the piece last shown isn't wholly in it.
        const [row, card] = [track.getBoundingClientRect(), last.getBoundingClientRect()];
        if (card.left < row.left || card.right > row.right) track.scrollLeft += card.left - row.left - (row.width - card.width) / 2;
      }
      (last ?? byData(track, 'piece', place.piece))?.focus({ preventScroll: true });
      const down = () => window.scrollTo({ top: place.y, behavior: 'instant' });
      down();
      // The page can still be too short to go that far, until everything has loaded.
      if (document.readyState !== 'complete' && Math.abs(window.scrollY - place.y) > 1) window.addEventListener('load', down, { once: true });
    };
    restore();
    // A page the browser kept whole is already in its place, but not at the piece last shown.
    const onShow = (event: PageTransitionEvent) => event.persisted && restore();
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, [preview]);

  // A subfolder opened in Preview before it has pieces (AC-23).
  const emptyOpen = openSub && !viewOf(openSub)?.subfolders.some((s) => s.subfolder._id === openSub)
    ? subfolders.find((s) => s._id === openSub)
    : undefined;
  const emptyFolder = emptyOpen && !folders.some((f) => f.folder.value === emptyOpen.section) ? FOLDERS.find((f) => f.value === emptyOpen.section) : undefined;
  const shown: FolderView[] = emptyFolder
    ? FOLDERS.flatMap((f) => (f === emptyFolder ? [{ folder: f, entries: [], loose: [], subfolders: [] }] : folders.filter((v) => v.folder === f)))
    : folders;
  let first = true;
  const eager = () => {
    const was = first;
    first = false;
    return was;
  };

  return (
    <div className="gallery-wrapper">
      <p className="visually-hidden" role="status" aria-live="polite">{announcement}</p>

      {shown.length === 0 ? (
        <div className="gallery-empty-state">
          <p className="gallery-empty">No artwork yet — check back soon!</p>
          <p className="gallery-empty__more">
            Until then, see Star&apos;s newest work on{' '}
            <a href="https://bsky.app/profile/kettlebird.bsky.social" target="_blank" rel="noopener noreferrer">Bluesky</a>,{' '}
            <a href="https://kettle-bird.tumblr.com" target="_blank" rel="noopener noreferrer">Tumblr</a>, or{' '}
            <a href="https://www.instagram.com/kettlebirdart" target="_blank" rel="noopener noreferrer">Instagram</a>.
          </p>
        </div>
      ) : (
        <div className="folder-stack" ref={stackRef}>
          {shown.map((view) => {
            const { folder } = view;
            const opened = view.subfolders.find((s) => s.subfolder._id === openSub);
            const empty = emptyOpen?.section === folder.value ? emptyOpen : undefined;
            const openName = opened?.subfolder.name ?? empty?.name;
            const label = tabLabel(folder.title, openName);
            const openId = opened?.subfolder._id ?? empty?._id;
            return (
              <section
                key={folder.value}
                className={`folder-section folder--${folder.side}`}
                id={`section-${folder.value}`}
                data-cat={folder.value}
                aria-label={label}
                {...(openId ? { 'data-part': `subfolder-${openId}` } : {})}
              >
                <div className="folder-tabs">
                  <span className={`folder-tab folder-label${openName ? ' folder-tab--open' : ''}`} data-cat={folder.value} {...(openId ? { 'data-sub-open': openId } : {})}>
                    {openName ?? folder.title}
                  </span>
                  {openId && (
                    <a className="folder-tab folder-tab--index" href="/portfolio" aria-label={`Back to ${folder.title}`} onClick={index(openId)}>
                      {folder.title}
                    </a>
                  )}
                </div>
                <div className="folder-body">
                {empty ? (
                  <div className="folder-row folder-row--empty">
                    <p className="gallery-empty">{`No pieces in ${empty.name} yet. Put pieces in it from each piece's Subfolders.`}</p>
                  </div>
                ) : (
                  <FolderRow focusId={focusId} resetKey={openId ?? ''}>
                    {opened
                      ? opened.pieces.map((item) => (
                          <GalleryCard key={item._id} item={item} href={piecePath(slugs.get(item._id)!)} eager={eager()} preview={preview} onClick={leave(folder.value, item)} />
                        ))
                      : view.entries.map((entry) =>
                          entry.kind === 'piece' ? (
                            <GalleryCard key={entry.item._id} item={entry.item} href={piecePath(slugs.get(entry.item._id)!)} eager={eager()} preview={preview} onClick={leave(folder.value, entry.item)} />
                          ) : (
                            <SubfolderCard key={entry.subfolder._id} subfolder={entry.subfolder} pieces={entry.pieces} onOpen={open(entry.subfolder)} />
                          ),
                        )}
                  </FolderRow>
                )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
