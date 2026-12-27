# Architecture and frameworks

## The pilot runs as one application

The browser renders React components from src/main.jsx. Vite bundles the site and serves it during development. The emerald palette, responsive layouts and focusable controls live in src/style.css. Plus Jakarta Sans and Lucide icons ship with the build. No external map or image service is required.

Node.js 24 runs Express. The server in server.mjs serves the site and mounts api.mjs at /api/v1. Keeping one origin simplifies session handling. A single application also lets the order and inventory updates share a database transaction.

## How information moves

- The browser requests public offers and the signed-in user’s workspace. The server checks the session and restricts private records to their participants.
- src/catalog.js filters by text, category, type and coverage before ranking by town-centre distance. Review count breaks ties. Unknown distances sort last. Pickup requires travel to the seller. Delivery and service coverage use explicit towns.
- The server validates each change and writes to SQLite. BEGIN IMMEDIATE groups stock and order changes. A failed change rolls back. The browser reloads state after writes or when the window regains focus.
- Sharp decodes supported photos and re-encodes them as WebP. The image route checks work-photo permissions on every request. People must check visible details before upload and approval.

## Storage and boundaries

The local database holds users, expiring sessions, JSON offer and order records, and image bytes. A provider owns many offers. A buyer and an offer identify each request. Orders snapshot names, price total and fulfilment. A review and work photos belong to one order. Confirmed records determine the provider’s activity count independently of ratings.

The JSON model keeps pilot setup small. Full scans, synchronous password processing and a single database writer limit traffic. Move to indexed tables, asynchronous authentication and paginated queries before public scale.
