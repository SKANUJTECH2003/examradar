# Contributing to ExamRadar

Start with one reproducible problem. Check the existing issues before opening a new one. For a larger change, agree on scope with the maintainer first.

## Report a parsing problem

Include the browser, input type, expected question count and actual result. For an OCR error, mention whether the page was scanned and whether any text was selectable. Replace real papers with a short synthetic example. Never include student records, personal details, credentials or restricted papers.

## Test a change

1. Use Node.js 22.19 and npm. Run `npm ci` and `npm run dev`.
2. Create a focused branch. Add a failing test under `src/services` for a change to parsing, scoring or scheduling.
3. Reproduce the behavior with the [sample papers](docs/samples/DAA-2023.pdf). Confirm the expected results in the [README](README.md#try-three-sample-papers).
4. Run `npm run lint`, `npm run test` and `npm run build`. For interface changes check narrow screens, keyboard navigation and both themes.
5. Describe the original issue, the fix, checks run and any remaining limitations. Keep generated builds and local settings out of the diff.

Contribute only material you have permission to share. No change to licensing is proposed here.
