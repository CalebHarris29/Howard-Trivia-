# Howard Trivia — Human Acceptance Testing Checklist

Use this blank checklist with **five student participants**. One facilitator should read each task without coaching, observe the participant, and record the result. Do not enter participant names or other identifying information; use P1–P5. Automated tests are supporting evidence, not participant results.

## Session details

| Field | Record |
| --- | --- |
| Test date | |
| Facilitator | |
| App build / commit | |
| Browser and device | |
| Participant IDs present (P1–P5) | |

Ask each participant to think aloud if comfortable. Let them attempt the task independently before offering help. Record observable behavior and brief, anonymized comments; do not mark a journey as passed unless its expected outcome is met.

**Result codes:** `P` = met expected outcome without help; `H` = met after facilitator help; `F` = did not meet expected outcome; `NR` = not run. Leave cells blank until the participant completes the journey.

## Participant journey record

| UAT | Task to read to the participant | Expected outcome | P1 | P2 | P3 | P4 | P5 | Notes / issue IDs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| UAT-01 — Start solo play | From Home, choose solo play. Try to start without a name, then enter a name and start. | A clear validation message appears for the empty name; a valid name starts a 12-tile board with score 0. | | | | | | |
| UAT-02 — Answer a question | Choose a question, try Submit before choosing an answer, then answer and continue. | Submit is unavailable until a choice is made. Feedback and score are clear, the tile is completed, and the extra-facts area is understandable. | | | | | | |
| UAT-03 — Play as teams | Start team play with two teams. Try duplicate names, correct them, miss a question, then continue to the results. | Duplicate names are rejected; the steal opportunity is understandable; results identify the winner or a tie. | | | | | | |
| UAT-04 — Customize a game | Create a game using Events and Places, 2 rows and Hard difficulty; review the preview, confirm and start. | The preview and board match the selected categories and size; all tiles show the selected difficulty's points. | | | | | | |
| UAT-05 — Finish and replay | Finish all questions, review results, choose Play Again, then exit and return Home. | Results show score and completion; Play Again starts a fresh game; Return Home reaches Home. | | | | | | |
| UAT-06 — Navigate and get help | Visit the main navigation choices, open How to Play, use the compact menu if on a narrow screen, and open an unknown route. | Navigation and breadcrumbs are clear, help explains the rules, compact navigation works, and an unknown page provides a way Home. | | | | | | |
| UAT-07 — Accessible play | Complete a question using only the keyboard. Inspect the page at 1024 px and 360 px wide if the test device allows resizing. | The question can be completed with keyboard controls; there is no horizontal page overflow at either width tested. | | | | | | |
| UAT-08 — Refresh during a game | Start a game and refresh the page. | The app returns Home and explains that the in-progress game was reset. | | | | | | |

## Findings and follow-up

| ID | UAT / participant ID | Observation or exact anonymized comment | Severity / impact | Follow-up owner | Resolved? |
| --- | --- | --- | --- | --- | --- |
| | | | | | |
| | | | | | |
| | | | | | |

## Session summary

- Participants who completed at least one journey: ____ / 5
- Journeys marked `F` or `H` that need follow-up: __________________________________
- Accessibility or usability observations: __________________________________________
- Facilitator notes / recommended changes: ___________________________________________

Do not report participant acceptance as complete until results have actually been recorded and unresolved findings reviewed.
