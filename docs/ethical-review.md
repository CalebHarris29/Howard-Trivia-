# Ethical review: Howard Trivia

This answers the first seven items of the team's Ethical Design Checklist (UI Design, Project Part 3) for the app as
built: a browser-only game hosted on GitHub Pages, with no server, accounts or online play yet.

## 1. See whom our decisions affect

Primary stakeholders are Howard students, staff and educators. Secondary: parents, alumni and online communities.
Indirect: users with disabilities, non-native English speakers, younger players and the people named in questions.
Design choices that follow from this: plain-English copy, full keyboard support, screen-reader labels, and a
question review process so people and events are described accurately (`docs/question-review.md`).

## 2. Understand stakeholder costs and benefits

Benefits: learning Howard history in a game, friendly competition, a shared activity for groups.
Costs we addressed:
- Misinformation: every question is listed with a source and a "needs team verification" checkbox; uncertain items
  are flagged ⚠️. Nothing is presented as fact until the team has ticked it.
- Frustration for non-Howard players: the extra-fact panel after each question explains the answer in general
  terms (Wikipedia summary), and Easy-only boards are available.
- Exclusion of non-English speakers: not solved yet; all text is in `app/src/strings.js` so it can be translated.

## 3. Design to empower, not exploit

No streaks, timers, daily rewards, notifications or pay-to-win. Wrong answers never subtract points. Results screens
are neutral and encouraging ("Every game is a chance to learn something new about Howard"; "Well played, everyone")
and never rank or shame the lowest score. Ties are shown as ties.

## 4. Protect privacy and user data

The app collects only the username or team names a player types and the scores, keeps them in memory in that browser
tab, and loses them on refresh. There are no accounts, cookies, analytics or tracking. The only network request is the
Wikipedia summary for the question's topic, which sends the topic title and nothing about the player. This is stated
in plain words in the footer of every page, on the setup screens and on How to Play. The Log in page explains what
accounts would store (username, hashed password, scores) and that users would be able to delete them.

## 5. Reduce bias and improve accessibility

- Keyboard: every control is reachable and usable with Tab, Enter, Space and arrow keys (Selenium keyboard test).
- Screen readers: labelled fields, a board built as a table with column headers and a caption, tiles with descriptive
  names ("People, 200 points, answered correctly"), and an ARIA live region announcing feedback and turns.
- Not by colour alone: completed tiles say "Done" with ✓ or ✗ and a dashed outline; the team whose turn it is is
  named in text ("Red, pick a question.", "(Picking)").
- Contrast (WCAG AA): white on Howard blue 11.8:1, Howard red on white 4.6:1, body text 7.1:1 or more. Red is never
  used as text on blue (2.5:1).
- Layout: responsive, no horizontal scroll at 1024 px or 360 px (Selenium), visible focus outline, reduced-motion
  support. Automated axe checks run on every screen (`app/tests/a11y.test.jsx`).
- Bias: four categories with equal numbers of easy, medium and hard questions; the correct letter is spread across
  A-D (enforced by a test).

## 6. Test our assumptions

Automated: 200+ unit and component tests (rules, validation, every screen, axe), and Selenium end-to-end tests for
each journey including keyboard-only play. Still to do with people: play-tests with non-Howard players, players
using screen readers, and players whose first language is not English, to check that difficulty and wording are fair.

## 7. Prevent misuse and abuse

- Names are limited to 1-20 characters of letters, digits, spaces and `_ . ' -`, which rules out HTML and script
  text; React escapes all output and nothing is ever rendered as HTML.
- Abusive names are rejected by a blocklist (`app/src/data/blocklist.js`) that also catches spaced-out letters and
  common digit swaps without blocking innocent names such as "Hassan". The team should review and extend the list.
- Team names must be different. There is no leaderboard, chat or online play yet, so bots, fake accounts and
  duplicate score submissions cannot affect anyone; those protections must be added with those features.
