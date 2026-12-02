# Howard Trivia

A Jeopardy-style web game about Howard University: its history, people, places, events and traditions.
Built by Software Engineering Team 4 (Caleb Harris, Evan Smiley, Samaya Bonne Annee, Deidra Pierre,
Osei Poku Amoafo).

**Live site:** https://oseipokuamoafo.github.io/jeopardy/

Everything runs in the browser (React 18, Vite, Material UI). There is no server: refreshing the page resets
the current game.

## Run it locally in VS Code

```bash
cd app
npm ci
npm run dev        # http://localhost:5173
```

Or use **Terminal → Run Task → Run app (dev server)**, or the **Run Howard Trivia in Chrome** launch
configuration.

## Tests

```bash
cd app
npm test           # Vitest unit + component tests
npm run coverage   # with coverage report
npm run build      # production build into app/dist

# End-to-end (Selenium, Python unittest). Needs Chrome.
npm run preview &                       # serves app/dist on http://localhost:4173
pip install -r ../selenium_tests/requirements.txt
cd .. && BASE_URL=http://localhost:4173/ python3 -m unittest discover -s selenium_tests -v
```

Selenium tests are skipped unless `BASE_URL` is set. CI runs them against `vite preview`; if your local
Chrome and chromedriver versions disagree, rely on the CI result.

## Testing Doc

The course Testing Doc (validation, verification, results and the Human Contribution Certificate) and the raw
test evidence are in [`docs/testing/`](docs/testing/README.md).

## GitHub workflow

- `main` is the default branch. Work on `feature/<name>` branches and open a pull request listing the
  requirement ids (FR/NF) and the tests that cover the change.
- `.github/workflows/tests.yml` runs unit/component tests with coverage, the build and Selenium on every pull
  request. It must pass before merging (Settings → Branches → branch protection on `main`).
- `.github/workflows/deploy.yml` publishes `app/dist` to GitHub Pages on every push to `main`.
  One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
  Pages on a private repository needs a paid plan, so the repository is public.

## Project layout

```
app/                React + Vite + MUI app
  src/logic/        pure game rules (no React)
  src/screens/      one file per screen
  src/data/         questions.json, blocklist
  src/strings.js    all user-facing text
  tests/            Vitest unit and component tests
selenium_tests/     end-to-end tests (data-testid contract in the file header)
docs/               question review, ethical review, traceability
```
