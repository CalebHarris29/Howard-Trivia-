# Traceability matrix

Requirements are from the PRD (FR1-FR16, NF01-NF06) and the UI Design heuristic fixes. UAT-01 through UAT-05
map to the five game journeys; UAT-06 through UAT-08 cover navigation/help, accessible play and refresh behavior
from the course testing plan. Test files: `app/tests/**` (Vitest) and `selenium_tests/test_e2e_selenium.py`
(Selenium).

The [human acceptance checklist](testing/HUMAN_ACCEPTANCE_CHECKLIST.md) is a blank record sheet for five student
participants. Human acceptance testing has not yet been conducted; automated results below do not count as
participant sign-off.

| Req | Requirement | Where | Automated tests | UAT (Selenium) | Status |
| --- | --- | --- | --- | --- | --- |
| FR1 | Start a game, enter a player/team name, choose single or team mode | `SoloSetup`, `TeamSetup`, `validation.js` | `validation.test.js`, `screens/solo.test.jsx`, `screens/team.test.jsx` | UAT-01 `test_solo_start_shows_board_with_12_tiles_and_score_0`; UAT-03 `test_duplicate_team_names_are_rejected` | Done |
| FR2 | Customize categories, difficulty, board size | `CreateYourOwn`, `customGame.js`, `board.js` | `board.test.js`, `customGame.test.js`, `screens/create.test.jsx` | UAT-04 `test_board_matches_selected_categories_size_and_difficulty` | Done |
| FR3 | Jeopardy-style board by category and points | `Play` board, `board.js` | `board.test.js`, `screens/solo.test.jsx` | UAT-01 | Done |
| FR4 | Select questions by category and point value | `Play` tiles | `game.test.js` (openTile), `screens/solo.test.jsx` | UAT-02 `test_submit_disabled_until_option_chosen` | Done |
| FR5 | Multiple choice with one correct answer | `QuestionDialog`, `questions.json` | `questions.test.js` | UAT-02 | Done |
| FR6 | Validate answers, give feedback, block replayed questions | `game.js`, `QuestionDialog` | `game.test.js`, `screens/solo.test.jsx` | UAT-02 `test_wrong_answer_gives_0_and_closes_tile`, `test_correct_answer_awards_points` | Done |
| FR7 | Third-party API for extra information | `facts.js`, `FactsPanel` | `facts.test.js` (success, HTTP error, network error, timeout, bad JSON) | `test_wrong_answer_gives_0_and_closes_tile` (panel shown) | Done |
| FR8 | Correct = points, wrong = 0 | `game.js` | `game.test.js` | UAT-02 | Done |
| FR9 | Harder questions worth more | `board.js` (`POINTS`) | `board.test.js` | UAT-04 (300 for hard) | Done |
| FR10 | Show scores, completed questions, results | `Play` status bar, `Results` | `screens/solo.test.jsx` | UAT-05 `test_complete_game_shows_results_then_play_again_and_return_home` | Done |
| FR11 | Create or join real-time multiplayer sessions | — | — | — | Deferred: needs a server. Team setup says "Online play is coming later." |
| FR12 | Teams on a shared board with separate scores | `Play` (team mode), `game.js` | `game.test.js` (steal, rotation), `screens/team.test.jsx` | UAT-03 `test_steal_banner_after_wrong_first_answer` | Done (same screen) |
| FR13 | Identify the winner and start a new game | `Results` | `game.test.js` (results, ties), `screens/team.test.jsx` | UAT-03 `test_team_game_to_results_with_winner` | Done |
| FR14 | Accounts to save results (stretch) | `Login` (coming soon) | `App.test.jsx` | `test_nav_login_opens_login_page` | Deferred: needs a server |
| FR15 | Badges and achievements (stretch) | — | — | — | Deferred |
| FR16 | Leaderboard (stretch) | — | — | — | Deferred |
| NF01 | Usability | Back/Cancel/Exit everywhere, How to Play, plain errors | `screens/*.test.jsx`, `help.test.jsx` | `test_back_and_cancel_leave_setup`, `test_exit_game_asks_to_confirm`, `test_how_to_play_explains_scoring_stealing_and_storage` | Done |
| NF02 | Performance | Static site, no server round-trips; facts time out after 3 s | `facts.test.js` (timeout) | — | Done |
| NF03 | Modern desktop browsers | Vite production build, Chrome | local production build | all Selenium tests | Local build/Chrome passed; remote CI not verified |
| NF04 | Accessibility | Keyboard, labels, live regions, contrast, no colour-only meaning, compact navigation | `a11y.test.jsx` (axe), `App.test.jsx` | UAT-07 `test_keyboard_only_answer`, `test_no_horizontal_scroll_at_1024_and_360`; UAT-06 `test_mobile_navigation_menu_opens_and_navigates` | Automated checks passed; human assistive-technology review remains outstanding |
| NF05 | Accurate scores, validated input, no unauthorized score changes | Score only changes in `submitAnswer`; pure functions | `game.test.js`, `validation.test.js` | `test_script_like_username_is_rejected` | Done (browser-only; a server is needed to prevent tampering by the player) |
| NF06 | Maintainability | Pure logic in `src/logic`, strings in `strings.js`, CI triggers | all | all | Branch triggers updated locally; remote Actions not verified |

### Heuristic fixes (UI Design)

| Heuristic | Fix | Tests |
| --- | --- | --- |
| 1 Visibility of status | Score, progress, whose turn, live feedback, facts loading state, results | `solo.test.jsx`, `team.test.jsx` |
| 3 User control | Back, Cancel on setup screens; Exit Game with confirmation during play | `test_back_and_cancel_leave_setup`, `test_exit_game_asks_to_confirm` |
| 5 Error prevention | Names, team names and custom settings validated before starting | `validation.test.js`, `create.test.jsx` |
| 7 Flexibility | Category, difficulty and size on one Create Your Own screen | `create.test.jsx` |
| 9 Error recovery | Every error says what went wrong and how to fix it | `validation.test.js` ("every error explains how to fix it") |
| 10 Help | How to Play page; explanation on the results screen | `help.test.jsx`, `solo.test.jsx` |

### Acceptance journeys

The eight UATs below are the planned human scripts and their existing automated coverage. “Automated passed”
refers to the reported local runs (204 Vitest tests and 24 Selenium tests passed); the journey scripts have not
been performed by human participants. Use the linked checklist to record five student sessions without treating
automation as sign-off.

| UAT | Journey and acceptance steps | Expected result | Automated coverage | Human result |
| --- | --- | --- | --- | --- |
| UAT-01 | Start solo play: try Start with an empty name, then enter a valid name and start | Helpful validation appears first; then the default board has 12 tiles and score 0 | `test_solo_start_shows_board_with_12_tiles_and_score_0`, `test_missing_username_shows_error_and_stays_on_setup`, `test_script_like_username_is_rejected`, `test_back_and_cancel_leave_setup` | Not run |
| UAT-02 | Open a question, try Submit without a choice, answer and Continue | Submit stays disabled until an option is chosen; feedback, score, completion state and extra-facts panel are displayed; a completed tile cannot be replayed | `test_submit_disabled_until_option_chosen`, `test_correct_answer_awards_points`, `test_wrong_answer_gives_0_and_closes_tile` | Not run |
| UAT-03 | Start team play; verify duplicate names are rejected, make a wrong first answer, then finish the game | Duplicate names are rejected; the answer remains hidden during a steal opportunity; the results show a winner or tie | `test_duplicate_team_names_are_rejected`, `test_steal_banner_after_wrong_first_answer`, `test_team_game_to_results_with_winner` | Not run |
| UAT-04 | Create a custom board with Events and Places, 2 rows and Hard difficulty; confirm and start | Preview and board have 2 categories and 4 tiles; each tile is worth 300 points | `test_board_matches_selected_categories_size_and_difficulty`, `test_too_few_categories_is_rejected` | Not run |
| UAT-05 | Finish all 12 questions, choose Play Again, then exit and return Home | Results show score and completion count; Play Again resets the score; Return Home opens Home | `test_complete_game_shows_results_then_play_again_and_return_home` | Not run |
| UAT-06 | Navigate using page links, open How to Play, use the compact menu, and visit an unknown route | Navigation and breadcrumbs work, help explains the rules, compact navigation works, and an unknown route offers a way Home | `test_nav_and_breadcrumb_on_every_page`, `test_how_to_play_explains_scoring_stealing_and_storage`, `test_mobile_navigation_menu_opens_and_navigates`, `test_unknown_route_shows_not_found_with_return_home`, `test_nav_login_opens_login_page`, `test_home_has_four_big_actions` | Not run |
| UAT-07 | Play a question using only the keyboard; inspect the layout at 1024 px and 360 px widths | The question can be completed with keyboard controls and neither viewport has horizontal overflow | `test_keyboard_only_answer`, `test_no_horizontal_scroll_at_1024_and_360`; axe checks in `a11y.test.jsx` | Not run |
| UAT-08 | Start a game and refresh the page | The game returns Home and explains that the in-progress game was reset | `test_refresh_resets_the_game` | Not run |

### Dependency security review

The December 8 full `npm audit` reported **12 vulnerable package entries (7 moderate, 2 high, 3 critical)**;
`npm audit --omit=dev` reported **2 production entries (1 moderate, 1 high)**, both in the React Router runtime
dependency chain. `npm audit fix --dry-run` found no compatible repairs; all suggested fixes require major upgrades.
No dependency versions were changed. The 204-test Vitest suite, 97.67% overall branch coverage (420/430), 100%
core-logic statement coverage and 24 Selenium tests passed after the audit on the current dependency tree.

The production React Router findings and critical development/test-runner findings remain unresolved. The
[final test report](FINAL_TEST_REPORT.md) records each affected package, severity, dependency path, advisory
references, applicable environment and proposed fix. Do not treat passing tests as evidence that those
vulnerabilities are remediated.
