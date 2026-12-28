---
id: spec-commission-request-form
status: implemented
derived-from:
  - design-commission-request-form#the-form: 4bd824ade481
  - design-commission-request-form#where-requests-go: c4596ea137ed
  - design-commission-request-form#accessibility: 987482ea09e1
  - docs-site-settings#open-or-close-commissions: b4f2fb316546
  - docs-site-settings#commission-requests: 6e4e1119bb23
  - story-site-request-a-commission: d7f07a4acf82
tests-commit: ac330ab4a75eeb101b4924ea9b5b68ed8237b665
unlocks:
  - tests/unit/commission-request.test.ts: the lead removed the Deadline question (2026-12-27), so its checks, its line in the email and the month in words go (AC-3, AC-4).
  - tests/unit/commission-alert.test.ts: the Discord alert no longer gives a deadline (AC-12).
  - tests/e2e/commission-form.spec.ts: the check that the date box has iOS's button look off goes with the date box; every box is still checked to stay inside the form (AC-10).
  - tests/unit/site-settings.test.ts: the banner, the closing sentence and the Contact email's help text have new words (AC-15, AC-16)
  - tests/unit/site-settings-pages.test.ts: the page has one email link, no Contact me or Ready to order?, and says it's closed once (AC-15, AC-16)
  - tests/e2e/site-settings.spec.ts: the banner has new words, and the one email link is in How it works (AC-15)
  - tests/unit/arrows.test.ts: "Email me to get started" is gone, so the drawn arrow is checked on Send request, and that button's own file is the one that must share the drawing (AC-15)
  - tests/unit/preview.test.ts: the preview's yellow line names what now goes from the page (AC-16)
  - tests/e2e/preview.spec.ts: the preview's yellow line names what now goes from the page (AC-16)
  - tests/unit/inked-buttons.test.ts: Contact me is gone, so its page has no filled button to check (AC-15)
  - tests/e2e/inked-buttons.spec.ts: Contact me is gone; the filled style is still checked on Writing (AC-15)
  - tests/e2e/inked-lines.spec.ts: the Ready to order? box is gone; the page's other boxes are still checked (AC-15)
---

# Commission request form

<!-- Technical spec for design-commission-request-form: a first version for Star to react to (the lead,
2026-12-26). -->

## Problem

The only way to ask for a commission is an email the client has to write from scratch. REQ-commissions-4 asks for a form on the site whose requests reach Star.

## User stories

- As a commission client, I want to send Star my idea and pictures from the Commissions page, so that I don't have to guess what to write. (story-site-request-a-commission)
- As Star, I want each request as an email I can reply to, so that commissions stay where I already handle them. (design-commission-request-form#personas)

## Acceptance criteria

| # | Criterion | Verified by | Source |
|---|---|---|---|
| AC-1 | While commissions are open, the Commissions page has the form **Request a commission** after How it works and any commission types (amended 2026-12-28). While they're closed there is no form. | test: unit "on the page"; e2e | docs-site-settings#open-or-close-commissions |
| AC-2 | **What would you like?** lists each published commission type in Star's order, with its price range when it has one, then "Something else, or not sure yet". With no types, it is a text box. | test: unit "on the page" | docs-site-settings#commission-requests |
| AC-3 | Name, email, what they'd like and the idea are needed; the name is at most 100 characters and the idea 5,000. Each problem shows under its question and is that question's accessible description; focus goes to the first; nothing is posted. The server makes the same checks. | test: unit "what is checked"; e2e "says what is missing" | docs-site-settings#commission-requests |
| AC-4 | The email's subject is "Commission request from (name): (what they'd like)". Its text gives the name, address, what they'd like, the number of pictures and the idea. Its reply address is the client's. Line breaks in one-line answers become spaces. | test: unit "the email" | docs-site-settings#commission-requests |
| AC-5 | A post from another site is refused (403). A post with the hidden field filled in is answered as sent, and isn't. After 5 emails in an hour from one address, more are refused (429). | test: unit "receiving a request"; e2e "the address it posts to" | story-site-request-a-commission |
| AC-6 | A good request is emailed once with its pictures, and the form is replaced by the thanks, which names the client's address and takes focus. | test: unit "receiving a request"; e2e "sends the answers" | docs-site-settings#commission-requests |
| AC-7 | Up to 4 pictures, each remade in the browser as a JPEG at most 1600 px on its longer side and at most 1,000,000 bytes, on white where it was see-through. A file that can't be read is named and left out. The server refuses more than 4, any over that size, and any that isn't a JPEG. | test: unit "receiving a request"; e2e "pictures" | docs-site-settings#commission-requests |
| AC-8 | When the email can't be sent (no password set: 503; the mail server refuses: 502; too many: 429), the client is told, keeps every answer, and is given Star's contact email. The log says why, and holds nothing the client wrote. | test: unit "receiving a request"; e2e "cannot be sent" | docs-site-settings#commission-requests |
| AC-9 | In the editor's preview, Send posts nothing and says so. | test: e2e "in the preview" | story-site-request-a-commission |
| AC-10 | At 320, 390 and 1280 px with problems showing, nothing scrolls sideways and axe finds nothing in the form; with text at 200% the page still doesn't scroll sideways. | test: e2e "reflow and axe"; e2e reflow | story-site-request-a-commission |
| AC-11 | A request sent on the deployed site arrives at commissions@kettlebird.com with its pictures, and replying to it writes to the client. | manual: send one with 4 pictures after the sending mailbox is set | docs-site-settings#commission-requests |
| AC-12 | After a request is emailed, and only then, one message is posted to the Discord webhook, if one is set: "**New commission request!** Reference pictures: (the number, or none). It's in your commissions email." It holds no name, address, choice or idea, and can't mention anyone. | test: unit "the Discord alert" | docs-site-settings#commission-requests |
| AC-13 | When Discord refuses, can't be reached or takes over 3 seconds, the client is still told that the request was sent. The log says why, and holds neither the webhook's address nor anything the client wrote. | test: unit "the Discord alert" | docs-site-settings#commission-requests |
| AC-14 | A request sent on the deployed site shows in Star's channel. | manual: send one after the webhook is set | docs-site-settings#commission-requests |
| AC-15 | While open, the page says how to ask once: the banner reads "Commissions are open."; **How it works** has four numbered steps, for getting in touch, the invoice and deposit, the sketch, and delivery; its first says to fill out the form or email, with the page's only email link. The form follows. There's no **Contact me** or Ready to order?. | test: unit "the page's words"; e2e "commissions open by default" | story-site-request-a-commission |
| AC-16 | While closed, the page has the banner with Star's note, the types, and the line about the social links, and says that commissions are closed once. The preview's yellow line names what goes: "Removed from the page: How it works, the request form and the email link". | test: unit "the page's words", "closing commissions"; e2e "closing commissions" | docs-site-settings#open-or-close-commissions |

## Scope

- In:
  - `src/components/settings/CommissionForm.astro`, and its place and the words around it in `CommissionsContent.astro`;
  - `src/lib/commissions/`: `request.ts` (the checks and the email, shared by page and server), `pictures.ts` (making pictures small), `receive.ts` (what the server does), `alert.ts` (the Discord message);
  - `src/pages/api/commission-request.ts`, made on request like the preview route; `nodemailer`;
  - `astro.config.mjs` and `.env.example`: the settings below;
  - Tests: `tests/unit/commission-request.test.ts`, `tests/unit/commission-alert.test.ts`, `tests/e2e/commission-form.spec.ts`.
- Out: terms of service, a waiting list, a copy to the client, payment, choosing the address in the editor.

## Settings

Read when a request arrives, never during a build. The first two must be set, in Vercel.

| Name | Default |
|---|---|
| `COMMISSIONS_SMTP_USER` (the full mailbox that signs in and sends) | none: the form says it can't send |
| `COMMISSIONS_SMTP_PASSWORD` (that mailbox's password) | none: the form says it can't send |
| `COMMISSIONS_EMAIL` (where requests go) | commissions@kettlebird.com |
| `COMMISSIONS_SMTP_HOST` | smtp.dreamhost.com |
| `COMMISSIONS_SMTP_PORT` | 587, with TLS required before the password is sent |
| `COMMISSIONS_DISCORD_WEBHOOK` (the Discord channel's webhook address) | none: no alert |

## APIs and assumptions

- Vercel functions allow outgoing mail on ports 465 and 587, not 25 (Vercel, "How to send emails from an application on Vercel", read 2026-12-26).
- A Vercel function accepts 4.5 MB by default (20 MB is an opt-in beta). Four pictures of 1,000,000 bytes and the text fit.
- DreamHost's server is smtp.dreamhost.com, port 587 with STARTTLS; a mailbox may send to 100 recipients an hour, and is blocked when it goes over (DreamHost help, read 2026-12-26).
- kettlebird.com's nameservers are DreamHost's. commissions@kettlebird.com is a fully hosted mailbox there, changed from forward-only so that it can sign in and send (the lead, 2026-12-26).
- A fully hosted address can't also forward, and a forward-only one can't send. Messages may be up to 40 MB as encoded; a full request is about 5.5 MB (DreamHost help, "Add or delete an email address", "Modifying an email address" and "SMTP quota limits", read 2026-12-26).
- A Discord webhook takes a POST of JSON at its own address, with no other sign-in, and answers 204. `content` is up to 2,000 characters, and an empty `allowed_mentions.parse` stops mentions. Making one needs the Manage Webhooks permission (Discord developer docs, "Webhook" and "Message", read 2026-12-26).

## Risks and decisions

- **The alert waits for the email, and the client waits for the alert,** up to 3 seconds, because a Vercel function can be stopped once it has answered.
- **The webhook's address is a secret.** Anyone who has it can post in the channel, and edit or delete the site's own messages there. If it leaks, delete the webhook in Discord and make another.
- **The count of 5 an hour is kept in memory,** so each running copy of the site counts on its own and a restart forgets. It slows a flood and doesn't rule one out. If spam comes, a Vercel Firewall rate limit on `/api/commission-request` is the next step.
- **No email goes to the client.** A form that emails whatever address is typed into it can be used to send junk to strangers.
- **Pictures are remade as JPEGs,** so what reaches Star's inbox is a picture and not another kind of file, and the place a photo was taken is dropped with the rest of its hidden data.
- **A page opened before commissions closed can still send.** Star gets an email they can decline.
- **One pull request** holds the story, design, guide, spec, tests and build, because the working form is what the lead wants Star to react to; the tests are committed before the build.
