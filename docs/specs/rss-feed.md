---
id: spec-rss-feed
status: implemented
derived-from:
  - design-rss-feed#whats-in-the-feed: 3546bd118708
  - design-rss-feed#when-something-counts-as-new: 6a3c9bfc84fb
  - design-rss-feed#finding-it: c11dacd3d4bf
  - design-rss-feed#comics-in-the-news-list: ad177ab909fe
  - design-rss-feed#states-and-errors: 5224569b2fb3
  - design-rss-feed#accessibility: 5c9a9942e68d
  - docs-going-live#on-the-news-page-and-in-the-rss-feed: e32621f82619
  - story-site-follow-new-work: d17695dff8be
tests-commit: b4bc1e9e2a17f9a2a07abbdf531a303a4905a6dd
unlocks:
  - tests/fixtures/comics.ts: Kettle Tales' chapters gain an id and the time they were added, which News and the feed list them by (AC-8).
---

# An RSS feed, and comics in the News list

<!-- Technical spec for design-rss-feed (the lead's requests, 2026-12-28). Adds comic chapters to the News entries
of story-reader-pages AC-10, whose own rules for stories, chapters and the limit are unchanged. -->

## Problem

Fans who don't use Star's social accounts have no way to hear about new work, and the News page leaves out comics.

## User stories

- As a fan, I want to follow Star's new art, comics and stories in my feed reader, so that I hear about them without a social account. (story-site-follow-new-work)
- As a fan, I want the News page to list new comic chapters too, so that it shows everything new. (story-site-follow-new-work)

## Acceptance criteria

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-1 | The build writes `/rss.xml`: well-formed RSS 2.0, titled "Kettlebird Creations", linking to the site and, with `atom:link rel="self"`, to its own address. Text from the editor is escaped, and characters XML forbids are dropped. | test: unit "the file"; e2e "feed" | story-site-follow-new-work |
| AC-2 | It has an entry for each piece of art, each story, each story chapter that News lists on its own, and each comic chapter with pages in a comic with a web address: the 20 newest, newest first. Titles, words and links are the design's table; links and pictures are absolute addresses, and a picture without a web address of its own is left out. | test: unit "entries"; e2e "feed" | story-site-follow-new-work, docs-going-live#on-the-news-page-and-in-the-rss-feed |
| AC-3 | Each entry's `guid` is its item's Sanity id with `isPermaLink="false"`, so it doesn't change with the title, date or address. | test: unit "identity" | story-site-follow-new-work, docs-going-live#on-the-news-page-and-in-the-rss-feed |
| AC-4 | An entry's date is the later of the item's own date (taken as noon UTC, so it's the same day across the Americas and Europe) and the time it was added in the editor; a comic chapter's is the time it was added. | test: unit "dates" | docs-going-live#on-the-news-page-and-in-the-rss-feed |
| AC-5 | A ticked story's entry, and its chapters', start with "This story has mature or explicit content." | test: unit "mature" | story-site-follow-new-work |
| AC-6 | A comic chapter is "Kettle Tales · Chapter 2: The Long Road"; the comic's title alone when it's the only chapter and has no title or the comic's own. The comic's description is on its first chapter only. | test: unit "comic entries" | story-site-follow-new-work |
| AC-7 | Every page's head has one `<link rel="alternate" type="application/rss+xml">` to `/rss.xml`. The News page says "Use a feed reader? Follow along with the RSS feed.", with "RSS feed" linking to it. | test: e2e "finding the feed" | story-site-follow-new-work |
| AC-8 | The News page lists each comic chapter of AC-2 with the comic's cover, a **Comics** tag, the day it was added, and its title linking to its first page, among the other entries, newest first, at most 20. | test: unit "news"; e2e "news" | story-site-follow-new-work, docs-going-live#on-the-news-page-and-in-the-rss-feed |
| AC-9 | With nothing published, or the content unreadable, the build still succeeds and the feed has no entries. `/rss.xml` isn't in the sitemap. | test: unit "the file"; e2e "feed" | story-site-follow-new-work |

## Scope

- In: `src/lib/feed.ts` (new, pure); `src/pages/rss.xml.ts` (new); `src/lib/queries.ts` (art for the feed); `src/lib/comics/sharing.ts` (`comicEntries`), `model.ts` and `source.ts` (a chapter's id and when it was added); `src/lib/stories/sharing.ts` (`newsEntries` takes comics), `model.ts` and `source.ts` (ids and when a story was added); `src/pages/news.astro`; `src/layouts/BaseLayout.astro`; Star's guide `going-live.md`.
- Tests: `tests/unit/rss-feed.test.ts` and `tests/e2e/rss-feed.spec.ts` (new); `tests/fixtures/comics.ts` (ids and dates on Kettle Tales' chapters).
- Out: separate feeds for art, comics and stories; a story's text in the feed; pages for single pieces of art (a separate design: when they exist, `ART_PATH` in `src/lib/feed.ts` gives way to the piece's address).

## APIs and assumptions

- RSS 2.0: `guid` with `isPermaLink="false"`, `pubDate` in RFC 822 form, HTML in `description` escaped.
- Sanity sets `_createdAt` when an item is first made in the editor, not when it's published. Star usually publishes the same day.

## Non-functional requirements

- No script runs in the browser, and no page grows by more than one line in its head.
- `src/lib/feed.ts` and `comicEntries` are mutation tested.

## Risks and decisions

- Written by the site's own code rather than `@astrojs/rss`: no new dependency, as with the sitemap, and the entries' identity and dates are the parts that matter.
- The day shown on News for a comic chapter is the UTC day, so one added late in an American evening shows the next day's date.
