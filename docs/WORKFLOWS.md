# Buyer and provider workflows

## Access and discovery, R01–R05

Guests can open offers. Register presents Buyer and Provider, then separates sellers from service providers. The first listing form collects the relevant setup details. Sign-in resumes the buyer’s open offer or routes to the correct dashboard. A buyer visiting /provider sees an access message. The API checks permissions separately.

Search supports 15 towns and 14 categories. Choose View all to find a subcategory. Filter by price, pickup, delivery or quote. Broaden an empty result to other towns. Change towns before requesting delivery or service outside the current area.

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
