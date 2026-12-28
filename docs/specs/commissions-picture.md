---
id: spec-content-editing-commissions-picture
status: implemented
derived-from:
  - design-commissions-picture#on-the-page: e2c83d216e32
  - design-commissions-picture#in-the-editor: 348e6f3ca024
  - design-commissions-picture#states-and-errors: cab2fba588f8
  - design-commissions-picture#accessibility: d007a253dc7c
  - story-content-editing-commissions-picture: 428e3898c9d3
  - docs-site-settings#the-picture-on-your-commissions-page: 921604edce24
tests-commit: 42f9e2faae8dd0d6b400965f4cf34cc041ee989e
---

# The picture on the Commissions page

<!-- docs/specs/commissions-picture.md. Technical spec for story-content-editing-commissions-picture. It adds two fields
to Site settings, Commissions (docs/specs/content-editing-site-settings.md). -->

## Problem

The picture at the top of the Commissions page has the prices drawn in it, and only a developer can change it.

## User stories

- As Star, I want to change the picture at the top of my Commissions page, and the words that describe it, so that I can put up new prices without a developer. (story-content-editing-commissions-picture)

## Acceptance criteria

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-1 | **Commissions** in Site settings has **Picture at the top**, and inside it **The picture in words**, with the design's names and help text. | test: unit "fields" | docs-site-settings#the-picture-on-your-commissions-page |
| AC-2 | A picture without its words, or with only spaces, is an error, so **Publish** is blocked and the summary names the field. With no picture there's no error. | test: unit "rules" | story-content-editing-commissions-picture |
| AC-3 | A published picture takes the diner's place, uncropped, with Star's words as its alt text. Without one, or with the item missing, the diner shows with its own words. | test: unit "on the page" | story-content-editing-commissions-picture |
| AC-4 | The picture is offered in several widths, none larger than the original. Its width is limited to 1,100 px, and its height to 1,055 px, by its shape. | test: unit "sizes" | story-content-editing-commissions-picture |
| AC-5 | The preview shows the draft picture and outlines it. | test: unit "preview" | story-content-editing-commissions-picture |

## Scope

- In: `sanity-studio/lib/site-settings.ts`, `sanity-studio/schemas/objects/commissionSettings.ts`, `src/lib/site-settings.ts`, `src/lib/site-settings-source.ts`, `src/lib/preview/parts.ts`, `src/components/settings/DinerPicture.astro`.
- Out: prices as text over the picture; more than one picture.

## Risks and decisions

- Sanity keeps a picture's words when the picture is replaced, so old prices could stay in them. The help text says to change both; nothing can check it.
- An unfinished picture blocks publishing the whole item, closing commissions included. Removing the picture clears it.
