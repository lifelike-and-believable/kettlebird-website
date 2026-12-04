---
id: spec-content-editing-site-settings
status: implemented
derived-from:
  - design-site-settings#flow: 057431850691
  - design-site-settings#fields: ef6bb1525451
  - design-site-settings#states-and-errors: 77a40c91e4c3
  - design-site-settings#what-changes-on-the-site: 8b3aacf39b4d
  - design-site-settings#accessibility: 35ae42e85c3b
  - design-site-settings#for-the-spec-to-check: 980b27642e95
  - design-know-when-live: b7f62b452b90
  - docs-editing-your-site#site-settings: ce06254d5b64
  - docs-site-settings#open-or-close-commissions: 8b32c1d65f80
  - docs-site-settings#your-about-page: b0c8d2ba279d
  - docs-site-settings#the-home-page: 84165fe26b5d
  - docs-site-settings#your-contact-email-and-social-links: b1458ce66451
  - docs-site-settings#if-something-goes-wrong: 442ab49781fe
  - docs-site-settings#before-you-start-check-your-quick-facts: b0697feedfef
  - docs-site-settings#writing-the-text: 835cf6493cc7
  - docs-going-live#after-you-publish: e371c330f270
  - docs-going-live#where-view-on-site-goes: 5e3ba2185523
  - story-content-editing-site-settings: bf5491c1a296
tests-commit:
  - 7336d6d81ceff7eb5e41b287172bd5521099f2f0
unlocks:
  - tests/unit/site-settings.test.ts: Ko-fi's starting name is "Ko-fi", without the coffee cup (AC-6, amended 2026-12-04).
  - tests/e2e/site-settings.spec.ts: the fixture build's Ko-fi link reads "Ko-fi", the starting name (AC-6, amended 2026-12-04).
  - tests/e2e/site-settings.spec.ts: the AC-7 check looked for "Email me to get started." as an element of its own; in the banner it follows the bold heading inside one paragraph, so the check now reads the banner's whole text, "Commissions are open. Email me to get started.", which is at least as strict.
  - tests/unit/site-settings-pages.test.ts: the AC-8 decoration check looked for `alt=""` literally. Astro writes an empty alt as a bare `alt` attribute, which HTML reads the same way, so the check accepts either. The criterion is unchanged.
  - tests/unit/site-settings-pages.test.ts: "Email me to get started" ends in a drawn arrow, hidden from screen readers, in place of the typed → (site-arrows AC-11, design-arrows).
---

# Site settings

<!-- Technical spec for story-content-editing-site-settings, from design-site-settings (with its
mock-ups) and docs-site-settings. A plan-feature spec without an id. -->

## Problem

The commission banner, the about page, the home page's artist text, the contact email and the social links are written into the site's code, so every change needs a developer. The story moves them into the editor as four items Star publishes on their own.

## User stories

- As Star, I want to change whether commissions are open, my about page (bio, statement, portrait, quick facts), the home page's artist text, and my social links, so that I can keep the site current myself. (story-content-editing-site-settings)

## Acceptance criteria

Source: the sections of the guides (docs-site-settings, docs-editing-your-site, docs-going-live) that describe each behaviour, or the story (story-content-editing-site-settings) where no guide does; the design sections they come from (design-site-settings, design-know-when-live) are in derived-from.

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-1 | **Site settings** in the editor's menu lists four items, in order: **Commissions**, **About page**, **Home page**, **Contact and social links**. Each opens its one item straight away. They can't be deleted, duplicated or unpublished (their only actions are Publish, Discard changes and Restore), and they aren't offered in "Create new". The "coming in the next update" note is gone. | test: unit "menu"; manual | docs-editing-your-site#site-settings, story-content-editing-site-settings |
| AC-2 | Each item has the design's fields, names, help text and **Required** marks: Commissions (Commissions are… Open/Closed, Note when closed), About page (Portrait with its alt text and crop, Hello! (your bio), The Work (your artist statement), At a glance), Home page (Artist text), Contact and social links (Contact email, Social links). | test: unit "fields" | docs-site-settings#open-or-close-commissions, docs-site-settings#your-about-page, docs-site-settings#the-home-page, docs-site-settings#your-contact-email-and-social-links |
| AC-3 | Validation, with the design's messages: a link must be a complete http or https address with no spaces; a link needs a name and a name needs a link; the contact email is required and must look like an email address; a fact needs both its label and its value; the note is at most 120 characters. A missing portrait alt text is a warning that doesn't block **Publish**. | test: unit "rules" | docs-site-settings#if-something-goes-wrong |
| AC-4 | While an item has errors, **Publish** is blocked, a box at the top reads "Fix this before publishing:" with one line per problem (a link's problem starts with its name, like "Instagram: the link isn't a web address"), and a badge beside **Publish** reads "1 thing to fix before publishing" (or "N things"). Other items publish as usual. | test: unit "summary"; manual | docs-site-settings#if-something-goes-wrong |
| AC-5 | Facts and links are edited in Sanity's dialog; their rows read "Label · Value" and "Name · Link", can be dragged (also by keyboard) and removed; the add buttons read **+ Add a fact** and **+ Add a link**. | test: unit "fields" (labels, previews); manual | docs-site-settings#your-about-page, docs-site-settings#your-contact-email-and-social-links |
| AC-6 | Each item starts with today's site: commissions open with no note; the four quick facts; no portrait, bio, statement or home text; the contact email; the four social links, with Ko-fi named "Ko-fi" (amended 2026-12-04 at the lead's request: it was "Ko-fi ☕"). Until an item is published, or if it's missing, the site uses these same values. | test: unit "starting values" | docs-site-settings#before-you-start-check-your-quick-facts, docs-site-settings#your-contact-email-and-social-links |
| AC-7 | Commissions page. **Open:** a green banner "Commissions are open. Email me to get started." with **Contact me**, then the page as now. **Closed:** an orange banner "Commissions are closed." and the note; "These are the kinds of commission I take, for when they open again."; the types and prices; no How it works, Ready to order? or commission email buttons; at the end "Commissions are closed for now. To hear when they open, follow me on the social links at the bottom of the page." (left out with no links). The dot is hidden from screen readers. | test: unit "commissions view"; e2e "commissions" | docs-site-settings#open-or-close-commissions |
| AC-8 | About page: the portrait (with its alt text, or as decoration without it), **Hello!**, **The Work** and **At a glance** appear only when filled in; **About the Artist** and **Get in touch** always appear. Get in touch reads "For commission inquiries, collaboration ideas, or just to say hi:" while open and "To ask about collaborations, or just to say hi:" while closed. Headings keep their order. | test: unit "about view"; e2e "about" | docs-site-settings#your-about-page, docs-site-settings#open-or-close-commissions |
| AC-9 | Home page: the artist text, under the social links, with the portrait beside it if there is one; nothing when the text is empty. | test: unit "home view"; e2e "home" | docs-site-settings#the-home-page |
| AC-10 | Social links come from the one list, in order, on the home page's row, every page's footer and the about page; they open in a new tab; their colours go green, yellow, orange, pink and repeat; with no links, the home row and the footer's **Connect** heading are left out. | test: unit "links"; e2e "links" | docs-site-settings#your-contact-email-and-social-links |
| AC-11 | The contact email is used by every email button and link: the footer's Contact, the about page's Get in touch, and the Commissions page's buttons. | test: e2e "email" | docs-site-settings#your-contact-email-and-social-links |
| AC-12 | Text is plain; blank lines separate paragraphs; text made only of spaces counts as empty. | test: unit "text" | docs-site-settings#writing-the-text |
| AC-13 | Publishing any of the four items starts a site update and counts as the latest change; **View on site** opens the Commissions page, the about page, or the home page (for Home page, and for Contact and social links). | test: unit "live status" | docs-going-live#after-you-publish, docs-going-live#where-view-on-site-goes |

## Scope

- In:
  - `src/lib/site-settings.ts` (new): starting values, reading the four items with fallbacks, paragraphs, link colours, and what each page shows; no Sanity imports. `src/lib/site-settings-source.ts` (new): fetching them, or `tests/fixtures/site-settings.ts` under `KETTLEBIRD_FIXTURES=1`.
  - `src/pages/commissions.astro`, `src/pages/about.astro`, `src/pages/index.astro`, `src/layouts/BaseLayout.astro` (footer).
  - `sanity-studio/lib/site-settings.ts` (new): field text, messages, rules, the fix summary and badge text; no `sanity` imports. `sanity-studio/schemas/objects/{commissionSettings,aboutPage,homePage,contactSettings}.ts` (new). `sanity-studio/components/AddItemButton.tsx` (new), `sanity-studio/components/FixSummary.tsx` (new), `sanity-studio/badges/thingsToFix.tsx` (new). `structure.ts`, `sanity.config.ts`, `lib/editor-content.ts` (the note goes), `lib/live-status.ts` and `scripts/live-check.mjs` (the four types).
  - Tests: `tests/unit/site-settings.test.ts`, `tests/e2e/site-settings.spec.ts`; `docs/tutorials/site-settings.md` (`runner: manual`).
- Out: preview before publishing (story 5); editing the commission types themselves (already in **Commissions**); the about page's layout beyond the parts listed.

## What the lead sets up (once)

- **Sanity webhook "Rebuild site":** add the four new types to its filter, so publishing them starts a build: `_type in ["comicSeries", "comicChapter", "galleryItem", "writtenWork", "product", "commissionType", "commissionSettings", "aboutPage", "homePage", "contactSettings", "siteStatus"]`.

## APIs and assumptions

- A singleton is a document with a fixed `_id` equal to its type, opened with `S.document().schemaType(t).documentId(t)`; document actions can be filtered per type, and `newDocumentOptions` already offers only the five kinds of item.
- An array's add button can be replaced through the input's `arrayFunctions` (`ArrayInputFunctionsProps`: `onValueCreate`, `onItemAppend`).
- Sanity's array items open in a dialog by default, and drag handles work by keyboard.
- Assumptions that could be wrong:
  - The dialog's close button is labelled **Done**, as the design and guide say. If Sanity 5 labels it otherwise, the guide changes to match (checked in the tutorial).
  - The live API returns published documents only to the site's anonymous client, so drafts never reach the site.

## Non-functional requirements

- The site reads the four items once per build, not once per page.
- No change to what visitors see when Star publishes the items unchanged, except the Ko-fi button's name on the about page (design-site-settings, starting values).

## Delivery

- Plan item: epic-content-editing, story 4. Needs the lead's webhook change (above) before publishing these items updates the site on its own.

## Risks and decisions

- The four items' `_id`s are their type names: `commissionSettings`, `aboutPage`, `homePage`, `contactSettings`.
- The fix summary names a link or fact by its name or label, so "Instagram: the link isn't a web address" rather than a position.
- Starting values live in one place (`src/lib/site-settings.ts`) and the editor's initial values are copied from them, so the site's fallback and a new item agree; a unit test checks they match.
