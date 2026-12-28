---
id: design-inked-buttons
status: approved
derived-from:
  - story-site-inked-buttons: 6be325330d4c
  - persona-artist#goals: f3044c738f84
  - persona-fan#goals: 2b047e4cae5d
  - persona-fan#skills-and-tools: 6df01b6c2a65
---

# Buttons inked on the page: design

<!-- docs/design/inked-buttons.md. The lead asked (2026-12-28) for another style for the square buttons, such as Back to
Portfolio: Star's work centres on precise inks, so they should look drawn on the page, not printed on top of it. The
lead chose the fine line from three (mock-up 1) the same day, then asked to leave the cream inside, for now. Mock-ups are in docs/design/mockups/inked-buttons/: 1 is
the choice as it was shown; 2 to 4 are pictures of the build, with Star's own work in the pages. ink.py draws the ink. With the buttons live, the lead
asked (the same day) for the outlines of text boxes and tags to follow, text boxes at panel thickness, and then for every
clean line on the site to be inked: "Every other line", with mock-ups 5 to 7. -->

## Personas

- persona-artist: wants the site to feel like Star's own style (#goals). Star inks even straight panel borders by hand, over a guide. A ruled box with a flat cream fill looks like a sticker beside that.
- persona-fan: moves through comics and art, mostly on a phone (#goals, #skills-and-tools). The buttons stay where they are, the same size and with the same words, so there's nothing new to learn.

## What's there today

The outlined buttons are drawn eight separate ways: borders of 2 or 3 px, some cream inside and some clear, some turning yellow under the pointer and some not. The black ones (**Read**, **Contact me**) differ again, and **Read** has a leaning shape and a shadow.

## The line

The ink is modelled on the caption boxes and panel borders in *A Fool's Errand* (shown in mock-up 1). Measured on the page, those lines are straight to within a pixel or two, almost one weight, with corners just softened and a slightly rough edge. So the buttons' line is:

- **Straight**, as if over a guide. Only its weight and its edge vary, by a few hundredths of its thickness. It isn't wobbly or sketchy.
- **Thin:** about 2 px, the weight of a caption box.
- **On the paper:** a few specks show where the ink missed.
- **Cream inside**, as today, for now. It's laid on thinly, so the grain of the page, the folder or the sheet shows through it.
- **Not all the same drawing:** two side by side have different lines.

## The states

One style for every one of them (mock-up 2):

| State | Look |
|---|---|
| At rest | The line, with cream inside; the arrow, icon and words in ink. |
| Pointer over it, where the device can hover | Highlighter yellow inside, like the menu's highlighter strokes, with the paper's grain showing through. |
| Pressed, or switched on (**Panel by panel**) | Inked in: filled with ink, the words cream. |
| Just done ("Link copied") | The same yellow until the words change back. |
| Can't be used | A faded, dashed outline, its dashes drawn in ink too, with nothing inside. |
| Keyboard focus | The site's purple ring, 2 px away. |

- **Main buttons**, the black ones, are a box filled in with ink, with the same rough edge and specks. They lose the leaning shape and the shadow. Under the pointer they turn yellow with ink words, like the rest.
- **Over a picture** there's no page to draw on. The arrows at the ends of a Portfolio row, and those at a comic page's edges, have solid cream and yellow, so the picture doesn't show through. On a phone the row's arrows are under the pictures, on the folder, and are like the others.
- **Nothing moves** in any state, and only colours change.

## Where it applies

| Where | Buttons |
|---|---|
| A piece's page | **Back to Portfolio** (both), **Full screen**, **Share this piece** |
| The Portfolio's rows | The two arrows |
| The comic reader | **First**, **Previous**, **Next**, **Newest** or **Last**, the edge arrows, **All pages**, **Panel by panel**, **Page size**, **Share this page** |
| Stories | **Previous chapter**, **Chapters**, **Next chapter** |
| Commissions | **Add pictures**, **Remove** (**Contact me** was filled in until 2026-12-28, when it went) |
| Writing and the shop | Filled in: **Read**, **Read it**, **Buy on Ko-fi** |

Not changed: the highlighter buttons and the menu, which are strokes of a highlighter. Every other line is below.

## Every other line

The same ink, straight and nearly even, replaces every ruled line that was left (mock-ups 5 to 7). A line keeps its place and its colour, and it's as heavy as the ruled line was, except where this table says so.

| What | Line |
|---|---|
| Boxes that hold text, or take it: cards, notices, the panels on Commissions and About, the request form and its fields, the help's tables and contents, menus, and the box with a link to copy | The panel line, 3 px. The link's box, the **Page size** menu, the list of chapters in **All pages** and the help's tables were 2 px. |
| Tags and labels: a piece's tags, genres, a story's or comic's status, page counts, the kind of news | The fine line, 2 px, like a button's |
| Picture frames: the home page's tiles, covers, portraits, thumbnails | As heavy as today, 2 or 3 px |
| Dividers and underlines: under headings, between chapters and news, inside cards and menus, in the footer | As heavy as today. The faint 1 px ones stay faint. |
| Dashed lines: an empty page's box, the line above a help page | Dashes drawn in ink, in their purple |
| A field on the form that needs fixing | The panel line in red ink |
| The phone's menu button | The fine line, and the three bars and the cross inside it the same |
| Full screen, and the **Close** button over a story's picture | The same ink in beige, on black. The story's **Close** loses its rounded ends to match. |

**Left as they are**, because ink would hurt them or they aren't ruled lines:

- **The keyboard's focus ring**, which has to stand out from the ink around it, and the yellow ring on the page you were reading in **All pages**, for the same reason.
- **Underlines in text**, which the browser fits around the letters.
- **Icons and arrows**, which are shapes and too small for the ink to show.
- **The beige edges and soft shadows of artwork on a folder**, which are paper, not lines, and the story page's typewriter, which is a drawing.
- **Full screen's working marks:** the yellow box on the small map, and the ring that turns while a picture loads.

## Mock-ups

| # | What it shows | File |
|---|---|---|
| 1 | The three looks the lead chose from, beside today's, and the line they come from | `mockups/inked-buttons/1-options.png` |
| 2 | The states: at rest, pointer over it, pressed, keyboard focus | `mockups/inked-buttons/2-states.png` |
| 3 | A piece's page on a phone | `mockups/inked-buttons/3-piece-page-phone.png` |
| 4 | A comic page on a laptop | `mockups/inked-buttons/4-comic-page-laptop.png` |
| 5 | The home page on a laptop: frames and dividers | `mockups/inked-buttons/5-home-laptop.png` |
| 6 | The commission request form on a phone: the panel line on boxes and fields | `mockups/inked-buttons/6-request-form-phone.png` |
| 7 | Full screen on a laptop: the ink in beige | `mockups/inked-buttons/7-full-screen-laptop.png` |

## States and errors

| Situation | What happens |
|---|---|
| A slow or broken connection | The drawing of the ink is part of the style sheet, so it's there whenever the page's styles are. |
| The system uses its own high-contrast colours | A plain border in the system's colour. |
| Text at 200% on a narrow phone | The line stretches to the button's size, as the border does today. |

## Accessibility

- Ink on the cream and on the yellow is at least 8:1, on the page, the sheet and the folders. With the line alone it would still be about 10:1 on the page and just over 4.5:1 on the darkest folder. The line is the same ink, above the 3:1 a button's edge needs. The other lines keep the colours they had, so their contrast doesn't change.
- Every one is at least 44 px tall. **Contact me** and **Buy on Ko-fi** were about 4 px short of that, and grow to it.
- The purple ring stays on every one, for the keyboard only (REQ-site-4). **Back to Portfolio**, **Full screen** and **Share this piece** had a slightly thicker one of their own, and now match.
- With reduced motion, colours change at once.

## What this replaces

- **design-arrows:** the look of the arrow buttons on paper (The change, "One button"): the 3 px border, and the flat cream and yellow, which now let the paper through. Their shape, sizes, places and names are unchanged. Their dashed state and dark version keep their colours and weight, with the lines drawn in ink.
- **design-portfolio-piece-pages, design-comic-share-and-announce, design-commission-request-form:** the look of the bordered buttons in their mock-ups.
- **The earlier designs of each page:** the look of the borders and dividers in their mock-ups, not their places.
- **The style guide:** "Arrows and navigation buttons" gets the new look, and sections on buttons and on lines go before it.

## For the guides

Nothing. The guides name the buttons by their words, and say that one you can't use is faded with a dashed edge, which stays true.

## For the spec to check

- Every button in "Where it applies" has the one shared style.
- The states above, on each kind of button; hover only where the device can.
- The plain border in forced colours.
- The buttons' names, places and sizes don't change.
- No ruled line is left on any page, except those in "Left as they are".

## Decisions

1. The fine line, not the panel line or the coloured-in one (the lead, 2026-12-28, from mock-up 1).
2. The cream stays inside the line, for now (the lead, the same day). The colours are set in one place in the site's styles, so going to the line alone is one small change. **Full screen**, **Share this piece** and **Share this page** had nothing inside, and gain the cream so the set matches.
3. The arrow buttons change too, so the set matches. The mock-ups the lead chose from showed them that way.
4. One shared style instead of eight, so they can't drift apart again.
5. Every other clean line is inked too, text boxes at panel thickness (the lead, 2026-12-28, with the buttons live).
