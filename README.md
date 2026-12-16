# ExamRadar

**Stop Guessing. Start Studying What Matters.**

ExamRadar is a frontend-first university PYQ pattern analyzer and last-minute sprint planner. It combines browser-based document processing, historical pattern analytics, a question explorer, and a printable two-column revision studio.

## Features

- PDF text extraction with PDF.js
- Image and scanned-PDF OCR with Tesseract.js
- Heuristic question parsing and topic classification
- Repetition detection, marks aggregation, unit weightage, and priority scores
- Interactive topic charts and year/topic heatmaps
- Searchable question explorer with bookmarks and detail drawers
- Priority-based sprint scheduling and persistent focus timer
- Two-column revision sheet preview and PDF export
- Dark and light themes
- Responsive landing, authentication, and workspace routes

## Architecture

- `src/pages` routes are composed in `src/App.tsx`
- `src/services/documentProcessing.ts`: PDF.js, OCR, normalization, parsing
- `src/services/analytics.ts`: repetition, topic, unit, and priority calculations
- `src/services/scheduling.ts`: available-time-safe study session generation
- `src/types`: shared question types
- `src/App.css` and `src/index.css`: visual system and responsive layout

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Demo login

Use **Continue as Demo Student**, or sign in with:

- Email: `demo@examradar.app`
- Password: `Demo1234`

## Quality checks

```bash
npm run lint
npm run test
npm run build
```

## Production deployment

Deploy this repository to Vercel. `vercel.json` rewrites every route to `index.html`, preserving React Router SPA routes.

## Prototype limitations

- Uploaded question analysis is browser-side; no FastAPI, NLP model, database, or cloud API is used.
- PDF extraction quality varies by document structure.
- OCR depends on image quality and installed browser resources.
- Repetition matching is token/Jaccard based and is explicitly heuristic.
- Priority scores are study-ranking heuristics, not predictions.
- Sample PYQ data is illustrative and not a verified university dataset.

## Verified screenshots

Screenshots captured from the running application:

- [Light dashboard](/public/screenshots/dashboard-light.png)
- [Dark syllabus manager](/public/screenshots/syllabus-dark.png)
- [Dark revision studio](/public/screenshots/revision-studio-dark.png)
