// @vitest-environment jsdom
// A piece in the portfolio is reached and used by keyboard (REQ-site: WCAG 2.1 AA). It was a button that
// opened a dialog; it's now a link to the piece's page, and nothing opens over the portfolio
// (portfolio-piece-pages AC-13).
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import GalleryGrid from '../../src/components/GalleryGrid';
import type { GalleryItem } from '../../src/lib/queries';

const item = (id: string, title: string): GalleryItem => ({
  _id: id, title, slug: { current: id }, category: ['original'],
  image: { asset: { _ref: `image-${id}-800x600-png` } },
});
const items = [item('a', 'Fox at Dawn'), item('b', 'Kettle Study')];

afterEach(cleanup);

describe('portfolio pieces (keyboard)', () => {
  it('Tab goes to each piece in turn, a link named after it', async () => {
    const user = userEvent.setup();
    render(<GalleryGrid items={items} />);
    for (const { title, slug } of items) {
      await user.tab();
      expect(document.activeElement).toBe(screen.getByRole('link', { name: title }));
      expect(document.activeElement?.getAttribute('href')).toBe(`/portfolio/${slug.current}`);
    }
  });

  it('opens nothing over the portfolio', async () => {
    const user = userEvent.setup();
    render(<GalleryGrid items={items} />);
    window.addEventListener('click', (e) => e.preventDefault(), { once: true });
    screen.getByRole('link', { name: 'Kettle Study' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
