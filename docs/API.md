# API contract for web and future apps

## Session and state

Send JSON to /api/v1 on the site origin. All commands use POST. Read state with GET /state. Successful commands return JSON. Failures include an error message. Refresh state after success. The current web client uses a seven-day HttpOnly session cookie and stores no password in the browser application.

- /register accepts name, email, password and role. Valid roles are buyer, product and service. /login accepts email and password. Both return role. /logout invalidates the session.
- /state returns user, offers and orders. An anonymous request has no user or orders. Public offers include reputation and approved portfolio links. Providers see their hidden listings too. A service phone is available to its owner and linked requester.

## Listing and order commands

- /offer creates or edits by id. Send title, description, category, town, areas, price, unit and files. An optional subcategory must belong to that category. Products add stock, pickup and delivery. Services add experience, duration, hours and phone. /toggle takes a listing id.
- /request takes the offer id, displayed price and town. Products also require qty and method, either pickup or delivery. The response contains the order id. Keep this reference for later commands.
- /accept, /decline, /cancel, /finish and /confirm take the order id. Service acceptance requires scope. /dispute requires issue. /review requires stars and text. /report flags a review using its order id.
- /photo takes a confirmed job id and a files array with one image data URL. /approve and /withdraw take the order id and photo url. /portfolio/report takes a public photo url. GET /image/{key} returns permitted WebP bytes.

## Compatibility work before mobile

Define an OpenAPI specification, consistent error codes and retry keys before independent clients ship. Split /state into paginated feeds and private workspace endpoints. Keep contract tests for older clients. Move changes that break existing requests to a new API version.
