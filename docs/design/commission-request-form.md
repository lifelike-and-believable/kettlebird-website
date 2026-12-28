---
id: design-commission-request-form
status: approved
derived-from:
  - story-site-request-a-commission: d7f07a4acf82
  - persona-commission-client#goals: 94a5f248cb6c
  - persona-commission-client#frustrations: bf4363305ada
  - persona-artist#goals: f3044c738f84
  - requirements-commissions#REQ-commissions-4: 178a63d654c3
---

# Commission request form: design

<!-- docs/design/commission-request-form.md. The lead asked (2026-12-26) for a working form in the site's style, so
Star can say what to add or change. It is a first version to react to, not a settled one: "Questions for Star"
lists what it leaves open. The mock-ups are screenshots of the build (render.mjs), in
docs/design/mockups/commission-request-form/. -->

## Personas

- persona-commission-client: wants to start a request without back-and-forth about what to send (#goals), and is frustrated by writing a long email and then being asked for details they could have given at the start (#frustrations). The form asks for those details once.
- persona-artist: opens and closes commissions as circumstances change (#goals). The form follows the same switch, and requests arrive as email, which Star already uses for commissions.

## The form

It sits on the Commissions page after How it works (and the commission types, once there are some), headed **Request a commission** (mock-up 1), and shows only while commissions are open. The page's words are under The page's words, below.

| Question | Kind | Needed |
|---|---|---|
| **Your name** | A line | Yes |
| **Your email** | A line | Yes |
| **What would you like?** | A list of Star's commission types with their prices, then "Something else, or not sure yet". With no commission types published, a line for the client's own words | Yes |
| **Your idea** | A few lines, up to 5,000 characters. Hint: "Who or what should I draw? Add the pose, mood, colours and background, if you know them." | Yes |
| **Reference pictures** | **Add pictures**, up to 4. Each shows small with its name and **Remove** | No |

There's no question about a deadline (the lead, 2026-12-27, after the first version had one).

Then "Your request comes to me by email. The site doesn't keep a copy." and **Send request**.

- **Something missing** (mock-up 3): each problem is written under its question in dark red, with the box outlined in the same colour, and the cursor goes to the first. A problem clears as its answer changes.
- **Sent** (mock-up 5): the form gives way to a green box: "Thank you! Your request is on its way." and "I'll reply to dana@example.com as soon as I can."
- **Not sent** (mock-up 6): "Your request couldn't be sent. Nothing you wrote is lost: try again, or email me at …", with Star's contact email. The form stays filled in.
- **In the editor's preview,** the form can be tried, and Send says "This is a preview, so nothing was sent."
- **Without JavaScript,** a line says to email instead.

## The page's words

The lead asked (2026-12-28) for the page's text to be cleaned up: "It should basically be: fill out form or, alternately, email." It asked for a request in four places, and they disagreed: the banner said to email, step 1 and **Ready to order?** said the form or email, and then came the form. Now it's said once.

- **The banner** says only "Commissions are open." Its **Contact me** button goes.
- **How it works** stays as four numbered boxes, which the lead likes (2026-12-28), so a client can see what to expect:
  1. **Get in touch:** "Fill out the form below or, if you'd rather, email me. Tell me your idea and what you'd like, and add any reference pictures." This is the only place that says how to ask, and **email me** is the only email link.
  2. **Approval & payment:** "I'll confirm I'm available and send an invoice. Work starts once the deposit is paid."
  3. **Sketch & feedback:** "You'll get a sketch to approve before I finish the piece." It doesn't promise linework and colour, because the menu sells sketches and lines on their own.
  4. **Delivery:** "You'll get high-resolution digital files once the balance is paid."
- **The form** comes next. Above its questions it only says "Everything is needed unless it says optional."
- **Gone:** **Ready to order?**, with its email button.
- **Closed:** the orange banner and Star's note, then, at the end, "To hear when they open, follow me on the social links at the bottom of the page." "These are the kinds of commission I take…" and a second "Commissions are closed for now." go.

Mock-ups 1 to 6 are from before this, and mock-ups 7 and 8 show it.

## The look

The Commissions page's own parts: a beige panel with a 3px ink border and sharp corners, Nunito 700 for the heading and labels, DM Sans for the rest, white boxes with 3px ink borders, the site's drawn triangle on the list, flat buttons that turn yellow under a pointer, and the green highlighter for Send. The name and email sit side by side on a laptop and one under the other on a phone; the rest take the full width.

## Where requests go

By email to commissions@kettlebird.com (the lead, 2026-12-26: "for now"), with the client's address as the reply address. It's a full mailbox at DreamHost (the lead, 2026-12-26), so the site can sign in to it to send as well. Where requests go and which mailbox sends are both settings of the site, so they can change without a change to the code. Nothing is stored: Sanity's content is public, so a request must never go there (epic-content-editing, out of scope).

## The Discord alert

Star asked (through the lead, 2026-12-26) to be told on Discord when a request comes in. The email stays the request; the alert says to go and look. After each request is emailed, the site posts one message in a Discord channel Star chooses:

> **New commission request!** Reference pictures: 2. It's in your commissions email.

- **It leaves out the client's name, address, choice and idea.** Everyone in the channel can read it, and Discord keeps it, while the form tells the client that their request comes to Star by email.
- **It never gets in the way.** If Discord is down or the channel's link stops working, the email has still gone and the client still sees the thanks.
- **It's off until it's set up.** The channel's link is a setting of the site, kept secret, because anyone who has it can post in the channel.

## Accessibility

- Every question has a visible label; its hint and its problem are read with it. Problems are words as well as colour; the red (#a3182a) is 6.8:1 on the panel.
- After Send, focus goes to the first problem, or to the thanks. "Not sent" is announced.
- Text in boxes is at least 1rem, so iPhones don't zoom in. Nothing scrolls sideways at 320 px, or with text at 200%.

## Mock-ups

| # | What it shows | File |
|---|---|---|
| 1 | The Commissions page on a laptop | `mockups/commission-request-form/1-page-laptop.png` |
| 2 | The form filled in, on a laptop | `mockups/commission-request-form/2-filled-laptop.png` |
| 3 | Sent with nothing filled in, on a phone | `mockups/commission-request-form/3-problems-phone.png` |
| 4 | Filled in, on a phone | `mockups/commission-request-form/4-filled-phone.png` |
| 5 | Sent, on a phone | `mockups/commission-request-form/5-sent-phone.png` |
| 6 | Not sent, on a laptop | `mockups/commission-request-form/6-not-sent-laptop.png` |
| 7 | The page's words, on a laptop | `mockups/commission-request-form/7-words-laptop.png` |
| 8 | The page's words, on a phone | `mockups/commission-request-form/8-words-phone.png` |

## For the guide

A new section of Star's Site settings guide, "Commission requests": what the form asks, where requests arrive, how to reply. It isn't a guide of its own, so the help's list doesn't change.

## Questions for Star

1. Is anything missing? Candidates: a budget, how many characters, personal or commercial use, a social handle.
2. Is anything there that you wouldn't ask, or would ask differently?
3. Should clients agree to terms before sending? The terms aren't written yet.
4. Should the form say what you won't draw?
5. While commissions are closed, should it stay hidden, or take names for a waiting list?
6. Should the client get a copy of their request by email?
