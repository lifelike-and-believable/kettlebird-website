---
id: design-portfolio-piece-pages
status: approved
derived-from:
  - story-portfolio-a-page-for-each-piece: 97cc1bd88d0a
  - persona-fan#goals: 2b047e4cae5d
  - persona-fan#skills-and-tools: 6df01b6c2a65
  - persona-fan#frustrations: 078d5295ca3a
  - persona-commission-client#goals: 94a5f248cb6c
  - persona-commission-client#context-of-use: 230296362b05
  - persona-artist#goals: f3044c738f84
  - persona-artist#frustrations: ef88538c418e
  - design-portfolio-folders#how-it-works: 1ec9999c0023
  - design-portfolio-full-screen#how-it-works: a1a71c5c3e3f
  - design-site-search#link-previews: af4dd97483a6
  - design-site-search#structured-data: 0c0296ee2e6c
  - design-site-search#the-sitemap: 4424bdfc1d40
---

# A page for each piece: design

<!-- docs/design/portfolio-piece-pages.md. From the lead's request (2026-12-28): "start on a design for 1", the
first of five ideas for making the site easier to find. Mock-ups are in docs/design/mockups/portfolio-piece-pages/.
They're drawn from the site's own fonts, colours, paper and arrows with Star's published pieces and Star's own
words; frames 6 and 8 are illustrations of a social site, a search engine and the editor, not screenshots. -->

## Personas

- persona-fan: arrives from a shared link, usually on a phone, and decides within seconds (#skills-and-tools). Today a link to one piece can't exist: the best anyone can send is the whole Portfolio or a subfolder, and the piece has to be found again. With this design the link opens on the piece.
- persona-commission-client: compares artists and looks for work like what they want (#goals, #context-of-use). Each piece becomes something a search can find and a client can point at: "like this one".
- persona-artist: Star's work is presented in Star's own folders, on Star's own paper, and there's nothing new to fill in (#goals, #frustrations). The title, description, tags and alt text Star already writes now do a second job.

## What's there today

- 22 published pieces. Choosing one opens a window over the Portfolio with the piece, its title, description and tags, and **Full screen**. The address in the browser doesn't change, so the piece can't be linked to, bookmarked or found on its own, and the browser's Back button leaves the Portfolio instead of closing the window.
- The Portfolio and each subfolder have an address. Search engines see all of a folder's art as one page.
- News links every piece to the top of the Portfolio.
- Pieces have a hidden, empty web address field in the editor, left from the first version of the site.

## How it works

### The address

- A piece's page is at `kettlebird.com/portfolio/` and its name: `kettlebird.com/portfolio/system-collapse-cover`. It's the same pattern as comics and stories, and says what the piece is.
- **It's made from the title the first time Star publishes the piece.** Nothing has to be filled in.
- **It stays put.** Renaming the piece, publishing it again, or moving it to another folder or subfolder doesn't change the address, so links people already have keep working. That's why the folder's name isn't in it.
- An address is only free for another piece once the piece that had it is deleted or given a different one.
- Two pieces with the same title get different addresses: the second is `night-market-2`.
- The five sections' own names (`featured`, `original-work`, `fan-work`, `past-clients`, `work-in-progress`) are never used for a piece, since subfolders live under them. A piece called "Fan Work" becomes `fan-work-2`.
- A title with no letters or numbers in it (only symbols, say) gives `piece`, then `piece-2`.
- **The pieces already published** get theirs once, when this is built: a one-time change to the published pieces, run on the lead's go-ahead. It touches only the empty web address.

### Choosing a piece in the Portfolio (mock-up 5)

It looks as it does now. What's new: the piece's address is in the browser's address bar while its window is open, **Back** closes the window, and the window can share the piece.

- Each piece in a row becomes a link to its page. A plain click or tap still opens the window over the Portfolio. Opening the link in a new tab, as with any link, opens the piece's page; and search engines can follow it.
- The window gains **Share this piece**, under the tags. The browser tab's title becomes the piece's.
- **✕**, Escape, choosing outside the window, or the browser's **Back** closes it and brings back the address that was there before: the Portfolio's, or the open subfolder's. Focus goes back to the piece, as today. **Forward** opens the window again.
- **What's on the screen always matches the address**, whichever way someone gets there: **Back**, **Forward**, reloading, with a subfolder open or not, and after full screen.
- Reloading, or opening the address anywhere else, shows the piece's page. **Back** from there goes to the Portfolio or the subfolder it was opened from.
- **Full screen** has no address of its own, as today. When a fan moves to another piece in full screen and closes it, the window shows that piece, as today, and the address is that piece's. **Back** then closes the window, however many pieces they went through.

### The piece's page (mock-ups 1 to 4)

What someone sees when they open the link:

1. The site's header, then **Back to Portfolio**, a button with the site's arrow, at the top left whichever side the folder's tab is on. It opens the whole Portfolio, at its start. It's there again at the end of the page, so nobody has to scroll up for it.
2. **The folder the piece is in**, drawn as on the Portfolio: kraft paper with its tab. For a piece in a subfolder there are two tabs, the subfolder's in front and the section's behind it, as when the subfolder is open. Each tab is a link back to it on the Portfolio.
3. **The piece, whole**, never cropped, and never taller than the window, so once it's scrolled into view all of it can be seen at once. Nothing is drawn over it: in the window, **Full screen** sits on the picture's corner and covers a little of the art. Choosing the picture opens it full screen.
4. On a sheet of paper beside it or under it: the title, the month and year, Star's description, the tags, any other sections it's in ("Also in Past Clients", a link to each; Featured isn't named), and two buttons, **Full screen** and **Share this piece**. On a computer the sheet is beside a tall or square piece (mock-up 1) and under a wide one (mock-up 2). On a phone it's always under (mock-ups 3 and 4).
5. **More from** and the subfolder's or section's name: the row as it is on the Portfolio, in its usual order and with its arrows, without this piece. Each piece opens its own page.

- **Which folder:** a piece can be in several sections. Its page shows it in one, chosen like this:
  1. Featured is left out, unless the piece is in nothing else: it's a pick of pieces that belong somewhere already.
  2. Of the sections left, one where the piece is in a subfolder comes first, and the page shows that subfolder. Monster Mash: Sixer is loose in Original Work, but it's shown with the other Monster Mash pieces in Past Clients.
  3. Otherwise, the first in the Portfolio's order. Pit Stop at the Outer Ring Diner is loose in Original Work and Past Clients, so it's shown in Original Work, with "Also in Past Clients" on its sheet (mock-up 2).
- **What's in the row:** a subfolder's pieces; or everything in the section's row, its subfolders included, so nothing is left out without saying so. A subfolder there opens on the Portfolio, as it does today. If there's nothing else, the row and its heading aren't there.
- **Full screen** goes through the same pieces as on the Portfolio: the subfolder's, or the section's that aren't in a subfolder, starting at this one. **Close** comes back to the page. If the fan moved to another piece, that piece's page opens in this one's place, with focus on **Full screen**; so **Back** goes to where they came from, not through every piece they passed.
- **Share this piece** works as **Share this page** does in the comic reader: the phone's own share menu, or on a computer it copies the link and says **Link copied** for a few seconds. If the browser won't let it copy, the link appears under the button, selected, after **Copy this link:** (mock-up 10).
- **The date** is the month and year ("August 2026"), from the piece's **Date**. A piece without one shows no date. Nothing says "undated".
- There's no **Previous** or **Next**: the row and full screen do that.

### In search results and shared links (mock-up 6)

| What | Where it comes from | Example |
|---|---|---|
| The page's title | The piece's title, then its subfolder's or section's name | System Collapse cover · Fan Covers: The Murderbot Diaries • Kettlebird Creations |
| The description | The title, "by Star Goldberg (Kettlebird).", then Star's own description. The title makes it different for each piece, even where several share one description | "Monster Mash: Mona, by Star Goldberg (Kettlebird)." and then what Star wrote |
| The picture on a shared link | The piece, whole, on the site's paper, 1200 × 630, as the Portfolio's preview does for its newest Featured piece | |
| The picture's description | Its **Alt text**, or its title when there's none | |

- **What search engines are told about the piece** (nothing shows on the page): that it's a work of visual art by Star Goldberg, its title, date, description and tags, and that the picture's credit is "Star Goldberg (Kettlebird)". It makes no claim about copyright or licence, because some pieces are of other people's characters.
- **The path** some search engines show above a result: Portfolio › Fan Work › Fan Covers: The Murderbot Diaries › the piece.
- **The sitemap** lists every piece's page and names its picture, so image searches can find it.
- Each page has one address that counts, its own, as everywhere on the site. The window doesn't make a second one.
- Search engines decide for themselves what to list, when and in what order. New pages usually take days or weeks to appear, and some may not.

### Elsewhere on the site

- **News:** a piece's entry links to its page instead of the top of the Portfolio. (REQ-writing-3 says "Art links to the portfolio"; a piece's page is the part of the Portfolio it now links to.)
- **The RSS feed**, once it's on the site: a piece's entry links to its page too. Entries keep their own identity, so feed readers don't show old pieces as new when their links change.
- **Unchanged:** the folders, rows, subfolders, their order, sizes and addresses; full screen; what the Portfolio's and subfolders' own links show.

### What Star sees in the editor (mock-up 8)

- A piece gains **Web address**, after **Title**. Help: "Made from the title the first time you publish. Leave it as it is once people may have shared links to it. The piece's page is kettlebird.com/portfolio/ and this." Before the first publish it's empty, and it isn't required.
- There's no button beside it to make a new one from the title, since pressing it after a rename would break shared links.
- Three messages, each of which holds back **Publish** until it's put right:
  - another piece has it: "Another piece already has this web address. Clear it to get a new one when you publish." A piece made with **Duplicate** starts with this, since it copies the address too;
  - it's a section's name: "The Portfolio already uses this web address. Clear it to get a new one when you publish.";
  - it has spaces, capitals or other signs in it: "Use only small letters, numbers and dashes, like night-market."
- Clearing it, then publishing, makes one again from the title as it is then.
- **View on site**, after publishing, opens the piece's page.
- **Preview** is unchanged: it shows the piece in its window on the Portfolio, with the same title, description and tags as its page, and without **Share this piece**, since there's nothing to share yet. The page itself, and the picture a shared link shows, can't be seen before publishing, as with the site's other link previews.
- Alt text is still optional. Its reminder is unchanged.

## Mock-ups

Source: `mockups/portfolio-piece-pages/mockups.html` and `render.mjs`.

| # | What it shows | File |
|---|---|---|
| 1 | A piece's page on a computer: a tall piece in a subfolder, its two tabs, the sheet beside it, **More from** | `mockups/portfolio-piece-pages/1-page-tall-laptop.png` |
| 2 | A wide piece, in a section and no subfolder: the sheet under it | `mockups/portfolio-piece-pages/2-page-wide-laptop.png` |
| 3 | On a phone | `mockups/portfolio-piece-pages/3-page-phone.png` |
| 4 | On a phone, a square piece from Monster Mash: no date, and the description it shares with the others | `mockups/portfolio-piece-pages/4-page-plain-phone.png` |
| 5 | The Portfolio's window, as today, with the piece's address in the browser and **Share this piece** | `mockups/portfolio-piece-pages/5-window-laptop.png` |
| 6 | The link on a social site, and the page in a search | `mockups/portfolio-piece-pages/6-shared-and-found.png` |
| 7 | The other look, for Star to compare with 1: plain paper, no folder | `mockups/portfolio-piece-pages/7-other-look-plain-paper.png` |
| 8 | The editor: **Web address**, empty, filled in, and its three messages | `mockups/portfolio-piece-pages/8-editor-web-address.png` |
| 9 | At 320 pixels with text at 200%: the tabs and title wrap, nothing is cut off | `mockups/portfolio-piece-pages/9-page-large-text.png` |
| 10 | **Share this piece** after choosing it on a computer, and when copying isn't allowed | `mockups/portfolio-piece-pages/10-share-states.png` |
| 11 | The Portfolio's window on a phone, with **Share this piece** | `mockups/portfolio-piece-pages/11-window-phone.png` |
| 12 | On a phone: a picture that didn't load, and **Page not found** for a piece that's gone | `mockups/portfolio-piece-pages/12-missing-phone.png` |

Full screen looks the same from a page as from the window (design-portfolio-full-screen's mock-ups).

## States and errors

| Situation | What happens |
|---|---|
| A piece without a picture | It has no page. In the Portfolio it opens in the window, as today, and the address doesn't change. |
| A piece without a web address (published before this, and not yet given one) | The same: the window, as today, and no page. |
| No description, tags or date | That part isn't there; the title and picture always are. |
| The picture doesn't load | Its alt text shows in its place, or its title (mock-up 12); the sheet and the row still work. |
| No other pieces in the subfolder or section | No **More from**. |
| Star changes a piece's web address, or clears it and publishes | The new one works once the change is live; the old one shows **Page not found**. |
| Star unpublishes or deletes a piece | Its address shows **Page not found**. |
| **Page not found** for an address under `/portfolio/` | It gains a link to the **Portfolio**, before Comics and Writing (mock-up 12). |
| A new piece has the title of one that was deleted, or whose address changed | It may get that address, so an old link would show the new piece. |
| Star renames a piece | The page shows the new title; the address stays. |
| Star moves a piece to another folder or subfolder | The page shows it there; the address stays. |
| Without JavaScript | A piece in the Portfolio is a plain link, so it opens its page. **Full screen** and **Share this piece** aren't shown. |

## Accessibility

- The page has one main heading, the piece's title; **More from** is a heading under it.
- **Back to Portfolio** comes first on the page, before the tabs. It's a link, named in words, at least 44 pixels tall.
- The tabs are a labelled group of links, "In the Portfolio", read in order: the section, then the subfolder.
- The picture has its **Alt text**, or the title when there's none, as today. A separate piece of work would write the seven that are missing.
- **Full screen**, **Share this piece** and the arrows are buttons with names, at least 44 pixels each way; "Link copied" is announced.
- A piece in a row is a link named after the piece ("System Collapse cover"). On the Portfolio, where choosing it opens a window, a screen reader is told it opens a dialog.
- In the window, **Tab** reaches everything, the link to copy by hand included.
- Opening the window moves focus into it and closing it gives focus back, as today, whether it's closed by **✕**, Escape or **Back**.
- On a narrow screen or with large text everything stacks in one column and nothing scrolls sideways but the row (mock-up 9).
- The page moves nothing on its own.

## For the guides

- **`docs/user/viewing-artwork.md`** (fans; it stays out of the editor's help, in `FAN_GUIDES`): "Find a piece" says the address changes with the piece and **Back** closes the window; a new section, "Share a piece", covers **Share this piece** and the piece's page; "Leave full screen" says where **Close** goes from a page.
- **`docs/user/editing-your-site.md`** (Star; already in the editor's help, and already a piece's own help link): the piece's table gains **Web address**, in the words above, with its three messages. The line on the title gains that it names the piece's page.
- **`docs/user/going-live.md`** (Star; already in the help): "search results and link previews" says each piece has its own page, that its title, description and alt text are what a search and a shared link show, and that new pages take a while to be listed.
- No new guide, so nothing new in the **Help** menu. These change when the pages are built, not before, so the help never describes something that isn't there.

## Not in this design

- Prints, prices, or a "commission something like this" link on a piece's page.
- Choosing a tag to see other pieces with it.
- Writing the missing alt text and a description for each Monster Mash piece. Both would help each page be found, and the words are Star's.
- Forwarding a piece's old address when Star changes it.

## For the spec to check

- Web addresses: made on first publish; kept on rename, republish and move; made again when cleared; "-2"; the sections' names; titles with no letters; the editor's three messages; a duplicated piece; two pieces with one title published close together; the one-time filling in for published pieces, and that it changes nothing else.
- The page's folder and subfolder for a piece in several sections; the row's pieces and order; full screen's.
- The window's address, tab title and Back, with a subfolder open, after full screen, and where full screen has its own step in the browser's history (on an iPhone, closing it goes back a step, and the address must end as the piece last shown).
- Phones' share menus use the page's canonical address where there is one, so while the window is open that has to be the piece's.
- The structured data and the pictures in the sitemap against the search engines' own current documentation, including pictures kept at another address (`cdn.sanity.io`).
- One canonical address for each piece; every published piece with a picture in the sitemap once.
- The feed and News both read each piece's web address: `ART_PATH` in `src/lib/feed.ts`, `FEED_ART_QUERY` in `src/lib/queries.ts` (it doesn't read the address yet) and `newsEntries` in `src/lib/stories/sharing.ts` (the feed is pull request 225).
- Existing tests that name a piece's button in the row, News' link to `/portfolio`, or the editor's hidden web address change.

## Decisions for the lead and Star

Each says what the design does unless the answer is different.

1. **The look** (Star): the piece in its folder (mock-up 1), or on plain paper (mock-up 7). *The design uses the folder, so someone who arrives from a link sees Star's Portfolio, not a bare picture.*
2. **Choosing a piece in the Portfolio** (the lead): keep the window, or go straight to the page. *The design keeps the window: a fan looking through a row doesn't lose their place.*
3. **Clients' characters** (Star): each commissioned piece gets a page that can be found by the character's name. They're already public in the Portfolio, but not findable on their own. *The design gives every piece a page.* If a client would mind, the design would add a way to leave a piece out.

## Changes from the lead's review

- **2026-12-27, a way back to the Portfolio.** "With the kraft folder approach, it's unclear how I get back to the main portfolio page." The first draft had only the tabs, which go to the folder, and the site's menu. The page now has **Back to Portfolio** at the top and the end, in the words the stories' pages use ("Back to Writing").

## Persona walkthrough

Run for persona-fan, persona-commission-client and persona-artist on the first draft (2026-12-28). What it found and what changed:

- **Back, Forward and reloading** had gaps, and after full screen the address could have been the wrong piece's. The rule is now that the screen always matches the address, and the spec checks the iPhone case.
- **A piece in two sections** opened from Past Clients would be shared as Original Work with no sign of the other. Its sheet now says "Also in Past Clients". The rule for which section comes first was unclear about Featured, and is now three steps.
- **More from a section** left out everything in its subfolders without saying so. It's now the section's whole row.
- **The editor's address field** didn't cover clearing it, duplicating a piece, or typing something that can't be an address, and "when you publish" read as every time. All four are answered, and there's no button that would replace the address after a rename.
- **Page not found** has no Portfolio link today, though the draft said it did. It gains one.
- **The mock-ups** left out the site's menu, which is how a client gets from a piece to Commissions. It's drawn now, and frames 11 and 12 are new.
- **Copying the link by hand** wasn't described, and the window's keyboard handling would have skipped it.
- **Left as it is:** Star can't see the page or the shared picture before publishing, and an address freed by deleting a piece can be used again. Both are stated.
