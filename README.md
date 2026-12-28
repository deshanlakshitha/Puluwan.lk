<div align="center">

<img src="public/pin.svg" width="60" alt="Puluwan.lk location pin" />

# Puluwan.lk

**Find local products and hire nearby service providers in Sri Lanka.**

Project Jeewanaloka · Leo Club of University of Kelaniya

[![Verify marketplace](https://github.com/deshanlakshitha/Puluwan.lk/actions/workflows/verify.yml/badge.svg)](https://github.com/deshanlakshitha/Puluwan.lk/actions/workflows/verify.yml)
![React](https://img.shields.io/badge/React-19-00694e?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-00845f?logo=nodedotjs&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-local_pilot-00694e?logo=sqlite&logoColor=white)

[Quick start](#run-on-your-computer) · [Architecture](docs/ARCHITECTURE.md) · [Workflows](docs/WORKFLOWS.md) · [Roadmap](docs/ROADMAP.md) · [Word guide](docs/Puluwan-Guide.docx)

<img src="docs/images/desktop.png" width="100%" alt="Puluwan.lk desktop pilot showing location search, categories and nearby offers in Kelaniya" />

</div>

## What you can try

<img align="right" src="docs/images/mobile.png" width="180" alt="Mobile marketplace preview" />

**Buyers** can search 14 categories, narrow results by price, pickup or delivery, and save favourites without signing in. Confirm a purchase or completed job to unlock a review.

**Product providers** can use **List for free** to publish in a category and optional subcategory. Manage availability and reserve stock when accepting an order. Both parties use the same reference until receipt.

**Service providers** can record the agreed scope after a call, mark work finished and request permission to show completed work in their portfolio.

**Project status** — Local pilot with 15 towns and fictional examples. Registration and publishing are free. Payment happens directly between participants. Mobile apps are planned after web validation.

<br clear="right" />

## How the pieces fit

```mermaid
flowchart LR
  A[React website] --> B[Express API v1]
  B --> C[(SQLite)]
  B --> D[Sharp photo processing]
  E[Planned mobile app] -.-> B
```

## Run on your computer

Clone the project first.

```sh
git clone https://github.com/deshanlakshitha/Puluwan.lk.git
cd Puluwan.lk
```

Use Node 24.12+ on the 24.x line. Run these commands in this directory.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Development includes nine read-only examples. Use a normal window for the provider and a private window for the buyer. Register, publish a new listing, then request it from the other account. Return to the dashboard or refresh to see changes. Use test identities and photos only.

For an optimized local preview, stop the development server and run `npm run build` followed by `npm start`. Examples are off by default in this mode. Both modes share .local/puluwan.sqlite. Set PORT or SAMPLES=true/false in the shell to override. This is a loopback pilot, unsuitable for public deployment.

## Project files

The v0.0 branch includes two editable hosting estimates. Both describe proposed services. The running pilot still uses local SQLite.

- [Free pilot plan](docs/Puluwan-Free-Plan.docx)
- [Paid hosting plan](docs/Puluwan-Paid-Plan.docx)

- [Editable Word guide](docs/Puluwan-Guide.docx)
- [Copyable agent prompt](AGENT_PROMPT.md) and [working agreement](AGENTS.md)
- [Scope and open decisions](docs/SCOPE.md)
- [Architecture and frameworks](docs/ARCHITECTURE.md)
- [Buyer and provider workflows](docs/WORKFLOWS.md)
- [API contract](docs/API.md)
- [Delivery plan and app roadmap](docs/ROADMAP.md)
- [Progress log](docs/PROGRESS.md)

## After each step

Install Python 3.11+ and run `python -m pip install -r requirements.txt` once. Update the Markdown sources listed above, then run `npm run docs` and `npm run check`. Save direct Word edits separately and reconcile them into Markdown before regeneration. To test the browser workflow, run `npx playwright install chromium` once, then `npm run browser` after building. Set CHROME=1 to use installed Chrome instead.

## Repository workflow

Create a branch from main, record the relevant R01–R14 requirements in your pull request and review the [automated checks](https://github.com/deshanlakshitha/Puluwan.lk/actions). The workflow tests the API, builds the website, checks documentation and exercises both marketplace flows in Chromium. It does not deploy the website.

Keep the original PDF, secrets, databases and user uploads outside Git. The generated sample photos and village artwork in public/ illustrate the pilot. No real provider endorsements are implied.
