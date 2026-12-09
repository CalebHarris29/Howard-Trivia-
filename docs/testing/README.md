# Testing

- **Current run:** see [the final test report](../FINAL_TEST_REPORT.md) for the December 8 clean-install, full
  dependency audit, Vitest, build and Selenium verification, plus the updated traceability summary.
- **Human acceptance testing:** use the [five-participant checklist](HUMAN_ACCEPTANCE_CHECKLIST.md). It is a blank
  template; no participant results are claimed.
- **Testing Doc** (course template): [Howard_Trivia_Testing_Doc.docx](Howard_Trivia_Testing_Doc.docx). Open it in Word,
  or upload it to Google Drive and open with Google Docs. Press "Update field" (Word) if the contents list is empty.
- The course DOCX is a historical snapshot and contains claims of prior live-site and manual UAT results. Those
  claims are not evidence of the current run; update or replace the DOCX before submitting it as current evidence.
- **Historical raw evidence** from December 2, 2026, referenced by the course Testing Doc; it predates this audit
  and is not evidence of this run. The Selenium live-site log points to the original repository:
  - `evidence/vitest-output.txt`: previous Vitest test names and results (203 tests)
  - `evidence/vitest-junit.xml`: the same results as JUnit XML
  - `evidence/coverage-summary.json`: per-file coverage numbers
  - `evidence/selenium-local-output.txt`: previous run of 23 Selenium tests against a production build
  - `evidence/selenium-live-output.txt`: previous run against the original GitHub Pages site
- Traceability matrix: [../TRACEABILITY.md](../TRACEABILITY.md)
