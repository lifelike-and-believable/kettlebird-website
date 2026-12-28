// Where someone was in the Portfolio when they chose a piece, so that going back, or Back to Portfolio,
// puts them there again: the page's height, each row's place, and the piece. It's kept in the Portfolio's
// own history entry (for the browser's Back), in the tab's session storage (for the pages they look at
// next) and in each of those pages' entries (for a reload, or coming back to one).
// Spec: docs/specs/portfolio-piece-pages.md AC-11, AC-14, AC-15.

export interface Place {
  /** Tells one visit to the Portfolio from the next. */
  id?: string;
  /** The Portfolio's address then: its own, or a subfolder's. */
  path: string;
  y: number;
  /** How far along each section's row was. */
  rows: Record<string, number>;
  /** The section and piece they chose from. */
  section: string;
  piece: string;
  /** The piece last shown in full screen, if they went on in it. */
  last?: string;
}

const PLACE = 'kb-portfolio-place';
const RETURN = 'kb-portfolio-return';
const FOCUS = 'kb-full-screen-focus';

// A browser can refuse storage; then going back does what the browser does.
function read(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string | undefined): void {
  try {
    if (value === undefined) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // As above.
  }
}
function readPlace(key: string): Place | undefined {
  try {
    return (JSON.parse(read(key) ?? 'null') as Place | null) ?? undefined;
  } catch {
    return undefined;
  }
}

/** Adds to this history entry's state, or takes away what's undefined, keeping the rest. */
function setState(changes: Record<string, unknown>): void {
  const kept = Object.entries({ ...(history.state as object | null), ...changes }).filter(([, v]) => v !== undefined);
  history.replaceState(kept.length ? Object.fromEntries(kept) : null, '');
}
const state = (key: string) => (history.state as Record<string, unknown> | null)?.[key];

/** With the piece last shown in full screen, if that was from this place. */
function latest(place: Place): Place {
  const kept = readPlace(PLACE);
  return kept?.last && kept.id === place.id ? { ...place, last: kept.last } : place;
}

/** AC-14: in the Portfolio, as a piece is chosen. */
export function leaveForPiece(place: Place): void {
  const kept = { ...place, id: `${Date.now()}-${Math.random()}` };
  setState({ kbPlace: kept });
  write(PLACE, JSON.stringify(kept));
}

/** AC-14, AC-15: in the Portfolio, as it opens or is come back to: the place to go to, once. */
export function takePlace(path: string): Place | undefined {
  const returning = readPlace(RETURN);
  write(RETURN, undefined);
  const own = state('kbPlace') as Place | undefined;
  if (own) setState({ kbPlace: undefined });
  const place = own ? latest(own) : returning;
  return place?.path === path ? place : undefined;
}

/** Whether a page was reached from the Portfolio or another piece's page. */
export function cameFromPortfolio(referrer: string, origin: string): boolean {
  try {
    const from = new URL(referrer);
    return from.origin === origin && /^\/portfolio(\/|$)/.test(from.pathname);
  } catch {
    return false;
  }
}

/** AC-15: on a piece's page, as it opens: the place they came from, if they came from the Portfolio. */
export function arriveAtPiece({ type, referrer, origin }: { type: string; referrer: string; origin: string }): Place | undefined {
  const again = type === 'reload' || type === 'back_forward';
  // Full screen's own entry has no place of its own; the page's is still in the tab.
  const kept =
    again && !state('kbFullScreen') ? (state('kbFrom') as Place | undefined) : again || cameFromPortfolio(referrer, origin) ? readPlace(PLACE) : undefined;
  const from = kept && latest(kept);
  setState({ kbFrom: from, kbFullScreen: undefined });
  write(PLACE, from && JSON.stringify(from));
  return from;
}

/** AC-14: on a piece's page, as full screen closes. */
export function seenLast(from: Place, piece: string): void {
  write(PLACE, JSON.stringify({ ...from, last: piece }));
}

/** AC-15: Back to Portfolio was chosen: the address to go to, where takePlace then finds the place. */
export function goBackTo(from: Place): string {
  write(RETURN, JSON.stringify(latest(from)));
  return from.path;
}

/** AC-11: the page about to open for `piece` should put focus on Full screen. */
export const wantFocus = (piece: string) => write(FOCUS, piece);
export function takeFocus(piece: string): boolean {
  const wanted = read(FOCUS);
  write(FOCUS, undefined);
  return wanted === piece;
}
