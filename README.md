# Puluwan.lk

Emerald-green local marketplace pilot for Project Jeewanaloka. Built from the four-page Puluwan.lk Website Requirements v1.0 review draft. The mobile app is planned for later.

## Run on your computer

Use Node 24.12+ on the 24.x line. Run these commands in this directory.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173. Development includes nine read-only examples. Use a normal window for the provider and a private window for the buyer. Register, publish a new listing, then request it from the other account. Return to the dashboard or refresh to see changes. Use test identities and photos only.

For an optimized local preview, stop the development server and run `npm run build` followed by `npm start`. Examples are off by default in this mode. Both modes share .local/puluwan.sqlite. Set PORT or SAMPLES=true/false in the shell to override. This is a loopback pilot, unsuitable for public deployment.

## Project files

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

## First GitHub push

Create an empty private GitHub repository without a README, license or initial commit. Review the tracked files with `git ls-files`. Replace OWNER and REPOSITORY below with your actual destination.

```sh
git remote add origin https://github.com/OWNER/REPOSITORY.git
git push -u origin main
```

If origin already exists, verify it with `git remote -v` before pushing. No hosting or domain changes are made by CI. Keep the original PDF, secrets, databases and user photos out of commits. Original generated sample photos and village artwork are included in public/. No real provider endorsements are implied.
