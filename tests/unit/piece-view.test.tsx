// @vitest-environment jsdom
// A piece's page in the browser: its parts and their order, full screen, sharing, and the Portfolio's
// pieces as links that remember where someone was. Criteria: docs/specs/portfolio-piece-pages.md.
import { act, cleanup, createEvent, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fitTabs } from '../../src/lib/portfolio/tab-fit';
import GalleryGrid from '../../src/components/GalleryGrid';
import PieceView from '../../src/components/PieceView';
import type { Subfolder } from '../../src/lib/portfolio/folders';
import { pieceModel } from '../../src/lib/portfolio/pieces';
import type { GalleryItem } from '../../src/lib/queries';

const piece = (id: string, title: string, category: string[], over: Partial<GalleryItem> = {}): GalleryItem => ({
  _id: id, title, slug: { current: title.toLowerCase().replaceAll(' ', '-') }, category, image: { asset: { _ref: `image-${id}aaaa-1200x1600-jpg` } }, ...over,
});
const subs: Subfolder[] = [{ _id: 'covers', name: 'Fan Covers', slug: { current: 'fan-covers' }, section: 'fanart' }];
const items = [
  piece('a', 'Night Market', ['fanart', 'commission'], {
    date: '2026-08-14', subfolders: ['covers'], altText: 'Lanterns over the river.', description: 'Ink and watercolour.\nA4.\n\nFor a friend.', tags: ['fox', 'kettle'],
  }),
  piece('b', 'Jungle Eyes', ['fanart'], { date: '2026-07-01', subfolders: ['covers'] }),
  piece('c', 'Harbour', ['fanart'], { date: '2026-06-01' }),
  piece('d', 'Alone', ['wip']),
  piece('e', 'Blank', ['original'], { image: undefined as never }),
];
const URL_ = 'https://kettlebird.com/portfolio/night-market';
const show = (id: string, preview = false) => render(<PieceView model={pieceModel(items, subs, id)!} url={URL_} preview={preview} />);
const replace = vi.fn();
const phone = (coarse: boolean) => vi.stubGlobal('matchMedia', (query: string) => ({ matches: coarse && query.includes('coarse'), addEventListener() {}, removeEventListener() {} }));

beforeEach(() => {
  sessionStorage.clear();
  window.history.replaceState(null, '', '/portfolio/night-market');
  window.scrollTo = vi.fn() as never;
  replace.mockClear();
  phone(false);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  for (const key of ['share', 'clipboard']) Reflect.deleteProperty(navigator, key);
});

describe('portfolio-piece-pages#AC-6 the page', () => {
  it('has its parts in order', () => {
    const { container } = show('a');
    const order = Array.from(container.querySelectorAll('a, h1, h2, .piece__pic img, .piece__date, .piece__description, .piece__tags, .piece__also, .piece__buttons button'))
      .map((el) => el.getAttribute('aria-label') ?? el.getAttribute('alt') ?? el.textContent);
    expect(order).toEqual([
      'Back to Portfolio', 'Fan Work', 'Fan Covers', 'Lanterns over the river.', 'Night Market', 'August 2026',
      'Ink and watercolour.A4.For a friend.', 'Tags', 'Also in Past Clients', 'Past Clients', 'Full screen', 'Share this piece',
      'More from Fan Covers', 'Jungle Eyes', 'Back to Portfolio',
    ]);
    expect(container.querySelector('.piece__description')!.innerHTML).toBe('Ink and watercolour.<br>A4.<br><br>For a friend.');
    expect(within(screen.getByRole('list', { name: 'Tags' })).getAllByRole('listitem').map((t) => t.textContent)).toEqual(['fox', 'kettle']);
  });
  it('leaves out what isn\'t there', () => {
    const { container } = show('d');
    for (const part of ['.piece__date', '.piece__description', '.piece__tags', '.piece__also', 'h2', '.carousel']) expect(container.querySelector(part), part).toBeNull();
    expect(container.querySelector('.piece__pic img')!.getAttribute('alt')).toBe('Alone');
    expect(screen.getAllByRole('link', { name: 'Back to Portfolio' })).toHaveLength(2);
  });
  it('has a sheet and no Full screen for a piece without a picture', () => {
    const { container } = show('e');
    expect(container.querySelector('.piece__pic')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Blank' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Full screen' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Share this piece' })).toBeTruthy();
  });
});

describe('portfolio-piece-pages#AC-8 the page', () => {
  it('names and links the tabs, section first', () => {
    show('a');
    const tabs = within(screen.getByRole('group', { name: 'In the Portfolio' })).getAllByRole('link');
    expect(tabs.map((t) => [t.textContent, t.getAttribute('href')])).toEqual([
      ['Fan Work', '/portfolio#section-fanart'], ['Fan Covers', '/portfolio/fan-work/fan-covers'],
    ]);
    expect(screen.getByRole('link', { name: 'Past Clients' }).getAttribute('href')).toBe('/portfolio#section-commission');
  });
  it('has one tab for a piece in no subfolder, and links a subfolder in the row to its address (AC-10)', () => {
    show('c');
    expect(within(screen.getByRole('group', { name: 'In the Portfolio' })).getAllByRole('link').map((t) => t.textContent)).toEqual(['Fan Work']);
    expect(screen.getByRole('link', { name: 'Fan Covers, 2 pieces' }).getAttribute('href')).toBe('/portfolio/fan-work/fan-covers');
  });
});

describe('portfolio-piece-pages#AC-11 full screen', () => {
  const view = () => screen.queryByRole('dialog', { name: 'Full screen' });
  const said = () => document.querySelector('[data-fs-announce]')?.textContent;
  const open = async (preview = false) => {
    const user = userEvent.setup();
    render(<PieceView model={pieceModel(items, subs, 'a')!} url={URL_} preview={preview} onReplace={replace} />);
    return user;
  };
  it('opens on this piece, from the button or the picture', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Full screen' }));
    expect(said()).toBe('Night Market, 1 of 2. Lanterns over the river.');
    await user.click(within(view()!).getByRole('button', { name: 'Close' }));
    expect(view()).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Full screen' }));
    expect(replace).not.toHaveBeenCalled();
    await user.click(screen.getByRole('img', { name: 'Lanterns over the river.' }));
    expect(said()).toBe('Night Market, 1 of 2. Lanterns over the river.');
  });
  it('meets the picture as a picture, not another control', async () => {
    await open();
    const img = screen.getByRole('img', { name: 'Lanterns over the river.' });
    expect(img.closest('button, a')).toBeNull();
    expect(img.hasAttribute('tabindex')).toBe(false);
  });
  it('opens the page of the piece last shown in this one\'s place, after full screen\'s own step has gone', async () => {
    vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Full screen' }));
    await user.keyboard('{ArrowRight}{Escape}');
    expect(view()).toBeNull();
    expect(replace).not.toHaveBeenCalled();
    act(() => {
      window.history.replaceState(null, '');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(replace).toHaveBeenCalledTimes(1);
    expect(replace).toHaveBeenCalledWith('/portfolio/jungle-eyes');
  });
  it('goes at once when Back closed it', async () => {
    const user = await open();
    await user.click(screen.getByRole('button', { name: 'Full screen' }));
    await user.keyboard('{ArrowRight}');
    act(() => {
      window.history.replaceState(null, '');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(replace).toHaveBeenCalledWith('/portfolio/jungle-eyes');
  });
  it('puts focus on Full screen on the page that took its place', () => {
    sessionStorage.setItem('kb-full-screen-focus', 'a');
    show('a');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Full screen' }));
  });
});

describe('portfolio-piece-pages#AC-12 share', () => {
  const button = () => screen.getByRole('button', { name: /Share this piece|Link copied/ });
  it('copies the address and says so for 4 seconds', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    show('a');
    await act(async () => { fireEvent.click(button()); });
    expect(writeText).toHaveBeenCalledWith(URL_);
    expect(button().textContent).toBe('Link copied');
    expect(screen.getByRole('status').textContent).toBe('Link copied');
    act(() => { vi.advanceTimersByTime(3900); });
    expect(button().textContent).toBe('Link copied');
    act(() => { vi.advanceTimersByTime(200); });
    expect(button().textContent).toBe('Share this piece');
    expect(screen.getByRole('status').textContent).toBe('');
  });
  it('shows the address, selected, when it can\'t copy', async () => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('no')) }, configurable: true });
    show('a');
    expect(screen.queryByLabelText('Copy this link:')).toBeNull();
    await act(async () => { fireEvent.click(button()); });
    const input = screen.getByLabelText<HTMLInputElement>('Copy this link:');
    expect(input.value).toBe(URL_);
    expect(document.activeElement).toBe(input);
    expect(input.selectionEnd).toBe(URL_.length);
  });
  it('uses the share menu on a touch screen, and does nothing more when it\'s closed', async () => {
    phone(true);
    const writeText = vi.fn();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    const share = vi.fn().mockRejectedValue(new DOMException('', 'AbortError'));
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    show('a');
    await act(async () => { fireEvent.click(button()); });
    expect(share).toHaveBeenCalledWith({ title: 'Night Market', url: URL_ });
    expect(writeText).not.toHaveBeenCalled();
    // On a computer that has one, the link is copied.
    phone(false);
    await act(async () => { fireEvent.click(button()); });
    expect(share).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledTimes(1);
  });
});

describe('portfolio-piece-pages#AC-20 preview', () => {
  it('has neither button, and the picture does nothing', async () => {
    const user = userEvent.setup();
    show('a', true);
    expect(screen.queryByRole('button', { name: 'Full screen' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Share this piece' })).toBeNull();
    await user.click(screen.getByRole('img', { name: 'Lanterns over the river.' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    for (const part of ['piece-title', 'piece-picture', 'piece-date', 'piece-description', 'piece-tags', 'piece-folder']) {
      expect(document.querySelectorAll(`[data-part="${part}"]`), part).toHaveLength(1);
    }
  });
});

describe('portfolio-piece-pages#AC-13 AC-14 links', () => {
  const card = (name: string) => screen.getByRole('link', { name });
  /** Chooses without following the link, which jsdom can't. */
  const choose = (el: HTMLElement, init = {}) => {
    const click = createEvent.click(el, init);
    window.addEventListener('click', (e) => e.preventDefault(), { once: true });
    fireEvent(el, click);
  };
  const track = () => document.querySelector<HTMLElement>('[data-cat="fanart"] .carousel__track')!;
  const fetched = () => Array.from(document.head.querySelectorAll('link[rel="prefetch"]')).map((l) => l.getAttribute('href'));

  beforeEach(() => {
    window.history.replaceState(null, '', '/portfolio/fan-work/fan-covers');
    document.head.innerHTML = '';
  });

  it('a piece is a link to its page, fetched ahead when pointed at or focused, once', () => {
    render(<GalleryGrid items={items} subfolders={subs} openSubfolder="covers" />);
    expect(screen.queryByRole('button', { name: /^View/ })).toBeNull();
    const link = within(screen.getByRole('region', { name: 'Fan Work: Fan Covers' })).getByRole('link', { name: 'Night Market' });
    expect(link.getAttribute('href')).toBe('/portfolio/night-market');
    expect(fetched()).toEqual([]);
    fireEvent.pointerEnter(link);
    fireEvent.focus(link);
    fireEvent.focus(card('Jungle Eyes'));
    expect(fetched()).toEqual(['/portfolio/night-market', '/portfolio/jungle-eyes']);
    choose(link);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('puts someone back where they were, with focus on the piece', () => {
    render(<GalleryGrid items={items} subfolders={subs} openSubfolder="covers" />);
    track().scrollLeft = 150;
    Object.defineProperty(window, 'scrollY', { value: 420, configurable: true });
    choose(card('Jungle Eyes'));
    cleanup();
    render(<GalleryGrid items={items} subfolders={subs} openSubfolder="covers" />);
    expect(track().scrollLeft).toBe(150);
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 420 }));
    expect(document.activeElement).toBe(card('Jungle Eyes'));
    // Once only.
    cleanup();
    render(<GalleryGrid items={items} subfolders={subs} openSubfolder="covers" />);
    expect(track().scrollLeft).toBe(0);
    expect(document.activeElement).toBe(document.body);
  });
  it('remembers nothing for a click that opens another tab, or in Preview', () => {
    render(<GalleryGrid items={items} subfolders={subs} openSubfolder="covers" />);
    choose(card('Jungle Eyes'), { ctrlKey: true });
    expect(window.history.state).toBeNull();
    cleanup();
    render(<GalleryGrid items={items} subfolders={subs} openSubfolder="covers" preview />);
    choose(card('Jungle Eyes'));
    fireEvent.focus(card('Jungle Eyes'));
    expect(window.history.state).toBeNull();
    expect(fetched()).toEqual([]);
  });
  it('goes to the last piece shown when it\'s in that row, and passes over one that\'s gone', () => {
    const come = (last: string | undefined, chosen = 'a') => {
      window.history.replaceState({ kbPlace: { id: 'x', path: '/portfolio/fan-work/fan-covers', y: 0, rows: {}, section: 'fanart', piece: chosen, last } }, '');
      render(<GalleryGrid items={items} subfolders={subs} openSubfolder="covers" />);
      const at = document.activeElement?.getAttribute('data-piece') ?? null;
      cleanup();
      return at;
    };
    expect(come('b')).toBe('b');
    // Not in this row: the piece they chose.
    expect(come('c')).toBe('a');
    expect(come(undefined, 'gone')).toBeNull();
  });
});

describe('portfolio-piece-pages#AC-15 the way back', () => {
  it('goes to the Portfolio\'s start for someone who came from elsewhere', () => {
    show('a');
    for (const link of screen.getAllByRole('link', { name: 'Back to Portfolio' })) expect(link.getAttribute('href')).toBe('/portfolio');
  });
  it('goes to the place for someone who came from it', () => {
    window.history.replaceState({ kbFrom: { id: 'x', path: '/portfolio/fan-work/fan-covers', y: 9, rows: {}, section: 'fanart', piece: 'a' } }, '');
    vi.spyOn(performance, 'getEntriesByType').mockReturnValue([{ type: 'reload' }] as never);
    show('a');
    const [link] = screen.getAllByRole('link', { name: 'Back to Portfolio' });
    expect(link.getAttribute('href')).toBe('/portfolio/fan-work/fan-covers');
    window.addEventListener('click', (e) => e.preventDefault(), { once: true });
    fireEvent.click(link);
    expect(JSON.parse(sessionStorage.getItem('kb-portfolio-return')!)).toMatchObject({ y: 9, piece: 'a' });
  });
});

describe('portfolio-piece-pages#AC-23 large text', () => {
  it('puts the two tabs one above the other when their words fit no other way', () => {
    const row = document.createElement('div');
    expect(fitTabs(row, (r) => !r.classList.contains('is-stacked'))).toBe(1);
    expect(row.classList.contains('is-stacked')).toBe(true);
    // Side by side again once they fit.
    fitTabs(row, () => false);
    expect(row.classList.contains('is-stacked')).toBe(false);
  });
});
