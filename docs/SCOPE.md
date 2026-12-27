# Puluwan.lk marketplace guide

Project Jeewanaloka helps people in Sri Lanka buy local goods and hire nearby service providers. Registration and publishing are free. This release runs on one computer for review. The public website and mobile apps have yet to launch.

## What you can try today

Open http://127.0.0.1:5173 after running npm ci and npm run dev. Browse the sample offers, change Kelaniya to another town, filter by category or save a favourite. Saved items and the selected town stay in this browser.

To try a real transaction locally, register as a product provider and publish one item. In a separate private window, register as a buyer and request it. Return to the provider dashboard to accept and mark it ready. Refresh the buyer dashboard to confirm receipt and leave feedback.

## Decisions for the project owner

The following choices implement proposals from Puluwan.lk Website Requirements, version 1.0 for review, 27 December 2026, pages 1–4. Each remains open for approval.

- Accounts have one role. A provider offers either products or services. Guests browse freely. There is no public staff registration or “Others” role.
- Buyers pay providers directly. Prices use whole Sri Lankan rupees. The website records requests and confirmations. It does not collect money or calculate delivery charges.
- Search defaults to Kelaniya. With permission, the browser selects a nearby supported town within 25 km. Manual selection remains available. Approve the town list, distance method and pickup radius before expansion.
- A service call requires confirmation before sharing the buyer’s name and email. One active request per buyer and service covers repeat calls.
- Unconfirmed work stays open indefinitely. Disputes remain on hold for staff review. The owner must define response times and escalation responsibilities.
- Each confirmed transaction allows one written review with one to five stars. Reviews appear immediately. The reporting process still needs a moderator.
