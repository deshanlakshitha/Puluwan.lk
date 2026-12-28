# Puluwan.LK v0.0.1

This branch combines the emerald marketplace design from v0.0.0 with the buyer and provider workflows from main.

## Run locally

Use Node.js 24.12 or newer. Run `npm ci`, then `npm run dev` and open http://127.0.0.1:5173/.

- Choose a town, search listings, filter by category, price or fulfilment, and save favourites.
- Register a product or service provider to publish listings and manage stock or jobs.
- Use a separate buyer account to message a provider, order products, request service and confirm completion. Confirmed transactions unlock reviews. Portfolio photos require buyer consent.

## Verification

Run `npm run check` for API tests and the production build. Then run `npm run browser` with Playwright Chromium installed. For Microsoft Edge in PowerShell use `$env:EDGE=1; npm run browser`.

## Data and preview

The local pilot uses a new database at `.local/puluwan.sqlite`. It does not import the earlier prototype's accounts or listings. Saved ads use browser storage. Development includes fictional examples for browsing. Use `npm run build` and `npm start` for a local production preview without examples. Payments are handled directly by participants.

The skyline and category images come from igo.lk. Some listing photos come from Unsplash. Confirm image permissions before launch.

![Puluwan.LK desktop preview](Puluwan-LK-full-page.png)
