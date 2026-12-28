---
id: requirements-writing
status: approved
derived-from:
  - concept: 71f8899f4b90
---

# Writing requirements

<!-- Drafted by bootstrap from src/pages/writing.astro and src/pages/news.astro. -->

## REQ-writing-1: Works list

The writing page lists every written work with its cover, title, genres, and excerpt. With no works it shows "Stories coming soon — check back shortly!"

## REQ-writing-2: Read elsewhere

A work with an external link shows "Read it →", which opens that link in a new tab. (Today these links go to AO3.)

## REQ-writing-3: News feed

The news page lists the 20 most recent gallery items, written works and comic chapters together, newest first. Art links to the portfolio; writing links to its page, else its external link, else the writing page; a comic chapter links to its first page. The same work comes out as an RSS feed (requirements-site, REQ-site-7).

## REQ-writing-4: Reading on the site

Each written work can be read in full on the site, on phone and desktop, with its title, cover, and chapters if it has them. A work that also has an external link still offers it. (Unmet today: the full text is never shown.)

## Open questions

1. Page-flip, like the original plan, or plain scrolling text? Answered: scrolling text, with chapters when a story needs them (lead, 2026-11-04; epic-story-reader).
2. The news page is generated from new art, comics and writing; there is no way to post an announcement. Is that enough?
