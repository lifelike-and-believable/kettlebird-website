// @vitest-environment jsdom
// Folder tabs get smaller rather than split a word (src/lib/portfolio/tab-fit.ts; the lead's choice,
// 2026-12-05, docs/specs/portfolio-folders.md AC-16). Layout itself is checked in
// tests/e2e/portfolio-tab-wrap.spec.ts; here, the steps and the search for the largest scale that fits.
import { describe, expect, it } from 'vitest';
import { fitTabs, tabScales, TAB_SCALE_FLOOR } from '../../src/lib/portfolio/tab-fit';

describe('portfolio-folders#AC-16 tab fit', () => {
  it('tries 100% down to the floor, 5% at a time', () => {
    expect(tabScales()).toEqual([1, 0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.6]);
  });

  it('keeps full size when no word is split', () => {
    const row = document.createElement('div');
    expect(fitTabs(row, () => false)).toBe(1);
    expect(row.style.getPropertyValue('--tab-scale')).toBe('');
  });

  it('takes the largest scale at which no word is split', () => {
    const row = document.createElement('div');
    const split = (r: HTMLElement) => Number(r.style.getPropertyValue('--tab-scale') || 1) > 0.8;
    expect(fitTabs(row, split)).toBe(0.8);
    expect(row.style.getPropertyValue('--tab-scale')).toBe('0.8');
  });

  it('stops at the floor, where the CSS may still break a word', () => {
    const row = document.createElement('div');
    expect(fitTabs(row, () => true)).toBe(TAB_SCALE_FLOOR);
    expect(row.style.getPropertyValue('--tab-scale')).toBe('0.6');
  });

  it('goes back to full size once the words fit again', () => {
    const row = document.createElement('div');
    row.style.setProperty('--tab-scale', '0.7');
    expect(fitTabs(row, () => false)).toBe(1);
    expect(row.style.getPropertyValue('--tab-scale')).toBe('');
  });
});
