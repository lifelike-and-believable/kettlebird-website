// Folder tabs wrap their words whole: when a tab's longest word won't fit on a line, the tabs' words
// get smaller (`--tab-scale` on the row, 5% at a time, to 60% at least) rather than split the word
// (the lead's choice, 2026-12-05; docs/specs/portfolio-folders.md, Risks and decisions). The CSS
// still lets a word break past that floor, so nothing ever runs off the screen.

export const TAB_SCALE_FLOOR = 0.6;
export const TAB_SCALE_STEP = 0.05;

/** The scales to try, largest first: 1, 0.95, … down to the floor. */
export function tabScales(floor = TAB_SCALE_FLOOR, step = TAB_SCALE_STEP): number[] {
  const scales: number[] = [];
  for (let i = 0; 1 - i * step >= floor - 1e-9; i++) scales.push(Math.round((1 - i * step) * 100) / 100);
  return scales;
}

/** Whether any word in the row's tabs is split across two lines. */
export function hasSplitWord(row: Element): boolean {
  const doc = row.ownerDocument;
  const walker = doc.createTreeWalker(row, 4 /* NodeFilter.SHOW_TEXT */);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? '';
    for (const match of text.matchAll(/\S+/g)) {
      const range = doc.createRange();
      range.setStart(node, match.index ?? 0);
      range.setEnd(node, (match.index ?? 0) + match[0].length);
      const rects = range.getClientRects?.() ?? [];
      const tops = new Set(Array.from(rects, (r) => Math.round(r.top)));
      if (tops.size > 1) return true;
    }
  }
  return false;
}

/**
 * Sets the row's `--tab-scale` to the largest scale at which no word is split. When there is none, the row
 * is marked `is-stacked` and tried again: a piece's page then puts its tabs one above the other.
 */
export function fitTabs(row: HTMLElement, split: (row: HTMLElement) => boolean = hasSplitWord): number {
  row.classList.remove('is-stacked');
  const scale = largestFit(row, split);
  if (scale) return scale;
  row.classList.add('is-stacked');
  return largestFit(row, split) ?? TAB_SCALE_FLOOR;
}

function largestFit(row: HTMLElement, split: (row: HTMLElement) => boolean): number | undefined {
  for (const scale of tabScales()) {
    if (scale === 1) row.style.removeProperty('--tab-scale');
    else row.style.setProperty('--tab-scale', String(scale));
    if (!split(row)) return scale;
  }
  return undefined;
}

/** Keeps every tab row under `root` fitted as sizes and names change; returns a function to stop. */
export function watchTabs(root: HTMLElement): () => void {
  const fitAll = () => root.querySelectorAll<HTMLElement>('.folder-tabs').forEach((row) => fitTabs(row));
  fitAll();
  const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(fitAll);
  const observe = () => root.querySelectorAll('.folder-tabs, .folder-tab').forEach((e) => resize?.observe(e));
  observe();
  const changes = new MutationObserver(() => { observe(); fitAll(); });
  changes.observe(root, { childList: true, subtree: true, characterData: true });
  return () => { resize?.disconnect(); changes.disconnect(); };
}
