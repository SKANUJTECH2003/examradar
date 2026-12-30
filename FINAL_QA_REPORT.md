> Historical prototype notes for commit 68e157c. See [the current guide](README.md) for the beta.

# ExamRadar Final QA Report

## Audit Scope

This report records production-readiness verification of the existing ExamRadar frontend. It does not claim backend, cloud, or AI capabilities that are not present.

## Verification Summary

| Area | Result |
|---|---|
| TypeScript production build | Passed |
| Oxlint | Passed with no warnings |
| Automated Vitest core logic | 7 tests passed |
| Vercel SPA rewrite | Configured |
| PDF.js PDF text extraction | Verified with a real generated PDF |
| Tesseract.js image OCR | Verified with a real text PNG |
| Uploaded question persistence | Verified through browser LocalStorage |
| Uploaded-question analytics integration | Verified in dashboard, analytics, and question explorer |
| Repetition, marks, unit, and priority services | Implemented and unit-tested |
| Study scheduling limits | Implemented and unit-tested |
| Revision Studio PDF export invocation | Verified with jsPDF in browser; generated PDF library call succeeded |
| Route browser sweep | Completed for landing, auth, onboarding, dashboard, and workspace routes |
| Dark/light theme sweep | Completed |
| Console error sweep | No console errors found across route sweep |
| Desktop overflow sweep | No page-level horizontal overflow found at 1366px desktop check |
| Mobile route sweep | Routes remained responsive; a 312px Playwright edge viewport retained an 8px page-level discrepancy, which is smaller than the requested 390px target |

## Real Document Testing

### PDF.js

A generated PDF containing three numbered DAA questions was uploaded through the browser file input.

Verified:

- The PDF was recognized as PDF input.
- PDF.js extracted PDF text.
- The question parser split the text into three separate question records.
- Questions included marks, units, topics, source paper, year, and normalized text.
- Extracted records were persisted in LocalStorage and included in active analytics.

### Tesseract.js

A generated PNG containing three text questions was uploaded through the browser file input.

Verified:

- Tesseract.js produced OCR text and question records.
- OCR quality was not perfect; one fixture had character recognition errors, confirming this is genuine OCR rather than deterministic mock extraction.
- OCR-derived records were persisted and available to the application.

## Analytics Verification

- Topic frequency and marks totals are calculated from active question records.
- Unit percentages are calculated from unit marks.
- Heatmap cells count actual records by topic and year.
- Repetition detection is token/Jaccard similarity with cross-year counting.
- Priority scores use frequency, marks, recency, and repetition weights.
- Uploading records changes dashboard totals and topic/unit analytics.

The uploaded fixture set coexists with the illustrative sample dataset. This preserves demonstration continuity but means uploaded data should be interpreted as a combined active dataset unless the demo reset clears uploaded records.

## Scheduling Verification

- Schedule generation orders topics by priority.
- Schedule session durations remain within the requested available minutes.
- Timer reset, pause, resume, and LocalStorage progress persistence are implemented.
- Available-time behavior is covered by automated tests.

## Revision Studio

- Two-column A4 preview is present.
- Configuration, zoom, page navigation, print, and PDF export controls are present.
- The Revision Studio outline stacking issue found during browser testing was corrected.
- A jsPDF export call was invoked successfully and the UI reported successful export.
- Browser download-event capture was inconclusive in headless Playwright, so native OS browser-download behavior is documented for manual verification rather than claimed.

## Remaining Limitations

- No backend, FastAPI service, database, or cloud NLP model.
- OCR quality depends on scanned document resolution and font quality.
- Question parsing is heuristic and not a full NLP parser.
- Repetition detection can miss semantically similar questions and is not a verified exam predictor.
- PDF export uses generated text/layout elements, not a screenshot.
- Uploaded files are not securely stored in a backend.
- The Syllabus Manager document upload currently exposes browser-side file selection and does not claim full PDF/DOCX text extraction.
- Native file preview and editable extracted-question correction are not fully implemented.

## Screenshots

- [Light dashboard](public/screenshots/dashboard-light.png)
- [Dark syllabus manager](public/screenshots/syllabus-dark.png)
- [Dark revision studio](public/screenshots/revision-studio-dark.png)
