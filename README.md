# Howard Trivia

A Jeopardy-style web game about Howard University: its history, people, places, events and traditions.
Built by Software Engineering Team 4 (Caleb Harris, Evan Smiley, Samaya Bonne Annee, Deidra Pierre,
Osei Poku Amoafo).

**Official repository:** https://github.com/CalebHarris29/Howard-Trivia-

The official repository is private, so there is no verified public production URL. GitHub Pages for a private
repository requires a GitHub plan that supports private Pages; enable Pages with **GitHub Actions** as the source
before expecting the deploy workflow to publish the app.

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
cd ..
python3 -m venv .venv
source .venv/bin/activate
pip install -r selenium_tests/requirements.txt
cd app && npm run preview               # serves app/dist on http://localhost:4173
# In a second terminal, from the repository root with .venv activated:
BASE_URL=http://localhost:4173/ python -m unittest discover -s selenium_tests -v
```

Selenium tests are skipped unless `BASE_URL` is set. Selenium Manager resolves a matching ChromeDriver.

## Testing Doc

The course Testing Doc (validation, verification, results and the Human Contribution Certificate) and the raw
test evidence are in [`docs/testing/`](docs/testing/README.md).

## GitHub workflow

- `Main` is the default branch. Work on `Caleb-Updates` or `feature/<name>` branches and open a pull request listing the
  requirement ids (FR/NF) and the tests that cover the change.
- `.github/workflows/tests.yml` runs unit/component tests with coverage, the build and Selenium on pull requests
  and pushes to `Main`, `main`, `Caleb-Updates` and `feature/**`.
- `.github/workflows/deploy.yml` publishes `app/dist` after pushes to `Main` or `main`. Confirm Actions is enabled
  and configure **Settings → Pages → Build and deployment → Source: GitHub Actions**. The private repository
  needs a GitHub plan that supports Pages for private repositories.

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
