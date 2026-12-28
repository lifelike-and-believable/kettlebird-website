// A portfolio piece's page, inside the site's header and footer: the way back, its folder, the picture,
// Star's words, full screen, sharing and what else is in the folder.
// Design: docs/design/portfolio-piece-pages.md. Spec: docs/specs/portfolio-piece-pages.md.
import { Fragment, useEffect, useRef, useState, type MouseEvent } from 'react';
import { monthYear, piecePath, sheetBeside, type PieceModel } from '../lib/portfolio/pieces';
import { arriveAtPiece, goBackTo, seenLast, takeFocus, wantFocus, type Place } from '../lib/portfolio/place';
import { watchTabs } from '../lib/portfolio/tab-fit';
import { textLines } from '../lib/text';
import FullScreenView from './FullScreenView';
import { FolderRow, GalleryCard, plainClick, SubfolderCard } from './GalleryGrid';

interface PieceViewProps {
  model: PieceModel;
  /** The page's canonical address, which Share this piece shares. */
  url: string;
  /** In the editor's preview: no Full screen or Share this piece (AC-20). */
  preview?: boolean;
  /** Opens another page in this one's place. */
  onReplace?: (path: string) => void;
}

const COPIED_MS = 4000;
const SHARE = 'Share this piece';
const COPIED = 'Link copied';

/** AC-12: the share menu on touch screens, otherwise copy; copy by hand if that fails. */
function Share({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const [byHand, setByHand] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (byHand) input.current?.select();
  }, [byHand]);

  const share = async () => {
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // They closed the menu.
        if ((error as DOMException | undefined)?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      setByHand(true);
      // Again, when it's already showing.
      input.current?.select();
      input.current?.focus();
    }
  };

  return (
    <>
      <button type="button" className={`ink-btn piece__button${copied ? ' is-done' : ''}`} onClick={share}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
          <circle cx="18" cy="5" r="3" fill="currentColor" />
          <circle cx="6" cy="12" r="3" fill="currentColor" />
          <circle cx="18" cy="19" r="3" fill="currentColor" />
          <path d="M8.6 10.7 L15.4 6.4 M8.6 13.3 L15.4 17.6" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span>{copied ? COPIED : SHARE}</span>
      </button>
      <p className="visually-hidden" role="status">{copied ? COPIED : ''}</p>
      {byHand && (
        <p className="piece__copy">
          <label htmlFor="copy-link">Copy this link:</label>
          <input ref={input} id="copy-link" type="text" readOnly autoFocus value={url} />
        </p>
      )}
    </>
  );
}

export default function PieceView({ model, url, preview = false, onReplace = (path) => window.location.replace(path) }: PieceViewProps) {
  const { item, picture, home, alsoIn, name, more, order, addresses } = model;
  const { folder, subfolder } = home;

  // ---------------------------------------------------------------- the way back (AC-15)

  const [from, setFrom] = useState<Place | undefined>(undefined);
  const fullButton = useRef<HTMLButtonElement>(null);
  /** On its way to another piece's page, so this one's picture isn't seen again (AC-11). */
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (preview) return undefined;
    const arrive = (type: string) => setFrom(arriveAtPiece({ type, referrer: document.referrer, origin: window.location.origin }));
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    arrive(entry?.type ?? 'navigate');
    if (takeFocus(item._id)) fullButton.current?.focus({ preventScroll: true });
    const onShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      setLeaving(false);
      arrive('back_forward');
    };
    window.addEventListener('pageshow', onShow);
    return () => window.removeEventListener('pageshow', onShow);
  }, [preview, item._id]);

  const back = (
    <a
      className="ink-btn back-link"
      href={from?.path ?? '/portfolio'}
      onClick={(event: MouseEvent) => {
        if (from && plainClick(event)) goBackTo(from);
      }}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">
        <path d="M16 5.5 L6 12 L16 18.5 Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <span>Back to Portfolio</span>
    </a>
  );

  // ---------------------------------------------------------------- full screen (AC-11)

  const [full, setFull] = useState(false);
  const closed = useRef(false);
  const openFull = () => {
    if (!preview && order.length > 0) setFull(true);
  };
  const closeFull = (last: { _id: string }) => {
    setFull(false);
    if (from) seenLast(from, last._id);
    if (last._id === item._id) {
      closed.current = true;
      return;
    }
    setLeaving(true);
    wantFocus(last._id);
    const go = () => onReplace(piecePath(addresses[last._id]));
    // Where full screen covers the window it has a step of its own in the history, and is on its way
    // back from it: this page's own entry is the one to replace.
    if ((window.history.state as { kbFullScreen?: boolean } | null)?.kbFullScreen) window.addEventListener('popstate', go, { once: true });
    else go();
  };
  useEffect(() => {
    if (full || !closed.current) return;
    closed.current = false;
    fullButton.current?.focus();
  }, [full]);

  // Tabs' words wrap whole, as in the Portfolio.
  const stack = useRef<HTMLDivElement>(null);
  useEffect(() => (stack.current ? watchTabs(stack.current) : undefined), []);

  const date = monthYear(item.date);
  const lines = textLines(item.description);
  const tags = item.tags ?? [];
  const beside = Boolean(picture) && sheetBeside(item);
  // As wide as it is when it's as tall as the window allows; PiecePage.astro has the same sum.
  const tallest = picture && `calc((100svh - 3rem) * ${(picture.width / picture.height).toFixed(3)})`;

  return (
    <div className={`piece${leaving ? ' piece--leaving' : ''}`}>
      <div className="piece__back">{back}</div>
      <div className="folder-stack" ref={stack}>
        <div className={`folder-section folder--${folder.side}${folder.side === 'left' ? ' folder--dark' : ''}`}>
          <div className="folder-tabs" role="group" aria-label="In the Portfolio" data-part="piece-folder">
            <a className={`folder-tab ${subfolder ? 'folder-tab--index' : 'folder-label'}`} href={folder.href}>{folder.title}</a>
            {subfolder && <a className="folder-tab folder-label folder-tab--open" href={subfolder.href}>{subfolder.name}</a>}
          </div>
          <div className="folder-body">
            <div className={`piece__main${beside ? ' piece__main--beside' : ''}`} style={picture && ({ '--ratio': picture.width / picture.height, '--width': `${picture.width}px` } as React.CSSProperties)}>
              {picture && (
                <div className="piece__pic" data-part="piece-picture">
                  {/* The same as Full screen, which the keyboard has as a button. */}
                  <img
                    src={picture.src}
                    srcSet={picture.srcSet}
                    sizes={beside ? `(min-width: 900px) min(56vw, ${tallest}), min(100vw, ${tallest})` : `min(100vw, ${tallest})`}
                    width={picture.width}
                    height={picture.height}
                    alt={item.altText?.trim() || item.title}
                    className={preview ? undefined : 'opens'}
                    onClick={openFull}
                  />
                </div>
              )}
              <div className="piece__sheet">
                <h1 className="piece__title" data-part="piece-title">{item.title}</h1>
                {date && <p className="piece__date" data-part="piece-date">{date}</p>}
                {lines.length > 0 && (
                  <p className="piece__description" data-part="piece-description">
                    {lines.map((line, i) => (
                      <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>
                    ))}
                  </p>
                )}
                {tags.length > 0 && (
                  <ul className="piece__tags" aria-label="Tags" data-part="piece-tags">
                    {tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                )}
                {alsoIn.length > 0 && (
                  <p className="piece__also">
                    Also in{' '}
                    {alsoIn.map((section, i) => (
                      <Fragment key={section.href}>
                        {i > 0 && (i === alsoIn.length - 1 ? ' and ' : ', ')}
                        <a href={section.href}>{section.title}</a>
                      </Fragment>
                    ))}
                  </p>
                )}
                {!preview && (
                  <div className="piece__buttons">
                    {picture && (
                      <button ref={fullButton} type="button" className="ink-btn piece__button" onClick={openFull}>
                        <svg aria-hidden="true" focusable="false" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
                        </svg>
                        <span>Full screen</span>
                      </button>
                    )}
                    <Share title={item.title} url={url} />
                  </div>
                )}
              </div>
            </div>
            {more.length > 0 && (
              <div className="piece__more">
                <h2>More from {name}</h2>
                <div className="piece__row">
                  <FolderRow resetKey={item._id}>
                    {more.map((entry) =>
                      entry.kind === 'piece' ? (
                        <GalleryCard key={entry.item._id} item={entry.item} href={piecePath(addresses[entry.item._id])} eager={false} preview={preview} />
                      ) : (
                        <SubfolderCard key={entry.subfolder._id} subfolder={entry.subfolder} pieces={entry.pieces} />
                      ),
                    )}
                  </FolderRow>
                </div>
              </div>
            )}
            <div className="piece__back piece__back--end">{back}</div>
          </div>
        </div>
      </div>
      {full && (
        <FullScreenView
          order={order}
          start={Math.max(0, order.findIndex((p) => p._id === item._id))}
          sectionTitle={name}
          dialogSrc={(p) => (p._id === item._id ? picture?.src ?? null : null)}
          onClose={closeFull}
        />
      )}
    </div>
  );
}
