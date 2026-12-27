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
