# Howard Trivia — Final Test Report

**Verification date:** December 8, 2026  
**Branch:** `Caleb-Updates`  
**Repository:** `CalebHarris29/Howard-Trivia-` (private)  
**Scope:** Current local source and the production build served by `vite preview`. No changes were pushed or merged.

## Executive Summary

- Final Vitest run: **204 passed, 0 failed** across 13 files.
- Final Selenium run: **24 passed, 0 failed** against the latest local production preview using headless Chrome.
- Clean dependency installation: **passed** (`npm ci` using `app/package-lock.json`; 289 packages installed).
- Production build after clean install: **passed** (`vite build`, 944 ms).
- Vitest coverage: **99.82% statements/lines (1,698/1,701), 97.67% branches (420/430), 96.77% functions (120/124)**.
- Every `src/logic` module has 100% statement coverage; combined logic branch coverage is 98.15%.
- No gameplay/scoring defect was reproduced. A new mobile-navigation test initially failed because its target had no stable test ID; adding one made the test and complete browser suite pass.
- No human manual or participant acceptance testing was conducted in this run.
- Full `npm audit` reported 12 vulnerable package entries (7 moderate, 2 high, 3 critical); `npm audit --omit=dev` reported 2 production entries (1 moderate, 1 high). The non-forced audit fix dry run found no compatible repairs; no dependency versions were changed.
- GitHub Actions and GitHub Pages were not verified by a remote run or deployment. The repository is private; the GitHub API returned zero workflows and zero workflow runs at audit time.

## Test Environment and Commands

| Area | Actual environment / command |
| --- | --- |
| Clean dependency installation | `npm --prefix app ci` (lockfile: `app/package-lock.json`; 289 packages installed) |
| App tests and coverage | Node 25.4.0, npm 11.7.0; `cd app && npm run coverage` (Vitest 2.1.9; rerun December 8) |
| Production build | `cd app && npm run build` after clean install |
| Selenium | Python 3.13.7, Selenium installed from `selenium_tests/requirements.txt` in the ignored local `.venv`; headless Chrome |
| Browser tests | `BASE_URL=http://127.0.0.1:4173/ .venv/bin/python -m unittest discover -s selenium_tests -v` |
| Browser target | Local production build served by `vite preview` at `127.0.0.1:4173` |

The December 8 Vitest rerun reported **13 test files passed and 204 tests passed**; the production build completed in **944 ms**. Selenium ran against that build and reported **24 tests in 42.059 seconds, OK**.

The clean install and build passed locally. See [Dependency Security Audit](#dependency-security-audit) for the full and production-only audit results, affected dependency paths, impact assessment and available fixes. GitHub Actions was not run remotely.

## Dependency Security Audit

**Audit date:** December 8, 2026. `npm audit` found 12 vulnerable package entries: 7 moderate, 2 high and 3 critical. `npm audit --omit=dev` found 2 production dependency entries: `react-router-dom` (moderate) and its transitive `react-router` (high). The non-forced `npm audit fix --dry-run` found no compatible repairs. npm's proposed repairs require major upgrades; none were applied to avoid unreviewed compatibility changes.

| Affected locked package | Severity | Dependency path | Advisory / impact | npm-suggested repair |
| --- | --- | --- | --- | --- |
| `@vitest/coverage-v8@2.1.9` | Critical (aggregate) | Direct dev dependency; includes `vitest` and `test-exclude` branches below | Inherits vulnerable test-runner and coverage dependencies | `@vitest/coverage-v8@5.1.2` (major) |
| `@vitest/mocker@2.1.9` | Moderate | `app → vitest@2.1.9 → @vitest/mocker` | [GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9) path traversal/arbitrary file read; [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) manual-mock code injection | `vitest@4.1.12` (major) |
| `esbuild@0.21.5` | Moderate | `app → vite@5.4.21 → esbuild` | [GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99): a website can make requests to and read responses from an exposed development server | `vite@8.4.2` (major) |
| `glob@10.5.0` | Moderate | `app → @vitest/coverage-v8@2.1.9 → test-exclude@7.0.2 → glob` | [GHSA-3g3m-2fjr-6pw4](https://github.com/advisories/GHSA-3g3m-2fjr-6pw4) cancellation bypass/filesystem traversal; [GHSA-c6wh-w8c3-cv3g](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) brace-path ignore bypass | `@vitest/coverage-v8@5.1.2` (major) |
| `minimatch@9.0.9`, `minimatch@10.2.6` | Moderate | `glob@10.5.0 → minimatch@9.0.9`; `test-exclude@7.0.2 → minimatch@10.2.6` | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) denial of service; [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) escaping-output mismatch | `@vitest/coverage-v8@5.1.2` (major) |
| `react-router@6.30.6` | High | `app → react-router-dom@6.30.6 → react-router` | [GHSA-wrjc-x8rr-h8h6](https://github.com/advisories/GHSA-wrjc-x8rr-h8h6) backslash open redirect; [GHSA-337j-9hxr-rhxg](https://github.com/advisories/GHSA-337j-9hxr-rhxg) SSR error deserialization constructor injection; [GHSA-7m2v-44vx-v55w](https://github.com/advisories/GHSA-7m2v-44vx-v55w) tab-character redirect bypass; [GHSA-x8j4-g9rr-8j87](https://github.com/advisories/GHSA-x8j4-g9rr-8j87) route-matching ReDoS | `react-router-dom@7.18.7` (major) |
| `react-router-dom@6.30.6` | Moderate (aggregate) | Direct production dependency; vulnerable `react-router` child above | Same React Router advisory set as its transitive child | `react-router-dom@7.18.7` (major) |
| `test-exclude@7.0.2` | Moderate (aggregate) | `app → @vitest/coverage-v8@2.1.9 → test-exclude` | Pulls in vulnerable `glob` and `minimatch` versions | `@vitest/coverage-v8@5.1.2` (major) |
| `tinypool@1.1.1` | Critical | `app → vitest@2.1.9 → tinypool` | [GHSA-5gmw-xhrv-c9v3](https://github.com/advisories/GHSA-5gmw-xhrv-c9v3) and [GHSA-85c8-ppgw-ccpr](https://github.com/advisories/GHSA-85c8-ppgw-ccpr): prototype-pollution gadgets leading to code execution | `vitest@4.1.12` (major) |
| `vite@5.4.21` | High (aggregate) | Direct dev dependency; also used by Vitest | Vite optimized-dependency path traversal; Windows `launch-editor` path/hash/command issues; custom-middleware cross-origin script execution and filesystem-boundary bypasses. The audit includes [GHSA-4w7w-66w2-5vf9](https://github.com/advisories/GHSA-4w7w-66w2-5vf9), [GHSA-v6wh-96g9-6wx3](https://github.com/advisories/GHSA-v6wh-96g9-6wx3), [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv), [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw), [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm), [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw), [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) and [GHSA-fx2h-pf6j-xcff](https://github.com/advisories/GHSA-fx2h-pf6j-xcff) | `vite@8.4.2` (major) |
| `vite-node@2.1.9` | Moderate (aggregate) | `app → vitest@2.1.9 → vite-node → vite@5.4.21` | Inherits Vite dependency advisories | `vitest@4.1.12` (major) |
| `vitest@2.1.9` | Critical (aggregate) | Direct dev dependency; pulls in `@vitest/mocker`, `tinypool` and `vite-node` | [GHSA-5xrq-8626-4rwp](https://github.com/advisories/GHSA-5xrq-8626-4rwp): arbitrary file read/execution when the Vitest UI server is listening; also affected by the mocker and tinypool issues above | `vitest@4.1.12` (major) |

### Relevance and remediation decision

- **Production runtime:** React Router is bundled into the browser app. The app uses `HashRouter`, fixed internal `navigate`/`Navigate` destinations and fixed internal route links; no SSR or server-side hydration is used. Therefore the SSR constructor-injection advisory does not match this architecture, and no attacker-controlled redirect destination was found in the route calls reviewed. The router is still production code: crafted paths could exercise route matching in a user's browser, so the ReDoS advisory and potential redirect behavior remain a risk worth fixing.
- **Development and CI:** Vite, esbuild, Vitest, `tinypool`, `glob`, `minimatch` and coverage tooling are dev dependencies, not part of `app/dist`. Vite/esbuild server issues matter when a development server is exposed to untrusted origins; filesystem/glob issues affect local or CI test/build processes. The critical Vitest/tinypool code-execution findings are relevant when running untrusted test/config inputs in a developer or CI process. CI currently builds/tests trusted repository code; no remote workflow is enabled.
- **Safe update decision:** no fixes are available within the current dependency major ranges according to `npm audit fix --dry-run`. The recommended fixes move React Router 6→7, Vite 5→8, Vitest 2→4 and `@vitest/coverage-v8` 2→5. Those are potentially breaking toolchain/runtime migrations and require a separate compatibility review and full validation, so they were not attempted in this pre-merge pass.
- `npm outdated` showed an unrelated `@testing-library/user-event` patch available (14.6.14 vs locked 14.6.13). It is not implicated by this audit and was left unchanged to keep the security review focused.
- **Remaining exposure:** the production Router findings and critical dev/test findings remain unresolved. Treat dependency remediation or an explicit risk acceptance as a pre-merge decision; do not claim the dependency tree is vulnerability-free.

## Unit Testing and Manual Testing

### Unit tests

**Methodology:** Vitest tests exercise pure game rules, board construction, validation, question data, and Wikipedia summary handling. Network behavior in `facts.test.js` is stubbed so these tests are deterministic; this run did not make a live Wikipedia request.

| Test file / suite | Tests | Expected result | Actual result |
| --- | ---: | --- | --- |
| `app/tests/logic/board.test.js` — points/difficulty, default and custom boards, invalid board settings | 25 | Correct board dimensions, question selection, points, and validation | 25 passed |
| `app/tests/logic/customGame.test.js` — custom settings updates and preview | 5 | Changes preserve unaffected settings and preview reflects choices | 5 passed |
| `app/tests/logic/facts.test.js` — URL, success, timeout and failure fallbacks | 11 | Valid response is shown; network, HTTP, JSON, missing-data and timeout errors fall back | 11 passed |
| `app/tests/logic/game.test.js` — `newGame`, solo answers, team turns/stealing, results | 48 | Scoring, completed tiles, turn rules, stealing order, result/tie rules and invalid moves are correct | 48 passed |
| `app/tests/logic/validation.test.js` — names, teams, game names and custom settings | 37 | Valid input is accepted; invalid, duplicate, overlong and blocked input is rejected with messages | 37 passed |
| `app/tests/questions.test.js` — question bank integrity | 8 | Question records and answer options satisfy the data contract | 8 passed |

**Unit-test total:** 134 passed, 0 failed.

**Defects / repairs:** no unit-tested gameplay or validation defect was found, so no game-rule or data-module repair was made. Wikipedia success/error behavior was tested with stubs; a live API result was not an assertion of this run.

### Manual testing

No manual test session or human participant test was conducted as part of this run. Therefore, there are no manual-test names, pass/fail counts, or participant findings to report. The existing course document contains historical walkthrough claims; they are not treated here as current evidence.

## Integration Testing

**Methodology:** React Testing Library exercises the real route table, forms, game provider, dialogs, user journeys, and accessible UI in jsdom. Axe checks run against representative routes and gameplay states. The compact navigation test stubs the narrow viewport media query.

| Test file / suite | Tests | Expected result | Actual result |
| --- | ---: | --- | --- |
| `app/tests/App.test.jsx` — app shell, routes, compact navigation, error boundary | 18 | Navigation and fallback UI work; compact menu opens, navigates and closes | 18 passed |
| `app/tests/a11y.test.jsx` — axe checks | 10 | No enabled axe violations in tested routes and game states | 10 passed |
| `app/tests/screens/create.test.jsx` — custom game setup | 7 | Settings validate, preview updates, confirmation preserves selections | 7 passed |
| `app/tests/screens/edgeCases.test.jsx` — submit error, results return, provider misuse | 3 | Errors are visible and state/navigation recover correctly | 3 passed |
| `app/tests/screens/help.test.jsx` — How to Play | 2 | Help page renders and explains the supported rules | 2 passed |
| `app/tests/screens/solo.test.jsx` — solo setup/game/results | 20 | Solo flows, scoring, feedback, completed tiles and results work | 20 passed |
| `app/tests/screens/team.test.jsx` — same-screen team setup/game/results | 10 | Team scoring, steals, rotation and winner display work | 10 passed |

**Integration-test total:** 70 passed, 0 failed.

**Defects / repairs:** the mobile-navigation coverage gap was addressed with a focused test. Its Selenium selector initially exposed that the existing compact-menu button lacked a stable test ID; the selector-only repair is recorded below. No separate gameplay defect was identified in the component tests.

## End-to-End (System) Testing

**Methodology:** Python `unittest` with Selenium drove the built app in headless Chrome against local `vite preview`. Each test opens a fresh hash route. Expected behavior was checked through visible UI and `data-testid` selectors.

### Test names and actual results

All **24 passed**:

- **Create your own:** `test_board_matches_selected_categories_size_and_difficulty`, `test_too_few_categories_is_rejected`
- **Home:** `test_home_has_four_big_actions`, `test_home_page_loads`
- **Help:** `test_how_to_play_explains_scoring_stealing_and_storage`
- **Keyboard:** `test_keyboard_only_answer`
- **Results:** `test_complete_game_shows_results_then_play_again_and_return_home`
- **Navigation and responsive layout:** `test_mobile_navigation_menu_opens_and_navigates`, `test_nav_and_breadcrumb_on_every_page`, `test_nav_login_opens_login_page`, `test_no_horizontal_scroll_at_1024_and_360`, `test_unknown_route_shows_not_found_with_return_home`
- **Solo journey:** `test_back_and_cancel_leave_setup`, `test_correct_answer_awards_points`, `test_exit_game_asks_to_confirm`, `test_missing_username_shows_error_and_stays_on_setup`, `test_refresh_resets_the_game`, `test_script_like_username_is_rejected`, `test_solo_start_shows_board_with_12_tiles_and_score_0`, `test_submit_disabled_until_option_chosen`, `test_wrong_answer_gives_0_and_closes_tile`
- **Team journey:** `test_duplicate_team_names_are_rejected`, `test_steal_banner_after_wrong_first_answer`, `test_team_game_to_results_with_winner`

**Expected result:** the built application supports the tested routes and complete solo, same-screen team, custom-game, results, keyboard, and responsive-navigation journeys.  
**Actual result:** 24 passed, 0 failed, 42.059 seconds against the rebuilt production preview.

**Not executed:** Tests against the official live site were not run because no official production URL was verified for the private repository. Firefox and Edge were not tested. A preliminary unittest discovery run without `BASE_URL` skipped all 23 tests then present; the final run set `BASE_URL` and executed all 24.

**Defect / repair:** the new mobile-menu test first timed out because the menu control did not expose a `data-testid`; the accessible button already existed. Adding the stable selector made this test and the full Selenium suite pass.

## Acceptance Testing

The Selenium cases above are **automated acceptance tests**, not human acceptance testing. They cover all eight planned journeys in the traceability matrix:

| Journey | Representative acceptance tests | Expected / actual |
| --- | --- | --- |
| UAT-01 — start solo play | `test_solo_start_shows_board_with_12_tiles_and_score_0`, `test_missing_username_shows_error_and_stays_on_setup` | Start/validation behavior matched expectations |
| UAT-02 — answer questions | `test_submit_disabled_until_option_chosen`, `test_correct_answer_awards_points`, `test_wrong_answer_gives_0_and_closes_tile` | Submission, score, feedback and tile completion matched expectations |
| UAT-03 — team play | `test_steal_banner_after_wrong_first_answer`, `test_team_game_to_results_with_winner` | Steal opportunity, team scores and winner matched expectations |
| UAT-04 — customize a game | `test_board_matches_selected_categories_size_and_difficulty`, `test_too_few_categories_is_rejected` | Board shape, difficulty and validation matched expectations |
| UAT-05 — finish and replay | `test_complete_game_shows_results_then_play_again_and_return_home` | Results, replay and return-home flow matched expectations |
| UAT-06 — navigate and get help | `test_nav_and_breadcrumb_on_every_page`, `test_how_to_play_explains_scoring_stealing_and_storage`, `test_mobile_navigation_menu_opens_and_navigates`, `test_unknown_route_shows_not_found_with_return_home`, `test_nav_login_opens_login_page`, `test_home_has_four_big_actions` | Automated navigation/help checks passed |
| UAT-07 — accessible play | `test_keyboard_only_answer`, `test_no_horizontal_scroll_at_1024_and_360`, `a11y.test.jsx` | Automated keyboard, responsive and axe checks passed; no human assistive-technology review |
| UAT-08 — refresh during a game | `test_refresh_resets_the_game` | Automated reset check passed |

**Automated acceptance result:** 24 passed, 0 failed (the acceptance cases overlap with the system suite and are not an additional 24 tests).  
**Human acceptance result:** not conducted; no participant sign-off is claimed.

No completed human acceptance-test results, participant records, or manual walkthrough results were produced in this run. The blank five-student [checklist](testing/HUMAN_ACCEPTANCE_CHECKLIST.md) is ready for use.

## Regression Testing

**Methodology:** the full Vitest coverage command was run after all test changes; the full Selenium suite was run after the functional source and browser-test changes. The production build was rebuilt. A focused `App.test.jsx` rerun verified the compact-navigation close assertion.

| Check | Expected result | Actual result |
| --- | --- | --- |
| New Selenium mobile-navigation test before repair | The test should locate the compact-menu control and complete navigation | Failed with a timeout because the control had no `data-testid="mobile-menu"` |
| Repair | Give the existing compact-menu button a stable selector without changing its accessible label or behavior | Added `data-testid="mobile-menu"` in `app/src/components/Layout.jsx` |
| Focused Vitest rerun | Compact menu opens, navigates, and closes | `app/tests/App.test.jsx`: 18 passed |
| Final Vitest regression suite | All existing and new tests pass | 204 passed, 0 failed |
| Final Selenium regression suite | All existing and new browser journeys pass | 24 passed, 0 failed |
| Production build | Build completes for deployment | Passed |

The initial failure was a **testability defect**, not evidence that the menu itself was broken: the existing menu had an accessible name but the Selenium test contract lacked a stable selector. No scoring, turn-rotation, stealing, custom-board, winner, or navigation defect was reproduced in the final suites.

## Vitest Coverage Report

Coverage is from the December 8 `npm run coverage` run. **Statements/lines: 99.82% (1,698/1,701); branches: 420/430 (97.67%); functions: 96.77% (120/124).**

| Source module | Statements | Branches |
| --- | ---: | ---: |
| `src/App.jsx` | 100% | 100% |
| `src/routes.jsx` | 100% | 100% |
| `src/strings.js` | 100% | 97.43% |
| `src/theme.js` | 100% | 100% |
| `src/components/ErrorBoundary.jsx` | 100% | 100% |
| `src/components/ExitDialog.jsx` | 100% | 100% |
| `src/components/FactsPanel.jsx` | 100% | 100% |
| `src/components/Layout.jsx` | 97.97% | 95.65% |
| `src/components/QuestionDialog.jsx` | 100% | 95.55% |
| `src/components/SetupActions.jsx` | 100% | 66.66% |
| `src/data/blocklist.js` | 100% | 100% |
| `src/game/GameContext.jsx` | 100% | 100% |
| `src/logic/board.js` | 100% | 100% |
| `src/logic/customGame.js` | 100% | 100% |
| `src/logic/errors.js` | 100% | 100% |
| `src/logic/facts.js` | 100% | 94.73% |
| `src/logic/game.js` | 100% | 100% |
| `src/logic/validation.js` | 100% | 95.83% |
| `src/screens/CreateYourOwn.jsx` | 100% | 95.65% |
| `src/screens/Home.jsx` | 100% | 100% |
| `src/screens/HowToPlay.jsx` | 100% | 100% |
| `src/screens/Login.jsx` | 100% | 100% |
| `src/screens/NotFound.jsx` | 100% | 100% |
| `src/screens/Play.jsx` | 100% | 100% |
| `src/screens/Results.jsx` | 100% | 94.11% |
| `src/screens/SoloSetup.jsx` | 100% | 100% |
| `src/screens/TeamSetup.jsx` | 100% | 100% |

All six `src/logic` modules have **100% statement coverage**. Together, they have 160/163 branches covered (**98.16%**). The requested 90% overall branch target and 100% core-logic statement target are met.

## Defects, Repairs, and Affected Files

| Finding | Cause | Repair | Affected files | Result |
| --- | --- | --- | --- | --- |
| CI push triggers did not match the repository branch names | The actual default branch is `Main` (case-sensitive), while workflows only watched lowercase `main`; the test workflow also omitted `Caleb-Updates` | Test workflow now includes `Main`, `main`, `Caleb-Updates`, and `feature/**`; deploy workflow includes `Main` and `main` | `.github/workflows/tests.yml`, `.github/workflows/deploy.yml` | YAML changed locally; remote workflow execution is not yet verified |
| README advertised the original team's Pages URL and described this repository as public | Project references had not been updated after moving to the official private repository | Replaced the old URL, identified the official repository, documented private Pages eligibility and Pages setup | `README.md`, `docs/testing/README.md` | Documentation now distinguishes current information from historical evidence |
| Compact navigation lacked a stable Selenium selector | Existing control was accessible by label but absent from the Selenium `data-testid` contract | Added `data-testid="mobile-menu"` and Vitest/Selenium mobile-navigation regression coverage | `app/src/components/Layout.jsx`, `app/tests/App.test.jsx`, `selenium_tests/test_e2e_selenium.py` | Focused and complete test suites pass |
| Global `pip install` was blocked on this macOS Python by the externally-managed-environment policy | Selenium was not installed in the system Python, and the previous README instructed a global install | Used the declared Selenium requirements in an isolated `.venv` and ignored that environment in Git | `README.md`, `.gitignore` | Selenium suite executed successfully |

No confirmed gameplay defect was found. Online multiplayer (FR11), accounts (FR14), badges (FR15), and leaderboards (FR16) remain intentionally deferred.

## Updated Requirements Traceability Summary

| Requirement | Automated evidence from this run | Status / limitation |
| --- | --- | --- |
| FR1 — solo/team setup and names | `validation.test.js`, solo/team screen tests, `test_solo_start_shows_board_with_12_tiles_and_score_0`, `test_duplicate_team_names_are_rejected` | Covered; passed |
| FR2 — category, difficulty and board size | `board.test.js`, `customGame.test.js`, `screens/create.test.jsx`, `test_board_matches_selected_categories_size_and_difficulty` | Covered; passed |
| FR3 — board and point values | `board.test.js`, `test_solo_start_shows_board_with_12_tiles_and_score_0` | Covered; passed |
| FR4–FR6 — question selection, choices, answer feedback and replay prevention | `game.test.js`, `questions.test.js`, solo tests, `test_submit_disabled_until_option_chosen`, `test_wrong_answer_gives_0_and_closes_tile` | Covered; passed |
| FR7 — extra facts and fallback | `facts.test.js` (stubbed success/error/timeout paths), `FactsPanel` UI tests, Selenium verifies panel presence | Fallback behavior passed; live Wikipedia response was not independently verified |
| FR8–FR9 — scoring and difficulty points | `game.test.js`, `board.test.js`, `test_correct_answer_awards_points`, custom-board Selenium case | Covered; passed |
| FR10 — scores, completed tiles and results | solo/team screen tests, `test_complete_game_shows_results_then_play_again_and_return_home` | Covered; passed |
| FR11 — real-time multiplayer | No test | Deferred; requires a server |
| FR12 — same-screen teams, stealing and rotation | `game.test.js`, `screens/team.test.jsx`, `test_steal_banner_after_wrong_first_answer` | Covered; passed |
| FR13 — winner and new game | `game.test.js`, `screens/team.test.jsx`, `test_team_game_to_results_with_winner` | Covered; passed |
| FR14–FR16 — accounts, badges and leaderboard | No test | Deferred |
| NF01 — navigation, help and recoverable errors | App/help/edge-case tests; Selenium back, cancel, exit, routes and help cases | Covered; passed |
| NF02 — facts timeout | `facts.test.js` timeout case | Covered with a controlled stub; passed |
| NF03 — modern browser/build | Local Vite production build and Selenium Chrome suite | Local build/Chrome passed; CI and other browsers not run |
| NF04 — accessibility and responsiveness | `a11y.test.jsx`, `test_keyboard_only_answer`, `test_no_horizontal_scroll_at_1024_and_360`, `test_mobile_navigation_menu_opens_and_navigates` | Automated checks passed; no human assistive-technology test |
| NF05 — validated input and score rules | `validation.test.js`, `game.test.js`, username/team Selenium tests | Covered; passed |
| NF06 — maintainability and CI | Workflow files reviewed and branch triggers corrected locally | Remote GitHub Actions result unavailable; see deployment status |

## Deployment and Remaining Verification

- The GitHub repository metadata reports **private** visibility and default branch **`Main`**. The old public URL belonged to a different repository and is no longer presented as the official production site.
- GitHub Actions API queries returned **0 workflows and 0 runs** at audit time; repository metadata confirms default branch **`Main`**, and the remote branch list currently contains only `Main`. The locally edited workflow files have not been pushed (per instruction), so remote activation and YAML execution are unverified.
- GitHub Pages for a private repository is plan-dependent. Confirm the account/organization plan, enable Actions, configure Pages to use **GitHub Actions**, and verify a successful deployment before publishing a production URL.
- No official live-site Selenium run was possible without a verified public production URL.
- Dependency-advisory triage is complete, but remediation or explicit risk acceptance remains outstanding for the production React Router findings and critical dev/test findings. Human participant acceptance testing, manual walkthroughs, live Wikipedia-response validation, Firefox/Edge coverage, and remote CI/deployment also remain outstanding.
- The stored evidence under `docs/testing/evidence/` and the course DOCX contain older results and original-repository references; they are historical, not results from this report. The course DOCX also contains prior human/live-site UAT pass claims and should be updated or replaced before submission.
