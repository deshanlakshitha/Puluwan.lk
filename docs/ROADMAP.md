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

