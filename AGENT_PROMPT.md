# Continue work on Puluwan.lk

Act as the next engineer for Project Jeewanaloka. Use the repository and the project guide below as context. Start by checking the current branch, changed files and latest progress. Follow the owner’s new request. If no task was supplied, ask which milestone to work on. Keep the responsive emerald website first and defer native apps until requested. Distinguish proposed policies from approved requirements. Do not publish, contact users or change live infrastructure without authorization.

Run npm ci on Node 24.12+ and npm run dev. Use python -m pip install -r requirements.txt for guide generation. After implementation, report files changed, tests actually run, open decisions and the next useful step.

# Puluwan.lk working agreement

Read AGENT_PROMPT.md, README.md and the current changes before editing. Treat the PDF as a review draft. Follow the owner's current task. Preserve existing work and record any changed assumptions.

For every meaningful implementation step, update docs/PROGRESS.md with the change, affected R/T IDs, tests, limitations and next action. Revise SCOPE, ARCHITECTURE, WORKFLOWS, API and ROADMAP in docs/ where affected. Update this instruction file if the process changes. Run npm run docs and npm run check. Run npm run browser for UI changes. Inspect the regenerated Word document and commit the source and generated files together. Reconcile edits from Word before regenerating. Never commit personal data or credentials.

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

# Buyer and provider workflows

## Access and discovery, R01–R05

Guests can open offers. Register presents Buyer and Provider, then separates sellers from service providers. The first listing form collects the relevant setup details. Sign-in resumes the buyer’s open offer or routes to the correct dashboard. A buyer visiting /provider sees an access message. The API checks permissions separately.

Search supports 15 pilot towns. The browser discards device coordinates after choosing a town. Buyers can broaden an empty result to other towns, then change the selection before requesting an out-of-area service or delivery.

## Product orders, R06–R07

1. The seller enters details, whole-LKR price, unit, optional photos, quantity, town and fulfilment. Preview and publish. Pause a listing or edit quantity to zero to hide it.
2. The buyer chooses quantity and method, checks the total and submits. Both parties see the same reference. Pending requests do not reserve inventory.
3. Acceptance checks available stock again and reserves it. Decline closes the request. Cancellation before fulfilment returns any reserved stock exactly once.
4. The seller marks pickup ready or delivery dispatched. The buyer confirms receipt. Only then can that buyer submit a review.

## Service jobs, R08–R12

1. Publish availability, areas, contact number, duration, self-reported experience in months and a fee. Enter zero to request a quote.
2. The client confirms Request and call. The server returns a linked reference and phone number. Desktop users can copy it. The provider records the agreed scope before accepting. A pending request may be declined or cancelled.
3. The provider marks work finished. The client confirms or raises an issue. Only confirmation increments the completed-job count. The assigned provider can then attach photos. The buyer approves each for public display. Either party may withdraw a photo. Reporting hides it.

## Reputation, R13–R14

Offer pages show a provider summary, confirmed activity and reviews across their offers. A new provider starts without a score. Two confirmed reviews of five and three stars give 4.0 from two reviews. A provider can flag feedback for review and cannot delete it.

# API contract for web and future apps

## Session and state

Send JSON to /api/v1 on the site origin. All commands use POST. Read state with GET /state. Successful commands return JSON. Failures include an error message. Refresh state after success. The current web client uses a seven-day HttpOnly session cookie and stores no password in the browser application.

- /register accepts name, email, password and role. Valid roles are buyer, product and service. /login accepts email and password. Both return role. /logout invalidates the session.
- /state returns user, offers and orders. An anonymous request has no user or orders. Public offers include reputation and approved portfolio links. Providers see their hidden listings too. A service phone is available to its owner and linked requester.

## Listing and order commands

- /offer creates an offer or edits one by id. Send title, description, category, town, areas, price, unit and files. Products add stock, pickup and delivery. Services add experience, duration, hours and phone. /toggle takes a listing id.
- /request takes the offer id, displayed price and town. Products also require qty and method, either pickup or delivery. The response contains the order id. Keep this reference for later commands.
- /accept, /decline, /cancel, /finish and /confirm take the order id. Service acceptance requires scope. /dispute requires issue. /review requires stars and text. /report flags a review using its order id.
- /photo takes a confirmed job id and a files array with one image data URL. /approve and /withdraw take the order id and photo url. /portfolio/report takes a public photo url. GET /image/{key} returns permitted WebP bytes.

## Compatibility work before mobile

Define an OpenAPI specification, consistent error codes and retry keys before independent clients ship. Split /state into paginated feeds and private workspace endpoints. Keep contract tests for older clients. Move changes that break existing requests to a new API version.

# Delivery plan and mobile roadmap

## 1. Review the local pilot

Run T01–T05 with fictional data in two browsers. Confirm the rules in SCOPE.md, product contact details and launch languages. The pilot uses English.

## Proposed discovery improvements

Test an iGo.lk-inspired “List for free” shortcut, searchable categories and price or fulfilment filters. Keep emerald branding and nearest-first results. Check whether first-time visitors can find and publish offers unaided.

## 2. Prepare a controlled web trial

- Add verified email, password recovery, sign-in throttling and revocable sessions. Use HTTPS and secure cookies. Review access tests for every private record and image.
- Build an invitation-only staff workspace with separate permissions, report queues, dispute decisions, audit history and appeal handling. Agree on consent wording, image retention and deletion. Test withdrawal against cached images.
- Replace the town sample with reviewed district and town data. Validate distance rankings and coverage with local users. Add Sinhala and Tamil with native-speaker review if approved.
- Add provider profile pages, notifications, accessible keyboard flows and low-bandwidth image sizes. Test real diallers, screen readers and interrupted requests on phones.

## 3. Launch the website after approval

Use a staging environment with sample data disabled. For a larger rollout, migrate to PostgreSQL with PostGIS and private object storage. Rehearse data import, verify stock totals and permissions, and restore a backup in isolation. Monitor errors, order failures and unresolved reports without logging personal details.

Publish only after the owner approves the domain, hosting, operating costs and support process. Keep the previous build and a verified database backup. If orders fail, suspend writes, reconcile transactions and restore a compatible release before reopening.

## 4. Build the app later

Once web workflows and API contracts are stable, use Expo with React Native for Android and iOS. Share validated data types and business-rule tests. Build native screens for search, calls, confirmations and photo consent. Add secure sign-in storage, push opt-in and safe retries. Require web and app orders to show the same stock, reference and review eligibility.

# Progress and verification record

## Initial local pilot

1. Read the four-page review draft. Mapped R01â€“R14 to access, search, product, service and reputation workflows. Recorded proposed rules for owner review.
2. Built an emerald responsive marketplace with original village artwork and nine read-only example offers. Added separate buyer and provider workspaces.
3. Implemented persistent accounts, listings, stock reservation, job agreements, photo consent and reviews. Added controls for ownership and allowed status changes.
4. Tested the API and browser workflows below. Generated the editable guide and reusable agent prompt. Prepared GitHub checks. The website runs locally.

## Checks completed locally

- T01 covered three registrations and repeat sign-in, dashboard routing in the purchase flow and rejection of buyer publishing.
- T02 covered manual location after permission denial, two eligible distances near 2 km and 6 km, and exclusion of a closer provider outside coverage.
- T03 covered excess quantity, competing orders, stock restoration, receipt and review ownership. Chrome exercised a desktop seller and mobile-width buyer through a complete purchase.
- T04 covered repeat requests, blank scope, premature uploads, cancellation and disputes. Chrome verified the agreement, completion, photo approval and withdrawal. The test sent the request through the API to avoid dialling. Real calls and visible privacy checks remain manual.
- T05 confirmed two completed jobs, a 4.0 average and duplicate rejection. The automated suite combines T04 and T05 in one test.

## How to keep the files current

After each step, record what changed, the requirement IDs, tests run, remaining risks and next action. Update affected Markdown files and run npm run docs, npm run check and the relevant browser tests. Review Word edits before regenerating. Commit related files together.

## Public source repository

Created deshanlakshitha/Puluwan.lk on GitHub. Added desktop and mobile previews, a setup guide and a diagram. The changes affect project documentation only. T01–T05 remain the regression checks. Public source access does not deploy the website.

Next, review the discovery proposal in the roadmap and confirm the pilot rules. The app remains deferred.

Repository content reference acb369656d9e8e4a
