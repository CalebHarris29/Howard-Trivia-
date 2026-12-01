"""End-to-end tests for Howard Trivia (Python unittest + Selenium).

Skipped unless BASE_URL is set, e.g.
    BASE_URL=http://localhost:4173/ python -m unittest discover -s selenium_tests -v

data-testid contract (do not rename; add new ids here when you add controls):
    home                        Home page container
    nav-solo, nav-team, nav-create, nav-login, nav-help    top navigation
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
    results, winner             results screen and winner / tie message
    play-again, return-home, new-game   results actions
    error-message               validation or error message
"""
import os
import unittest

BASE_URL = os.environ.get("BASE_URL")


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
        url = BASE_URL.rstrip("/") + "/" + (f"#/{route}" if route else "")
        self.driver.get(url)
        if route == "":
            # A fresh page load resets the in-browser game state.
            self.driver.execute_script("window.location.hash = '#/'")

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


if __name__ == "__main__":
    unittest.main()
