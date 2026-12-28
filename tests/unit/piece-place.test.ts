// @vitest-environment jsdom
// Someone's place in the Portfolio, kept while they look at a piece's page. Criteria: docs/specs/portfolio-piece-pages.md AC-14, AC-15.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { arriveAtPiece, cameFromPortfolio, goBackTo, leaveForPiece, seenLast, takeFocus, takePlace, wantFocus, type Place } from '../../src/lib/portfolio/place';

const PLACE = { path: '/portfolio/fan-work/fan-covers', y: 420, rows: { fanart: 300, original: 0 }, section: 'fanart', piece: 'a' };
const ORIGIN = 'https://kettlebird.com';
const fromPortfolio = { type: 'navigate', referrer: `${ORIGIN}/portfolio/fan-work/fan-covers`, origin: ORIGIN };
/** Each history entry has its own state; the tests move between entries by hand. */
const entry = (state: unknown = null) => window.history.replaceState(state, '', '/');
const state = () => window.history.state;

beforeEach(() => {
  sessionStorage.clear();
  entry();
});
afterEach(() => vi.restoreAllMocks());

describe('portfolio-piece-pages#AC-14 the place', () => {
  it('comes back with the Portfolio\'s own entry, once', () => {
    window.history.replaceState({ kbPortfolio: 'covers' }, '');
    leaveForPiece(PLACE);
    expect(state().kbPortfolio).toBe('covers');
    expect(takePlace(PLACE.path)).toMatchObject(PLACE);
    expect(takePlace(PLACE.path)).toBeUndefined();
    expect(state()).toEqual({ kbPortfolio: 'covers' });
  });
  it('has the last piece shown in full screen', () => {
    leaveForPiece(PLACE);
    const portfolio = state();
    entry();
    const from = arriveAtPiece(fromPortfolio)!;
    seenLast(from, 'c');
    entry(portfolio);
    expect(takePlace(PLACE.path)).toMatchObject({ piece: 'a', last: 'c' });
  });
  it('isn\'t mixed up with a later one', () => {
    leaveForPiece(PLACE);
    const first = state();
    entry();
    leaveForPiece({ ...PLACE, piece: 'z' });
    seenLast(arriveAtPiece(fromPortfolio)!, 'q');
    entry(first);
    const back = takePlace(PLACE.path)!;
    expect(back.piece).toBe('a');
    expect(back.last).toBeUndefined();
  });
  it('is nothing for someone who never chose a piece', () => {
    expect(takePlace('/portfolio')).toBeUndefined();
  });
});

describe('portfolio-piece-pages#AC-15 the place', () => {
  it.each([
    [`${ORIGIN}/portfolio`, true],
    [`${ORIGIN}/portfolio/night-market`, true],
    [`${ORIGIN}/portfolio?x=1`, true],
    [`${ORIGIN}/news`, false],
    [`${ORIGIN}/portfolio-notes`, false],
    ['https://example.com/portfolio', false],
    ['', false],
    ['not an address', false],
  ])('came from the Portfolio: %s %s', (referrer, yes) => expect(cameFromPortfolio(referrer, ORIGIN)).toBe(yes));

  it('goes back after several pieces, and after a reload', () => {
    leaveForPiece(PLACE);
    entry();
    arriveAtPiece(fromPortfolio);
    // Another piece, from More from.
    entry();
    expect(arriveAtPiece({ ...fromPortfolio, referrer: `${ORIGIN}/portfolio/alpha` })).toMatchObject(PLACE);
    const from = arriveAtPiece({ type: 'reload', referrer: '', origin: ORIGIN })!;
    expect(from).toMatchObject(PLACE);
    expect(goBackTo(from)).toBe(PLACE.path);
    entry();
    expect(takePlace(PLACE.path)).toMatchObject(PLACE);
    expect(takePlace(PLACE.path)).toBeUndefined();
  });
  it('doesn\'t use a return for another address', () => {
    leaveForPiece(PLACE);
    entry();
    goBackTo(arriveAtPiece(fromPortfolio)!);
    entry();
    expect(takePlace('/portfolio')).toBeUndefined();
    expect(takePlace(PLACE.path)).toBeUndefined();
  });
  it('forgets it for someone who came from anywhere else, and keeps it for the page they left', () => {
    leaveForPiece(PLACE);
    entry();
    arriveAtPiece(fromPortfolio);
    const first = state();
    entry();
    expect(arriveAtPiece({ type: 'navigate', referrer: `${ORIGIN}/news`, origin: ORIGIN })).toBeUndefined();
    // A piece reached from that one has none either.
    entry();
    expect(arriveAtPiece({ ...fromPortfolio, referrer: `${ORIGIN}/portfolio/beta` })).toBeUndefined();
    // Back at the first piece's page, it's still there, and goes on with them.
    entry(first);
    expect(arriveAtPiece({ type: 'back_forward', referrer: '', origin: ORIGIN })).toMatchObject(PLACE);
    entry();
    expect(arriveAtPiece({ ...fromPortfolio, referrer: `${ORIGIN}/portfolio/alpha` })).toMatchObject(PLACE);
  });
  it('drops full screen\'s own mark from an entry', () => {
    entry({ kbFullScreen: true });
    arriveAtPiece({ type: 'back_forward', referrer: '', origin: ORIGIN });
    expect(state()?.kbFullScreen).toBeUndefined();
  });
  it('does what the browser does where storage is refused or broken', () => {
    sessionStorage.setItem('kb-portfolio-place', '{');
    expect(arriveAtPiece(fromPortfolio)).toBeUndefined();
    const refuse = () => { throw new Error('refused'); };
    for (const name of ['getItem', 'setItem', 'removeItem'] as const) vi.spyOn(Storage.prototype, name).mockImplementation(refuse);
    expect(() => leaveForPiece(PLACE)).not.toThrow();
    entry();
    expect(arriveAtPiece(fromPortfolio)).toBeUndefined();
    expect(() => wantFocus('a')).not.toThrow();
    expect(takeFocus('a')).toBe(false);
    expect(goBackTo(PLACE as Place)).toBe(PLACE.path);
  });
});

describe('portfolio-piece-pages#AC-11 the place', () => {
  it('asks the next page once for focus on Full screen', () => {
    wantFocus('b');
    expect(takeFocus('b')).toBe(true);
    expect(takeFocus('b')).toBe(false);
    wantFocus('b');
    expect(takeFocus('a')).toBe(false);
    expect(takeFocus('b')).toBe(false);
  });
});
