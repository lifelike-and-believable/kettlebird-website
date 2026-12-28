---
id: spec-site-inked-lines
status: implemented
derived-from:
  - design-inked-buttons#every-other-line: 6870aaa89806
  - design-inked-buttons#the-states: 42393835b66e
  - design-inked-buttons#states-and-errors: e6108af6ae3c
  - design-inked-buttons#accessibility: b5047865f7d6
  - design-inked-buttons#for-the-spec-to-check: a5473056a582
  - story-site-inked-buttons: 6be325330d4c
  - docs-reading-comics#turn-pages: 1c80f1da7829
tests-commit: 739a8dcae860e5fade907162cc3a2a68db58a7dd
unlocks:
  - tests/unit/inked-buttons.test.ts: the ink folder holds the drawings of the lines as well as the buttons', so its list of four files grows; each is still under 4 KB (AC-7)
  - tests/e2e/inked-buttons.spec.ts: an arrow that can't be used has its dashes drawn in ink, where the test expected no drawing; its border, colours and clear inside are still checked (AC-5)
---

# Every line inked

<!-- docs/specs/inked-lines.md. Technical spec for the second half of story-site-inked-buttons, from design-inked-buttons
("Every other line"), which the lead asked for with the buttons live (2026-12-28). It follows docs/specs/inked-buttons.md. -->

## Problem

The buttons look inked on the page, but the boxes, tags, frames and dividers around them are still ruled lines.

## User stories

- As Star, I want the site's lines to look inked by hand on the paper, the way I ink my panel borders over a guide, so that the site feels like my own work. (story-site-inked-buttons)

## Acceptance criteria

"The ink" is a border image drawn by `ink.py`, over an ordinary border of the same weight and colour.

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-1 | On every page, at phone and laptop widths, with its folded parts open, every border that shows has the ink, except the beige paper edge of a piece's picture. In the source, every solid or dashed border has a border image beside it, except those listed in the test with a reason. | test: e2e "every page"; unit "no ruled lines" | story-site-inked-buttons |
| AC-2 | A box that holds or takes text has a 3 px line: the request form and its fields, cards, notices, the panels on Commissions and About, the help's tables and contents, the **Page size** menu, the chapter list in **All pages**, and the box with a link to copy. | test: e2e "boxes and tags" | story-site-inked-buttons |
| AC-3 | A tag or label has a 2 px line. | test: e2e "boxes and tags" | story-site-inked-buttons |
| AC-4 | A box with a colour inside keeps it inside the line: its background stops at the border's inner edge. No line is thinned by a box too shallow for its drawing. | test: e2e "every page" | story-site-inked-buttons |
| AC-5 | A field that needs fixing has the ink in red. An arrow or button that can't be used, an empty page's box and the line above a help page have inked dashes. | test: e2e "red and dashed"; unit "no ruled lines" | story-site-inked-buttons, docs-reading-comics#turn-pages |
| AC-6 | In full screen the lines are beige ink. A button filled with yellow or beige there, under the pointer or pressed, has no line. | test: e2e "full screen" | story-site-inked-buttons |
| AC-7 | Each drawing is under 4 KB, so the build puts it in a style sheet and it never loads on its own. | test: unit "the ink" (`tests/unit/inked-buttons.test.ts`); e2e "every page" | story-site-inked-buttons |
| AC-8 | In the system's high-contrast colours no drawing is used, and the plain borders show. Focus rings have no ink. | test: e2e "high contrast" | story-site-inked-buttons |

## Scope

- In: `src/styles/global.css` (the lines, as variables), `src/styles/portfolio.css` (the beige ones), `src/styles/ink/` (their drawings), and the `border-image` beside each border in the pages and components.
- Out: focus rings, text underlines, icons, the paper edges and shadows of artwork, the typewriter, full screen's map marker and loading ring, the editor's preview outlines, and unused sample styles in `global.css`.

## Risks and decisions

- The drawing's width is a multiple of the border's (`32 / 4 round`), so one picture serves every weight and a rule on one side. It repeats along a long side, about every 100 px at 2 px and 150 px at 3 px. Its ends join, and it's close enough to straight that the repeat doesn't show.
- A border image isn't drawn on the cells of a table with collapsed borders, so the help's tables use separate ones, with a line on the right and bottom of each cell.
- About 12 KB of drawings go in the site's main style sheet, which is cached after the first page. The red and beige ones are only in the pages that use them.
