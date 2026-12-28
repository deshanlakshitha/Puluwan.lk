# Progress and verification record

## Initial local pilot

The pilot implements R01–R14 with separate workspaces, stock reservations, service agreements, photo consent and reviews. The public repository deshanlakshitha/Puluwan.lk includes previews and automated checks. The website runs locally.

## Checks completed locally

- T01 covered three registrations and repeat sign-in, dashboard routing in the purchase flow and rejection of buyer publishing.
- T02 covered manual location after permission denial, two eligible distances near 2 km and 6 km, and exclusion of a closer provider outside coverage.
- T03 covered excess quantity, competing orders, stock restoration, receipt and review ownership. Chrome exercised a desktop seller and mobile-width buyer through a complete purchase.
- T04 covered repeat requests, blank scope, premature uploads, cancellation and disputes. Chrome verified the agreement, completion, photo approval and withdrawal. The test sent the request through the API to avoid dialling. Real calls and visible privacy checks remain manual.
- T05 confirmed two completed jobs, a 4.0 average and duplicate rejection. The automated suite combines T04 and T05 in one test.

## How to keep the files current

Record changes, IDs, tests, risks and next steps. Reconcile Word edits, update Markdown, run npm run docs and npm run check, then commit together.

## Marketplace update, R01–R06 and R08

Added live search, category browsing, mobile shortcuts, List for free and filters. Tested subcategory validation, coverage, quotes and price limits. Chrome covered publishing, finding a listing and both transaction flows. Next, test with local users and confirm the pilot rules. The app remains deferred.

## v0.0 hosting plans

Added editable free and paid plans in docs. No R01–R14 behaviour changed. The build, automated tests and guide checks passed. Compare quotas and backup costs before choosing a host. No deployment was made.
