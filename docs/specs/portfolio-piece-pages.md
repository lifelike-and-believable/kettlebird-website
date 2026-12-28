---
id: spec-portfolio-piece-pages
status: implemented
derived-from:
  - design-portfolio-piece-pages#how-it-works: 85bfd2cda4a6
  - design-portfolio-piece-pages#states-and-errors: 810c31b050d9
  - design-portfolio-piece-pages#accessibility: 5db592f49ee2
  - design-portfolio-piece-pages#for-the-guides: bcd181e7257d
  - design-portfolio-piece-pages#what-this-replaces: 15cfc2ffc74d
  - story-portfolio-a-page-for-each-piece: db87fff158e5
  - docs-viewing-artwork#find-a-piece: d2aa626d8af0
  - docs-viewing-artwork#look-at-a-piece: f358716aa211
  - docs-viewing-artwork#share-a-piece: 94951cbc7d91
  - docs-viewing-artwork#see-a-piece-full-screen: 163c4bc17c0d
  - docs-viewing-artwork#go-to-the-next-piece: 0c6fa709438e
  - docs-viewing-artwork#leave-full-screen: 23beaa371fcc
  - docs-viewing-artwork#using-a-screen-reader-or-a-keyboard: cbd4a6602c6b
  - docs-editing-your-site#art: 4c9f749fc2af
  - docs-previewing#which-page-you-see: 6228ebc4a828
  - docs-going-live#in-search-results-and-link-previews: 511abaeab62a
tests-commit: 9104ca6fdf5e705236e8b00b54033b34a500b290
unlocks:
  - tests/unit/piece-pages.test.ts: a title typed with a space at its end shows without it, on the page and in what search engines read (AC-16).
  - tests/unit/gallery-lightbox.test.tsx: the dialog is gone (AC-13), so its keyboard test checks instead that a piece is a link to its page and that no dialog opens.
  - tests/unit/line-breaks-lightbox.test.tsx: the description's line breaks are checked on the piece's page, where the description now is (AC-6, AC-13).
  - tests/unit/full-screen-view.test.tsx: full screen opens from the piece's page, not the dialog (AC-11), and goes through the page's folder; closing leaves focus on Full screen, or opens the page of the piece last shown.
  - tests/unit/arrows-components.test.tsx: full screen's arrows are reached from the piece's page (AC-11).
  - tests/unit/portfolio-folders-grid.test.tsx: a piece in a row is a link named after the piece, not a button named "View …", and Back has no open piece to close (AC-13).
  - tests/unit/portfolio-order-grid.test.tsx: a piece in a row is a link named after the piece (AC-13).
  - tests/unit/preview.test.ts: a piece's Preview can show its page, named and outlined as such (AC-20).
  - tests/unit/preview-edges.test.ts: a piece's Preview can show its page, named and outlined as such (AC-20).
  - tests/unit/organised-editor.test.ts: Web address is one of a piece's fields, not a hidden one, and the help for Title, Description and Tags names the piece's page (AC-4).
  - tests/e2e/portfolio-folders.spec.ts: a piece in a row is a link named after the piece, and full screen is opened from its page (AC-11, AC-13).
  - tests/e2e/portfolio-size.spec.ts: a piece in a row is a link named after the piece (AC-13).
  - tests/e2e/arrows.spec.ts: full screen is opened from the piece's page (AC-11).
  - tests/e2e/portfolio-full-screen.spec.ts: full screen is opened from the piece's page and closes back to it (AC-11).
  - tests/e2e/portfolio-full-screen-touch.spec.ts: full screen is opened from the piece's page and closes back to it (AC-11).
---

# Portfolio: a page for each piece

<!-- Technical spec for story-portfolio-a-page-for-each-piece, from design-portfolio-piece-pages (approved
2026-12-28, PR 224, with the lead's answers: the folder look, and a page for every commissioned piece). It takes
the place of the piece's dialog: amends portfolio-full-screen AC-1, AC-3 and AC-11, portfolio-folders AC-7,
AC-13 and AC-15, content-editing-preview AC-4 (Show it opened), and REQ-portfolio-4. A plan-feature spec. -->

## Problem

A piece of Star's art can't be found, linked to or bookmarked: it only opens in a dialog on the Portfolio, whose address never changes.

## User stories

- As a fan or a commission client, I want each piece of Star's art to have its own page, so that I can find it in a search, send it to someone, and come back to it, without hunting through the Portfolio. (story-portfolio-a-page-for-each-piece)

## Acceptance criteria

"The page" is a piece's page. "Its folder" is the section, or subfolder, the page shows it in (AC-7). "The place" is where someone was in the Portfolio when they chose a piece (AC-14).

### Addresses

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-1 | `titleSlug(title)` is the title in small letters, with accents and apostrophes dropped and every run of other signs one dash, none at the ends, at most 80 characters, cut at a dash; `piece` when nothing is left. `freeSlug(title, taken)` is that, or with `-2`, `-3` and so on when it's taken or is one of the five sections' address parts. | test: unit "addresses" | docs-editing-your-site#art |
| AC-2 | Publishing a piece whose **Web address** is empty first gives it `freeSlug` of its title against every other piece's address, published or draft. Publishing never changes an address that's there. | test: unit "publishing"; manual: the editor | docs-editing-your-site#art |
| AC-3 | `pieceSlugs(items)` gives every piece that shows in the Portfolio one address: its own when it has one that AC-4 allows, else made from its title by AC-1's rule, oldest first, after every stored address. If two pieces hold the same one, the one made first keeps it. Each has a page at `/portfolio/<address>`, built ahead of time; any other address there is **Page not found**. | test: unit "addresses"; e2e "the page" | story-portfolio-a-page-for-each-piece |
| AC-4 | A piece's form has **Web address** after **Title**, not required, with the design's help. It holds back Publish with the design's message when another piece has it, when it's a section's address part, and when it isn't small letters, numbers and single dashes. Nothing beside it makes a new one. The help for **Title**, **Description** and **Tags** speaks of the piece's page. | test: unit "the field" | docs-editing-your-site#art |
| AC-5 | The pieces already published are given the addresses AC-3 already shows them at, and nothing else about them changes. | manual: the list is checked with the lead before it runs, and the live pages after | story-portfolio-a-page-for-each-piece |

### The page

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-6 | The page has, in order: **Back to Portfolio**; its folder's tabs; the picture; its title (the page's one main heading), month and year, description with Star's line breaks, tags, "Also in …", **Full screen** and **Share this piece**; **More from**; **Back to Portfolio** again. A part with nothing in it isn't there. | test: unit "the page"; e2e "the page" | docs-viewing-artwork#look-at-a-piece |
| AC-7 | `homeOf` picks the folder: Featured only when the piece is in nothing else; then the first section, in the Portfolio's order, where it's in a subfolder; then the first section. It's the same however someone reached the page. | test: unit "the folder" | docs-viewing-artwork#look-at-a-piece |
| AC-8 | In a subfolder the page has two tabs, as when the subfolder is open; otherwise one. A subfolder's tab links to its address, a section's to `/portfolio#section-<value>`. "Also in" links to each other section the same way, leaving out Featured. The tabs are a group named "In the Portfolio" that reads section first. | test: unit "the page"; e2e "the page" | docs-viewing-artwork#look-at-a-piece |
| AC-9 | The picture is whole, never taller than the window nor wider than its space, with nothing over it. From 900 pixels wide the sheet is beside a picture no wider than 1.15 times its height, and under a wider one; below that it's always under. | test: unit "layout"; e2e "layout" | docs-viewing-artwork#look-at-a-piece |
| AC-10 | **More from** and the folder's name is the Portfolio's row without this piece: a subfolder's pieces, or the section's row with its subfolders. A piece links to its page and a subfolder to its address. With nothing else in it, the heading and row aren't there. | test: unit "more from"; e2e "the page" | docs-viewing-artwork#look-at-a-piece |
| AC-11 | **Full screen**, or a click or tap on the picture, opens full screen on this piece, through its folder's pieces (`folderTurnOrder`). The two do the same, and the picture isn't a second stop for the keyboard. Closing on the same piece puts focus on **Full screen**. Closing on another opens that piece's page in this one's place, with focus on its **Full screen**, so Back goes to where they came from. | test: unit "full screen"; e2e "full screen" | docs-viewing-artwork#see-a-piece-full-screen, docs-viewing-artwork#leave-full-screen |
| AC-12 | **Share this piece** opens the share menu on a touch screen that has one; otherwise it copies the page's canonical address and says **Link copied** for 4 seconds, aloud too; if it can't copy, the address appears after **Copy this link:**, selected. | test: unit "share"; e2e "share" | docs-viewing-artwork#share-a-piece |

### The Portfolio, and coming back

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-13 | A piece in a row is a link to its page, named after the piece. Nothing opens over the Portfolio. A piece's page is fetched ahead when someone points at the piece or moves to it. | test: component "links"; e2e "coming back" | docs-viewing-artwork#find-a-piece |
| AC-14 | Going back to the Portfolio puts someone where they were: the same subfolder open, the page at the same height, each row at the same place, and focus on the piece they chose, without scrolling. If they moved on in full screen, focus and its row are at the last piece shown, when it's in that row. A piece that's gone is passed over. Each tab keeps its own place. | test: unit "the place"; e2e "coming back" | docs-viewing-artwork#find-a-piece |
| AC-15 | **Back to Portfolio** does the same for someone who came from the Portfolio in this tab, however many pieces they've looked at since. For someone who came from anywhere else (News, a search, a link), and without JavaScript, it opens `/portfolio` at its start. | test: unit "the place"; e2e "coming back" | docs-viewing-artwork#look-at-a-piece |

### Found and shared

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-16 | The page's title is "<title> · <its subfolder or section> • Kettlebird Creations", its description "<title>, by Star Goldberg (Kettlebird)." and then Star's description on one line, its canonical address its own, and its link picture the piece whole, 1200 × 630 on paper, with its alt text or title. Spaces at the ends of a title are left out. | test: unit "found and shared"; e2e "the page" | docs-going-live#in-search-results-and-link-previews |
| AC-17 | Its structured data is a `VisualArtwork` (name, url, creator Star, and when given date, description and tags as keywords) whose image is an `ImageObject` with its address, creator and the credit "Star Goldberg (Kettlebird)", and no copyright or licence; and a `BreadcrumbList` Portfolio › section › subfolder › piece. The sitemap lists the page once and names its picture. | test: unit "found and shared"; e2e "sitemap" | docs-going-live#in-search-results-and-link-previews |
| AC-18 | News and the RSS feed link a piece to its page, by the same addresses as AC-3. A feed entry keeps its identity, so feed readers don't show old pieces as new. | test: unit "news and the feed" | story-portfolio-a-page-for-each-piece |

### The editor, and the rest

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-19 | **View on site** after publishing a piece opens its page. | test: unit "view on site" | docs-going-live#in-search-results-and-link-previews |
| AC-20 | A piece's Preview starts as before; its switch is **Show its page**, and shows the page with the draft's changes, the changed parts outlined each on its own, without **Full screen** or **Share this piece**. Above it: "Preview of this piece's page". | test: unit "preview"; e2e "preview" | docs-previewing#which-page-you-see |
| AC-21 | **Page not found** links to the **Portfolio** first when the address starts `/portfolio/`. | test: e2e "not found" | story-portfolio-a-page-for-each-piece |
| AC-22 | Without JavaScript the page shows everything but **Full screen** and **Share this piece**, and every link works. If the picture doesn't load, its alt text or title shows in its place. | test: e2e "without JavaScript" | story-portfolio-a-page-for-each-piece |
| AC-23 | At 320 pixels wide with text at 200% nothing scrolls sideways but the row, and the page passes the axe check on a phone and a computer. Two tabs that don't fit side by side go one above the other. Its buttons and **Back to Portfolio** are at least 44 pixels tall. | test: unit "large text"; e2e "reflow and axe" | docs-viewing-artwork#using-a-screen-reader-or-a-keyboard |
| AC-24 | The four guides say what the design's For the guides lists; REQ-portfolio-4 is retired for REQ-portfolio-5; design-portfolio-full-screen, design-portfolio-folders and design-preview say the page took the dialog's place. | test: unit "documents" | docs-viewing-artwork#look-at-a-piece, docs-previewing#which-page-you-see |

## Scope

- In:
  - `src/lib/portfolio/pieces.ts` (new, pure): addresses, the folder, layout, words, links.
  - `src/lib/portfolio/place.ts` (new): the place, kept in the tab's session storage.
  - `src/pages/portfolio/[piece].astro`, `src/components/pages/PiecePage.astro`, `src/components/PieceView.tsx` (new).
  - `src/components/GalleryGrid.tsx`: cards as links, the place, no dialog; its row shared with the page.
  - `src/lib/seo.ts`, `src/integrations/seo-files.ts`, `src/lib/stories/sharing.ts`, `src/lib/feed.ts`, `src/components/pages/NotFoundPage.astro`, `src/lib/preview/`.
  - The editor: `galleryItem.ts`, `lib/piece-address.ts`, `actions/pieceAddress.tsx`, the preview's switch, `lib/live-status.ts`.
  - The documents in AC-24, `docs/PROJECT_PLAN.md`.
- Out: forwarding an address Star changes; pictures of Star's kept at the site's own address.

## APIs and assumptions

- Google's image sitemap extension (`image:image`, `image:loc`) and image metadata (`ImageObject` with `contentUrl` and at least one of creator, credit, copyright or licence), read 2026-12-28. Google asks for a picture's own domain to be verified too, which `cdn.sanity.io` can't be, so it may ignore the sitemap's picture. The page itself still shows and describes the picture.
- `sessionStorage` is kept for each tab. Where it's refused, going back does what the browser does.
- The browser's own back-forward cache already returns the page as it was; the place covers the times it doesn't.

## Non-functional requirements

- The page's words, picture and links are in the built page; only full screen, sharing and the row's arrows need a script.
- `pieces.ts` and `place.ts` are mutation tested.

## Delivery

- Plan item: design-portfolio-piece-pages (PR 224). The pages work as soon as this merges, at the addresses AC-3 makes. AC-5's one-time change follows on the lead's go-ahead, before anyone renames a piece.

## Risks and decisions

- The fixture build's `/portfolio` stays empty, as other tests expect. Its subfolders' pages and pieces' pages are built from `tests/fixtures/`, so coming back is tested in a browser from a subfolder's page, which is the whole Portfolio with that subfolder open.
- If a subfolder is deleted while someone is looking at one of its pieces, **Back to Portfolio** meets **Page not found**, whose first link is the Portfolio (AC-21). The design has the Portfolio open at its start; that would need the page to ask first, for something that will almost never happen.
- An address made from the title (AC-3) moves if the piece is renamed before AC-5 runs; that's why AC-5 comes straight after the merge.
