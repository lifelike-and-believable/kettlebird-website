---
id: story-site-search-and-link-previews
status: approved
derived-from:
  - requirements-site#REQ-site-6: e6c55efa6492
  - persona-fan#skills-and-tools: 6df01b6c2a65
  - persona-commission-client#goals: 94a5f248cb6c
  - persona-commission-client#context-of-use: 230296362b05
---

# Find the site, and see what a shared link shows

<!-- docs/product/stories/site/search-and-link-previews.md. Written after design-site-search (the lead's request,
2026-11-07), when rules-for-robots began requiring every design to derive from a story (2026-12-04). It states
the need that design answers; it adds nothing to it. -->

As a fan or a commission client, I want to find Star's site by searching for Kettlebird or Star by name, and to see a picture and a title when someone shares a link to any of its pages, so that I can tell at a glance what the site is and go straight to the work I came for.

## Acceptance criteria

- Once the site is at kettlebird.com, search engines can list its public pages; before then, none of them is listed.
- A shared link to any public page shows its title, a short description and a picture.
- Each page has one address that search engines count, whether or not a link ends with a slash.
- Pages that aren't for the public (the editor, Preview, the help pages, a comic's All pages sheet) are never listed.
- Star has nothing new to fill in: what they already enter for comics and stories is what search results and link previews show.
