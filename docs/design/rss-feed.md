---
id: design-rss-feed
status: approved
derived-from:
  - story-site-follow-new-work: d17695dff8be
  - persona-fan#goals: 2b047e4cae5d
  - persona-fan#context-of-use: 38883e5abc09
  - persona-artist#goals: f3044c738f84
---

# An RSS feed, and comics in the News list: design

<!-- docs/design/rss-feed.md. The lead asked (2026-12-28) for an RSS feed, chose to have new comic chapters in it,
and asked for comics in the News list too. The mock-ups are screenshots of the build (render.mjs), in
docs/design/mockups/rss-feed/. -->

## Personas

- persona-fan: comes back when Star posts something new (#context-of-use), and wants to pick up where they left off when a new page or chapter appears (#goals). Today they only hear through social media. The feed tells them wherever they read feeds, and News no longer leaves out comics.
- persona-artist: posts new work and wants people to see it (#goals). There's nothing new to fill in: the feed and News are made from what Star already publishes.

## What's in the feed

One feed for the whole site, at `/rss.xml`, called "Kettlebird Creations". It has the 20 newest of these, newest first:

| What | Title | Picture | Words | Where it leads |
|---|---|---|---|---|
| A piece of art | Its title | The piece, whole | Its description | The Portfolio, until each piece has its own page |
| A story | Its title | Its cover | Its short description | Its page, else its link elsewhere, else the Writing page |
| A story's later chapter | "The Long Road · Chapter 3" | The story's cover | None | The chapter |
| A comic's chapter | "Kettle Tales · Chapter 2: The Long Road" | The comic's cover | The comic's description, on its first chapter only | The chapter's first page |

- **A comic that is one chapter** goes by the comic's title alone when the chapter has no title, or has the comic's own.
- **A story with mature or explicit content** starts with "This story has mature or explicit content.", so nobody opens it unprepared. Its page still asks first.
- **Once each.** Every entry keeps one identity for good, whatever happens to its title, date or address. So when Star corrects something, or art gets pages of its own, feed readers don't show old work as new.

## When something counts as new

The feed answers "what's new on the site", so an entry's date is the later of the date Star gave it and the day it was added in the editor. Star often puts up older drawings with the date they were made; by that date alone they'd arrive buried under months of other posts, and some pieces have no date at all.

A comic chapter has only the day it was added. Pages added later to a chapter that's already up don't make a new entry: Star publishes whole chapters.

## Finding it

- **Feed readers find it by themselves**: every page names the feed in its head, so a fan can give their reader the site's address.
- **The News page says so**, in one line under its subtitle (mock-ups 1 and 2): "Use a feed reader? Follow along with the RSS feed." "RSS feed" is the link. It's in the site's body type, with the ordinary underlined link. A browser shows the feed itself as plain code, which is why the line speaks to people who use a reader.

## Comics in the News list

Each comic chapter is an entry like the others (mock-ups 1 and 2): the comic's cover, a yellow **Comics** tag beside today's orange **Art** and green **Writing**, the day it was added, and its title linking to its first page. The comic's description shows on its first chapter, as art's and stories' do. News keeps placing art and stories by their own dates, and keeps to 20 entries.

## States and errors

| Situation | What happens |
|---|---|
| A comic chapter without pages, or a comic without a web address | It's in neither. |
| Nothing published, or the content can't be read | The feed is still there, with no entries; News shows its empty message. |
| Work without a picture | The entry has its words only. |
| Something deleted | It leaves both with the next publish. A feed reader may keep the copy it has. |

## Accessibility

Pictures in the feed carry the piece's alt text, else its title; a cover's is "Cover of" and the title. The News line's link is underlined, and its words make sense on their own. The type tag is text, not only a colour.

## Mock-ups

| # | What it shows | File |
|---|---|---|
| 1 | The News page on a laptop: the feed line, and comic chapters among stories | `mockups/rss-feed/1-news-laptop.png` |
| 2 | The same on a phone | `mockups/rss-feed/2-news-phone.png` |

## For the guide

A new section at the end of `going-live.md`, "On the News page and in the RSS feed": what the two are, what counts as new, and that corrections don't go out again. It's part of an existing guide, so the help menu needs nothing new.

## Decisions

1. New comic chapters are in the feed (the lead, 2026-12-28), and in the News list (the lead, the same day).
2. One feed for everything, rather than one each for art, comics and stories. Separate ones can come later if fans ask.
3. The entries carry the picture and the short description, not a story's text: a mature story's question would be lost in a feed reader.
