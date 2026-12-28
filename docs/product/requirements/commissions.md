---
id: requirements-commissions
status: approved
derived-from:
  - concept: 71f8899f4b90
---

# Commissions requirements

<!-- Drafted by bootstrap from src/pages/commissions.astro. -->

## REQ-commissions-1: Open or closed

The commissions page states at the top whether commissions are open, with a way to get in touch.

## REQ-commissions-2: Types and prices

The page lists each commission type, in Star's chosen order, with its name, price range, description, example images, and delivery time. The section is hidden when there are none.

## REQ-commissions-3: How ordering works

The page explains the steps of a commission (getting in touch by the request form or by email, invoice and deposit, sketch approval, delivery), says how to ask only once, and ends with the form.

## REQ-commissions-4: Requesting a commission

A client can request a commission through a form on the site that asks for the commission type, a description, and reference images, and Star receives the request by email, with an alert on Discord if Star wants one. The email link stays available. The form is there only while commissions are open; closed, the page says so.

## Open questions

1. Terms of service say "coming soon". Who writes them, and are they a launch blocker?
2. When commissions are closed the form is hidden (design-commission-request-form). Should it take waitlist requests instead?
