// @vitest-environment jsdom
// tier:fix: an art piece's description keeps Star's line breaks on the piece's page.
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import PieceView from '../../src/components/PieceView';
import { pieceModel } from '../../src/lib/portfolio/pieces';
import type { GalleryItem } from '../../src/lib/queries';

afterEach(cleanup);

describe("line breaks on a piece's page", () => {
  it('shows each line of the description, with a gap for a blank line', () => {
    const item: GalleryItem = {
      _id: 'a', title: 'Fox at Dawn', slug: { current: 'a' }, category: ['original'],
      image: { asset: { _ref: 'image-a-800x600-png' } }, description: 'Ink and watercolour.\nA4.\n\nFor a friend.',
    };
    const { container } = render(<PieceView model={pieceModel([item], [], 'a')!} url="https://kettlebird.com/portfolio/a" />);
    const description = container.querySelector('.piece__description')!;
    expect(description.innerHTML).toBe('Ink and watercolour.<br>A4.<br><br>For a friend.');
  });
});
