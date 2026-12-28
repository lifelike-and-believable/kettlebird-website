---
id: design-commissions-picture
status: approved
derived-from:
  - story-content-editing-commissions-picture: 428e3898c9d3
  - persona-artist#goals: f3044c738f84
  - persona-commission-client#goals: 94a5f248cb6c
---

# The picture on the Commissions page: design

<!-- docs/design/commissions-picture.md. The prices are part of Star's picture (the lead, 2026-12-28: leave it as it is
for now), so a new price means a new picture, and new words for it. The mock-ups are pictures of the build. -->

## Personas

- persona-artist: changes that need a developer are a frustration, and prices change. So the picture and its words are both in the editor, next to each other.
- persona-commission-client: wants to know what a commission costs before writing. So the picture is at the top, and its prices are there in words too.

## On the page

- **Open:** the picture is under the heading, above the green banner (mock-ups 1 and 2).
- **Closed:** it's under the orange banner, so its prices don't come before the news.
- **Size:** a tall picture is as tall as the diner is today, about 1,055 px; a wide one fills the page's width, 1,100 px. On a phone either is as wide as the page. It's never cropped.

## In the editor

**Site settings**, **Commissions**, under **Note when closed**:

| Field | Help text | Required |
|---|---|---|
| Picture at the top | Shown at the top of your Commissions page. Leave it empty to show the diner. | |
| The picture in words | For people who can't see the picture. Write out everything it says, prices included. If you change the picture, change this too: the old words stay until you do. | Once there's a picture: "Write the picture out in words, prices included, for people who can't see it." |

A picture without its words can't be published, unlike the portrait on the about page, where it's a warning: these words are the only place some people can read the prices.

## States and errors

| Situation | What happens |
|---|---|
| No picture in the editor | The diner, with its own words. |
| Picture, no words | **Publish** is blocked, and the box at the top says "Picture at the top: write it out in words". |
| Star removes the picture | The diner comes back, prices and all. |
| Preview | The new picture is in its place, outlined. |

## Accessibility

- The words are the picture's text alternative.
- The picture keeps its shape while it loads, so nothing below it jumps.

## Mock-ups

| # | What it shows | File |
|---|---|---|
| 1 | The page on a laptop, with the diner | `mockups/commissions-picture/1-laptop.png` |
| 2 | The page on a phone, with the diner | `mockups/commissions-picture/2-phone.png` |

## For the guide

A section of Star's Site settings guide, "The picture on your Commissions page". It isn't a guide of its own, so the help's list doesn't change.
