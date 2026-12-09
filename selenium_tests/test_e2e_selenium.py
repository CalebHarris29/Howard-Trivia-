"""End-to-end tests for Howard Trivia (Python unittest + Selenium).

Skipped unless BASE_URL is set, e.g.
    BASE_URL=http://localhost:4173/ python -m unittest discover -s selenium_tests -v

data-testid contract (do not rename; add new ids here when you add controls):
    home                        Home page container
    nav-solo, nav-team, nav-create, nav-login, nav-help    top navigation
    mobile-menu                 button that opens the compact navigation
    breadcrumb                  breadcrumb trail (every page)
    setup-name                  username <input> (solo setup)
    setup-start                 Start button
    team-name-<n>               team name <input>, n = 1..4
    back, cancel                Back / Cancel buttons on setup screens
    board                       the game board
    tile-<row>-<col>            board tile <button> (only tiles use the tile- prefix)
    question-text               question text in the question dialog
    option-<A..D>               answer option <label>
    submit-answer               Submit button (disabled until an option is chosen)
    feedback                    Correct / Incorrect message
    score                       solo score: the number only
    team-score-<name>           a team's score
    steal-banner                shown when another team may steal
    exit-game                   Exit Game button (asks for confirmation)
    exit-dialog, exit-confirm, exit-cancel   Exit confirmation dialog
    question-dialog, continue, answering-team, facts-panel, fact-text   question dialog parts
    progress, turn              "N of M questions done", "<team>, pick a question."
    team-count-<n>              number-of-teams choice (2..4)
    online-note                 "Online play is coming later" note on team setup
    create-setup, category-<name>, difficulty-<mode>, rows-<n>, game-name, board-preview
    confirm-dialog, confirm-start, confirm-back   Create Your Own confirm step
    final-score, final-score-<name>, completed-count   results details
    reset-notice                shown on Home after a refresh dropped the game
    home-solo, home-team, home-create, home-help   Home actions
    login, not-found, how-to-play                  page containers
    results, winner             results screen and winner / tie message
    play-again, return-home, new-game   results actions
    error-message               validation or error message
"""
import json
import os
import pathlib
import unittest

BASE_URL = os.environ.get("BASE_URL")
QUESTIONS = json.loads(
    (pathlib.Path(__file__).resolve().parent.parent / "app" / "src" / "data" / "questions.json").read_text("utf-8")
)
ANSWER_BY_TEXT = {q["text"]: q["correct"] for q in QUESTIONS}


@unittest.skipUnless(BASE_URL, "BASE_URL not set; skipping browser tests")
class E2ETestCase(unittest.TestCase):
    driver = None

    @classmethod
    def setUpClass(cls):
        from selenium import webdriver

        options = webdriver.ChromeOptions()
        options.add_argument("--headless=new")
        options.add_argument("--window-size=1280,900")
        options.add_argument("--no-sandbox")
        options.add_argument("--disable-dev-shm-usage")
        cls.driver = webdriver.Chrome(options=options)
        cls.driver.implicitly_wait(0)

    @classmethod
    def tearDownClass(cls):
        if cls.driver:
            cls.driver.quit()

    # Helpers -----------------------------------------------------------
    def open(self, route=""):
        """Open a hash route, e.g. open('setup/solo')."""
        url = BASE_URL.rstrip("/") + "/" + f"#/{route}"
        # Load a blank page first: changing only the hash would not reload the app,
        # so state from the previous test (an open game or dialog) would leak in.
        self.driver.get("about:blank")
        self.driver.get(url)

    def by_testids(self, prefix):
        from selenium.webdriver.common.by import By

        return self.driver.find_elements(By.CSS_SELECTOR, f'[data-testid^="{prefix}"]')

    def type_into(self, testid, text):
        el = self.by_testid(testid)
        el.clear()
        el.send_keys(text)

    def start_solo(self, name="Bison"):
        self.open("setup/solo")
        self.type_into("setup-name", name)
        self.by_testid("setup-start").click()
        self.by_testid("board")

    def start_teams(self, names):
        self.open("setup/team")
        if len(names) != 2:
            self.by_testid(f"team-count-{len(names)}").click()
        for i, n in enumerate(names, start=1):
            self.type_into(f"team-name-{i}", n)
        self.by_testid("setup-start").click()
        self.by_testid("board")

    def wait_until(self, fn, timeout=5):
        from selenium.webdriver.support.ui import WebDriverWait

        return WebDriverWait(self.driver, timeout).until(lambda d: fn())

    def answer(self, correct=True, letter=None):
        """Answers the open question; returns the feedback text."""
        text = self.by_testid("question-text").text
        right = ANSWER_BY_TEXT[text]
        if letter is None:
            letter = right if correct else next(x for x in "ABCD" if x != right)
        self.by_testid(f"option-{letter}").click()
        self.by_testid("submit-answer").click()
        return self.by_testid("feedback").text

    def close_question(self):
        self.by_testid("continue").click()
        self.wait_until(lambda: not self.by_testids("question-dialog"))

    def play_tile(self, row, col, correct=True):
        self.by_testid(f"tile-{row}-{col}").click()
        feedback = self.answer(correct)
        self.close_question()
        return feedback

    def by_testid(self, testid, timeout=5):
        from selenium.webdriver.common.by import By
        from selenium.webdriver.support import expected_conditions as EC
        from selenium.webdriver.support.ui import WebDriverWait

        return WebDriverWait(self.driver, timeout).until(
            EC.visibility_of_element_located((By.CSS_SELECTOR, f'[data-testid="{testid}"]'))
        )


class HomeTests(E2ETestCase):
    def test_home_page_loads(self):
        self.open()
        home = self.by_testid("home")
        self.assertIn("Howard Trivia", home.text)
        self.assertEqual(self.driver.title, "Howard Trivia")

    def test_home_has_four_big_actions(self):
        self.open()
        for testid in ("home-solo", "home-team", "home-create", "home-help"):
            self.assertTrue(self.by_testid(testid).is_displayed())


class ShellTests(E2ETestCase):
    ROUTES = ["", "setup/solo", "setup/team", "create", "how-to-play", "login", "no-such-page"]

    def test_nav_and_breadcrumb_on_every_page(self):
        for route in self.ROUTES:
            with self.subTest(route=route):
                self.open(route)
                for testid in ("nav-solo", "nav-team", "nav-create", "nav-help", "nav-login", "breadcrumb"):
                    self.by_testid(testid)

    def test_nav_login_opens_login_page(self):
        self.open()
        self.by_testid("nav-login").click()
        self.assertIn("coming soon", self.by_testid("login").text.lower())

    def test_unknown_route_shows_not_found_with_return_home(self):
        self.open("no-such-page")
        self.by_testid("not-found")
        self.by_testid("return-home").click()
        self.by_testid("home")

    def test_no_horizontal_scroll_at_1024_and_360(self):
        for width in (1024, 360):
            with self.subTest(width=width):
                self.driver.set_window_size(width, 900)
                self.open()
                self.by_testid("home")
                overflow = self.driver.execute_script(
                    "return document.documentElement.scrollWidth - document.documentElement.clientWidth"
                )
                self.assertLessEqual(overflow, 0)
        self.driver.set_window_size(1280, 900)

    def test_mobile_navigation_menu_opens_and_navigates(self):
        self.driver.set_window_size(360, 900)
        try:
            self.open()
            self.by_testid("mobile-menu").click()
            self.by_testid("nav-help").click()
            self.by_testid("how-to-play")
        finally:
            self.driver.set_window_size(1280, 900)


class SoloJourneyTests(E2ETestCase):
    """UAT: Journey 1 (start a solo game) and Journey 2 (answer a question)."""

    def test_solo_start_shows_board_with_12_tiles_and_score_0(self):
        self.start_solo()
        self.assertEqual(len(self.by_testids("tile-")), 12)
        self.assertEqual(self.by_testid("score").text, "0")

    def test_missing_username_shows_error_and_stays_on_setup(self):
        self.open("setup/solo")
        self.by_testid("setup-start").click()
        self.assertIn("Enter a name", self.by_testid("error-message").text)
        self.assertFalse(self.by_testids("board"))

    def test_script_like_username_is_rejected(self):
        self.open("setup/solo")
        self.type_into("setup-name", "<script>alert(1)</script>")
        self.by_testid("setup-start").click()
        self.assertIn("Use only letters", self.by_testid("error-message").text)

    def test_back_and_cancel_leave_setup(self):
        self.open()
        self.by_testid("nav-solo").click()
        self.by_testid("back").click()
        self.by_testid("home")
        self.open("setup/solo")
        self.by_testid("cancel").click()
        self.by_testid("home")

    def test_submit_disabled_until_option_chosen(self):
        self.start_solo()
        self.by_testid("tile-1-1").click()
        submit = self.by_testid("submit-answer")
        self.assertFalse(submit.is_enabled())
        self.by_testid("option-C").click()
        self.assertTrue(submit.is_enabled())

    def test_wrong_answer_gives_0_and_closes_tile(self):
        self.start_solo()
        self.by_testid("tile-1-1").click()
        feedback = self.answer(letter="A")  # never correct for the first easy question
        self.assertIn("Incorrect", feedback)
        self.assertIn("The correct answer is", feedback)
        self.by_testid("facts-panel")
        self.close_question()
        self.assertEqual(self.by_testid("score").text, "0")
        self.assertFalse(self.by_testid("tile-1-1").is_enabled())

    def test_correct_answer_awards_points(self):
        self.start_solo()
        feedback = self.play_tile(2, 2, correct=True)
        self.assertIn("Correct! You earned 200 points.", feedback)
        self.assertEqual(self.by_testid("score").text, "200")
        self.assertFalse(self.by_testid("tile-2-2").is_enabled())

    def test_exit_game_asks_to_confirm(self):
        self.start_solo()
        self.by_testid("exit-game").click()
        self.by_testid("exit-cancel").click()
        self.wait_until(lambda: not self.by_testids("exit-dialog"))
        self.by_testid("board")
        self.by_testid("exit-game").click()
        self.by_testid("exit-confirm").click()
        self.by_testid("results")

    def test_refresh_resets_the_game(self):
        self.start_solo()
        self.driver.refresh()
        self.by_testid("reset-notice")


class ResultsJourneyTests(E2ETestCase):
    """UAT: Journey 5 (finish a game and view results)."""

    def test_complete_game_shows_results_then_play_again_and_return_home(self):
        self.start_solo()
        for r in range(1, 4):
            for c in range(1, 5):
                self.play_tile(r, c, correct=(r < 3))
        self.by_testid("results")
        self.assertEqual(self.by_testid("final-score").text, "1200")
        self.assertIn("12 of 12", self.by_testid("completed-count").text)
        self.by_testid("play-again").click()
        self.assertEqual(self.by_testid("score").text, "0")
        self.by_testid("exit-game").click()
        self.by_testid("exit-confirm").click()
        self.by_testid("return-home").click()
        self.by_testid("home")


class CreateYourOwnTests(E2ETestCase):
    """UAT: Journey 4 (customize a game)."""

    def test_board_matches_selected_categories_size_and_difficulty(self):
        from selenium.webdriver.common.by import By

        self.open("create")
        self.type_into("setup-name", "Bison")
        self.by_testid("category-People").click()
        self.by_testid("category-Miscellaneous").click()
        self.by_testid("rows-2").click()
        self.by_testid("difficulty-hard").click()
        self.assertEqual(self.by_testid("board-preview").text, "2 categories x 2 rows = 4 tiles")
        self.by_testid("setup-start").click()
        self.by_testid("confirm-start").click()
        board = self.by_testid("board")
        headers = [h.text for h in board.find_elements(By.CSS_SELECTOR, "th")]
        self.assertEqual(headers, ["Events", "Places"])
        tiles = self.by_testids("tile-")
        self.assertEqual(len(tiles), 4)
        self.assertTrue(all(t.text.startswith("300") for t in tiles))

    def test_too_few_categories_is_rejected(self):
        self.open("create")
        self.type_into("setup-name", "Bison")
        for c in ("People", "Places", "Miscellaneous"):
            self.by_testid(f"category-{c}").click()
        self.by_testid("setup-start").click()
        self.assertIn("Fix the highlighted settings", self.by_testid("error-message").text)


class TeamJourneyTests(E2ETestCase):
    """UAT: Journey 3 (team game, same screen)."""

    def test_duplicate_team_names_are_rejected(self):
        self.open("setup/team")
        self.type_into("team-name-1", "Bison")
        self.type_into("team-name-2", "bison")
        self.by_testid("setup-start").click()
        self.assertIn("Fix the highlighted team names", self.by_testid("error-message").text)

    def test_steal_banner_after_wrong_first_answer(self):
        self.start_teams(["Red", "Blue", "Gold"])
        self.by_testid("tile-1-1").click()
        feedback = self.answer(letter="A")
        self.assertIn("The answer stays hidden", feedback)
        self.assertIn("Blue", self.by_testid("steal-banner").text)

    def test_team_game_to_results_with_winner(self):
        self.start_teams(["Red", "Blue"])
        pick = 0
        for r in range(1, 4):
            for c in range(1, 5):
                self.by_testid(f"tile-{r}-{c}").click()
                if pick % 2 == 0:
                    self.answer(correct=True)  # Red's pick: Red is right
                else:
                    self.answer(correct=False)  # Blue misses
                    self.answer(correct=False)  # Red misses the steal
                self.close_question()
                pick += 1
        self.assertEqual(self.by_testid("winner").text, "Winner: Red")
        self.assertEqual(self.by_testid("final-score-Red").text, "1200")
        self.assertEqual(self.by_testid("final-score-Blue").text, "0")


class HowToPlayTests(E2ETestCase):
    def test_how_to_play_explains_scoring_stealing_and_storage(self):
        self.open()
        self.by_testid("nav-help").click()
        text = self.by_testid("how-to-play").text
        self.assertIn("steal for the full points", text)
        self.assertIn("A wrong answer earns 0", text)
        self.assertIn("Nothing is sent to a server", text)


class KeyboardTests(E2ETestCase):
    """NF04: a full question can be played with the keyboard only."""

    def test_keyboard_only_answer(self):
        from selenium.webdriver.common.keys import Keys

        self.open("setup/solo")
        name = self.by_testid("setup-name")
        name.send_keys("Keys", Keys.ENTER)
        tile = self.by_testid("tile-1-1")
        tile.send_keys(Keys.ENTER)
        self.by_testid("question-text")
        active = self.driver.switch_to.active_element
        # Tab to the first option, choose it with Space, move to D with the arrow keys.
        for _ in range(5):
            if active.get_attribute("type") == "radio":
                break
            active.send_keys(Keys.TAB)
            active = self.driver.switch_to.active_element
        self.assertEqual(active.get_attribute("type"), "radio")
        active.send_keys(Keys.SPACE)
        active.send_keys(Keys.ARROW_DOWN)
        # Tab past Exit Game (it comes first, matching the visual order) to Submit.
        submit = None
        for _ in range(3):
            self.driver.switch_to.active_element.send_keys(Keys.TAB)
            if self.driver.switch_to.active_element.get_attribute("data-testid") == "submit-answer":
                submit = self.driver.switch_to.active_element
                break
        self.assertIsNotNone(submit, "Submit was not reachable with Tab")
        submit.send_keys(Keys.ENTER)
        self.by_testid("feedback")
        # Continue is focused automatically; Enter returns to the board.
        self.driver.switch_to.active_element.send_keys(Keys.ENTER)
        self.wait_until(lambda: not self.by_testids("question-dialog"))
        self.assertFalse(self.by_testid("tile-1-1").is_enabled())


if __name__ == "__main__":
    unittest.main()
