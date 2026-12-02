# Testing

- **Testing Doc** (course template): [Howard_Trivia_Testing_Doc.docx](Howard_Trivia_Testing_Doc.docx). Open it in Word,
  or upload it to Google Drive and open with Google Docs. Press "Update field" (Word) if the contents list is empty.
- **Raw evidence** from the final run (December 2, 2026), referenced by the Testing Doc:
  - `evidence/vitest-output.txt`: every Vitest test name and result, plus the coverage table (203 tests, all passed)
  - `evidence/vitest-junit.xml`: the same results as JUnit XML
  - `evidence/coverage-summary.json`: per-file coverage numbers
  - `evidence/selenium-local-output.txt`: Python `unittest -v` report of the 23 Selenium tests against the production build
  - `evidence/selenium-live-output.txt`: the same 23 tests against the live GitHub Pages site
- Traceability matrix: [../TRACEABILITY.md](../TRACEABILITY.md)
