---
id: spec-site-inked-buttons
status: implemented
derived-from:
  - design-inked-buttons#the-line: 7f4b2213cdde
  - design-inked-buttons#the-states: 42393835b66e
  - design-inked-buttons#where-it-applies: 4471bffa6532
  - design-inked-buttons#states-and-errors: e6108af6ae3c
  - design-inked-buttons#accessibility: b5047865f7d6
  - design-inked-buttons#what-this-replaces: 8be33096b6f5
  - design-inked-buttons#for-the-spec-to-check: a5473056a582
  - story-site-inked-buttons: 6be325330d4c
  - requirements-site#REQ-site-4: 5970ab67a115
  - docs-reading-comics#turn-pages: 1c80f1da7829
  - docs-viewing-artwork#share-a-piece: 94951cbc7d91
tests-commit: 2c3147e3945e9c348754f6b32baab305840a9e2d
unlocks:
  - tests/e2e/arrows.spec.ts: on paper, the arrow buttons have the inked line with a 2 px border under it in place of the 3 px one, thin cream inside, and highlighter yellow under the pointer (AC-2, AC-4); over a picture they're solid (AC-5). Their sizes, places, names, dashed state and dark version are still checked as before.
---

# Buttons inked on the page

<!-- docs/specs/inked-buttons.md. Technical spec for story-site-inked-buttons, from design-inked-buttons (the lead chose
the fine line, with cream inside for now, 2026-12-28). It amends the colours and border in site-arrows AC-3, AC-5 and
AC-7. The design, this spec and the build are one pull request, so the lead can approve the look from its preview. -->

## Problem

The site's bordered buttons are drawn eight separate ways, with ruled borders and flat fills that look printed on top of the paper rather than drawn on it.

## User stories

- As Star, I want the site's square buttons to look inked by hand on the paper, the way I ink my panel borders over a guide, so that the site feels like my own work. (story-site-inked-buttons)

## Acceptance criteria

"The outlined buttons" are **Back to Portfolio**, **Full screen** and **Share this piece** on a piece's page; the arrows of the Portfolio's rows; the comic reader's four controls, **All pages**, **Panel by panel**, **Page size**, **Share this page** and edge arrows; a story's **Previous chapter**, **Chapters** and **Next chapter**; and **Add pictures** and **Remove** on the commission request form. "The filled buttons" are **Read** and **Read it** on Writing, **Buy on Ko-fi** in the shop and **Contact me** on Commissions. "Cream" is `rgba(245, 241, 232, 0.85)`, "yellow" is `rgba(255, 210, 87, 0.8)`, "ink" is `#2b2b2b` and "beige" is `#f5f1e8`.

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-1 | Every outlined and filled button has the shared style (`.ink-btn`, or `.arrow-btn` for the arrows), and none of their pages' own styles sets its border, background or colour. | test: unit "one style"; e2e "outlined", "filled" | story-site-inked-buttons |
| AC-2 | At rest an outlined button has the inked line, drawn as a border image over a 2 px ink border, square corners, no shadow, cream inside it and words in ink. Two side by side have different drawings of the line. | test: e2e "outlined" | story-site-inked-buttons |
| AC-3 | At rest a filled button is filled in by the ink's drawing, with beige words, no shadow and no slant. | test: e2e "filled" | story-site-inked-buttons |
| AC-4 | With the pointer over it, where the device can hover, either kind has the inked line, yellow inside and words in ink; on a touch phone a tapped button goes back to how it was. Pressed, or on (**Panel by panel**), it's filled with ink with beige words. After sharing copies the link, the button is yellow until its words change back. | test: e2e "states", "a touch phone" | story-site-inked-buttons, docs-viewing-artwork#share-a-piece |
| AC-5 | The arrows over a picture, at a comic page's edges and at the ends of a Portfolio row from 640 px wide, are solid: beige at rest, `#fdd874` under the pointer. Below 640 px, where a row's arrows are under its pictures, they're like the others. | test: e2e "over a picture" | story-site-inked-buttons |
| AC-6 | No state changes a button's size or place. Every one is at least 44 px tall. Keyboard focus shows a 2 px dark purple outline 2 px outside it. With reduced motion colours change at once. In the system's high-contrast colours the ink's drawing is left out, and a plain 2 px border shows. | test: e2e "outlined", "filled", "states", "accessibility"; unit "one style" | story-site-inked-buttons |
| AC-7 | An arrow that can't be used keeps its dashed, faded border, with nothing inside, its dashes drawn in ink (spec-site-inked-lines AC-5); full screen's buttons keep their colours on dark. | test: e2e "arrows that can't be used" and the tests of site-arrows AC-3 and AC-4 | story-site-inked-buttons, docs-reading-comics#turn-pages |
| AC-8 | The drawings of the ink are each under 4 KB, so the build puts them in the style sheet and they never load on their own. | test: unit "the ink"; e2e "outlined" | story-site-inked-buttons |

## Scope

- In: `src/styles/global.css` (the shared style and its colours), `src/styles/ink/` (the four drawings, made by `docs/design/mockups/inked-buttons/ink.py`), `src/styles/portfolio.css`, and the pages and components that hold the buttons, which lose their own borders, fills and hover colours.
- Out: the highlighter buttons and the menu. Every other line is in `docs/specs/inked-lines.md`.

## Risks and decisions

- The cream is "for now" (the lead, 2026-12-28). `--button-colour` in `global.css` holds it; making it `transparent` leaves the line alone, and changes only AC-2's cream.
- The border image is drawn inward from the border's edge, 8 px deep, so it covers the 2 px border and takes no room of its own. Padding is unchanged, and the thinner border makes some buttons up to 2 px smaller, still at least 44 px tall.
- Chrome's forced-colours emulation stands in for Windows' high-contrast mode, which can't be tried here.
