# Traceability matrix

Requirements are from the PRD (FR1-FR16, NF01-NF06) and the UI Design heuristic fixes. UAT ids map to the user
journeys in `docs/UI_Design_Project_Part_3.pdf`. Test files: `app/tests/**` (Vitest) and
`selenium_tests/test_e2e_selenium.py` (Selenium).

| Req | Requirement | Where | Automated tests | UAT (Selenium) | Status |
| --- | --- | --- | --- | --- | --- |
| FR1 | Start a game, enter a player/team name, choose single or team mode | `SoloSetup`, `TeamSetup`, `validation.js` | `validation.test.js`, `screens/solo.test.jsx`, `screens/team.test.jsx` | UAT-01 `test_solo_start_shows_board_with_12_tiles_and_score_0`, `test_duplicate_team_names_are_rejected` | Done |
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
| NF03 | Modern desktop browsers | Vite build, Chrome in CI | build in CI | all Selenium tests | Done |
| NF04 | Accessibility | Keyboard, labels, live regions, contrast, no colour-only meaning | `a11y.test.jsx` (axe) | `test_keyboard_only_answer`, `test_no_horizontal_scroll_at_1024_and_360` | Done |
| NF05 | Accurate scores, validated input, no unauthorized score changes | Score only changes in `submitAnswer`; pure functions | `game.test.js`, `validation.test.js` | `test_script_like_username_is_rejected` | Done (browser-only; a server is needed to prevent tampering by the player) |
| NF06 | Maintainability | Pure logic in `src/logic`, strings in `strings.js`, CI on every push and PR | all | all | Done |

### Heuristic fixes (UI Design)

| Heuristic | Fix | Tests |
| --- | --- | --- |
| 1 Visibility of status | Score, progress, whose turn, live feedback, facts loading state, results | `solo.test.jsx`, `team.test.jsx` |
| 3 User control | Back, Cancel on setup screens; Exit Game with confirmation during play | `test_back_and_cancel_leave_setup`, `test_exit_game_asks_to_confirm` |
| 5 Error prevention | Names, team names and custom settings validated before starting | `validation.test.js`, `create.test.jsx` |
| 7 Flexibility | Category, difficulty and size on one Create Your Own screen | `create.test.jsx` |
| 9 Error recovery | Every error says what went wrong and how to fix it | `validation.test.js` ("every error explains how to fix it") |
| 10 Help | How to Play page; explanation on the results screen | `help.test.jsx`, `solo.test.jsx` |
