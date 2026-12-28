# Puluwan.LK marketplace

Standalone emerald marketplace prototype for local review. This branch has its own history, separate from the existing Puluwan.lk pilot.

## Run locally

Use Node.js 24.12 or newer. Run `npm ci`, then `npm run dev` and open http://127.0.0.1:5173/.

Run `npm test` with Microsoft Edge installed to build and check the main flows using a temporary in-memory database. For a local production preview, run `npm run build` followed by `npm start`.

The app stores accounts, ads and messages in `.puluwan.sqlite` in your home directory. Saved ads use browser storage. Sample listings are for demonstration only.

The skyline and category images come from igo.lk and listing photos come from Unsplash. Confirm usage rights or replace the images before launching.

## Desktop preview

![Puluwan.LK homepage](Puluwan-LK-full-page.png)
