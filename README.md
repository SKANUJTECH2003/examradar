![ExamRadar — Find patterns in past papers. Plan your next revision sprint.](docs/media/header.svg)

[Open ExamRadar](https://examradar-one.vercel.app) · [Sign in for the demo](https://examradar-one.vercel.app/demo)

# ExamRadar

Analyze previous-year questions by subject, map them to a syllabus, and make a revision plan. The initial release is a browser-first beta. This README supersedes the original prototype QA and demo notes.

## Run locally

Use Node 22.19 or later in the Node 22 line.

```sh
npm ci
npm run dev
```

On the live site, start at the home page and sign in to open any study tool. Demo and device workspaces are available under Settings after sign-in. In an offline build without Supabase, choose **Continue on this device** for a blank workspace. **Explore sample papers** uses separate data. Both are stored in IndexedDB in the current browser profile and origin. They are accessible to anyone using that browser profile. Clearing site data or changing origin can make your work unavailable. There is no automatic migration of the prototype's mixed localStorage records or synchronization of local papers to an account.

1. Rename the subject in Settings or create another with + Subject.
2. In Syllabus enter one line per unit, such as `Unit I: Indexing, Transactions`. Review PDF, image or text imports and save.
3. Add papers in PDF, PNG, JPEG or TXT format, or paste text. For multiple uploads, save or discard each draft. Verify the year, split questions, marks, topics and units. Save before navigating away.
4. Check totals in Exam Intelligence. Bookmark questions and write notes in Revision Studio. Set the exam date and time budget in Sprint Planner. Use Reports → Print / Save PDF.

## Sample workflow

![Prototype walkthrough](docs/media/walkthrough.gif)

![Processing flow](docs/media/flow.svg)

## Try three sample papers

**Merge sort appears in three years. Does that mean the same question appeared three times?**

Download these original practice PDFs and keep their filenames unchanged. If GitHub opens a document preview, use the download button. Set the syllabus to **Unit I: Merge sort, Binary search, Dijkstra, Huffman tree**. In the same blank workspace, import all three under **My Question Papers**.

| Synthetic paper | First question | Second question |
| --- | --- | --- |
| [DAA 2023](docs/samples/DAA-2023.pdf) | Merge sort example · 8 marks | Binary search · 5 marks |
| [DAA 2024](docs/samples/DAA-2024.pdf) | Merge sort example · 8 marks | Dijkstra · 7 marks |
| [DAA 2025](docs/samples/DAA-2025.pdf) | Merge sort trace · 8 marks | Huffman tree · 6 marks |

The parser extracts **six questions** from these files. All three merge sort questions fall under **Divide & Conquer**. The first two use identical wording and match across two years. The 2025 version asks for a trace and matches only itself. These results refer to this sample alone. Built-in demo data and previous uploads can change the dashboard totals.

## Prototype screenshots

**Overview** · Compare study priorities and see the distribution of marks.

![Light dashboard with sample analytics](public/screenshots/dashboard-light.png)

<details>
<summary>View the syllabus manager and printable revision studio</summary>

![Syllabus manager in dark mode](public/screenshots/syllabus-dark.png)

![Revision studio in dark mode](public/screenshots/revision-studio-dark.png)

</details>

## Deploy

For device mode run `npm ci` and `npm run build` locally without cloud variables and serve dist on a static host with SPA fallback. Vercel production requires a configured cloud project. Run `npm run build:cloud` to check the cloud configuration before deployment. The production build copies both language files from npm. Serve the whole output via HTTPS at the domain root. Keep the SPA rewrite in vercel.json. Test a direct refresh of /papers and a scanned PDF on the hosted origin.

For Vercel production and cloud accounts:

1. Use a dedicated Supabase project. Apply [the schema](supabase/schema.sql) in its SQL editor. This creates one versioned JSON workspace per user and a private papers bucket. Review the delete-account function and storage policies before enabling public signup.
2. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in hosting settings before building. Only use a public publishable key. Never put privileged keys in the frontend. For local development copy .env.example to .env.local.
3. Set the Auth site URL to your HTTPS domain. Allow the exact /dashboard and /reset redirect URLs on that origin. Configure confirmation and recovery email delivery. For Google, set up the OAuth provider in Supabase, configure its callback in Google, and use the exact callback shown by Supabase. The login page checks the provider status at runtime. VITE_GOOGLE_AUTH=true optionally makes the cloud check require Google.
4. Verify two separate test accounts on a staging project. Check registration, email confirmation, recovery, logout, private file reads, rejected cross-account access, conflicting tabs, deletion and fresh login. Confirm mail delivery, quotas, backups and error monitoring before opening signup. The local suite does not verify the hosted services.

## Verification

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
```

On Windows the suite uses installed Edge. On Linux it uses Chromium. The tests run against a temporary preview on port 4281. GitHub Actions runs the same checks without cloud credentials.

## Limits

- Files up to 20 MB, PDFs up to 60 pages, 250,000 extracted characters per import, 2,000 saved questions per subject. Cloud JSON is limited to 8 MB per user. Attachments are separate. Browser quotas also apply.
- OCR uses bundled English and Hindi data on the device. Force OCR for pages with poor text layers. Scans, math, diagrams, tables and multi-column pages require review. DOCX is unsupported.
- Phrase matching fills blank topics. Save one unit per line. Missing marks contribute no weight. Repeat counts use similar word sets across different years. There is no guarantee a question will recur.
- Plans rotate incomplete topics in priority order, with a 30-day horizon. The running focus timer stops on navigation. Reports are live views, not archived snapshots.
- Concurrent updates are rejected on version conflict. Reload before retrying. File storage and metadata writes are separate operations. Reconcile orphaned objects if a deletion is interrupted.
- Verify privacy disclosures, support contact, retention and institutional requirements before a public release.

## Feedback and service checks

- [Traffic](https://vercel.com/skanujtech2003s-projects/examradar/analytics) shows estimated visitors, views and routes on the production hostname. Page views include self-tests. Do Not Track, offline clients and content blockers can reduce counts.
- [Feedback inbox](https://supabase.com/dashboard/project/wfygbmmqnajbzdqfllwi/editor/17692) requires project access. Sort created_at newest first, filter resolved to false, and mark reviewed items resolved. Bug, Idea and Other are submissions. Blank messages are automatic categories, capped once per page/category per app load. Failed login attempts include incorrect credentials. Treat reports as unverified. Do not publish private messages in GitHub issues.
- For a fresh Supabase deployment apply supabase/feedback.sql once. No client role can read the inbox. Each hour the database accepts up to 100 manual and 100 automatic entries separately. Accepted writes clear entries older than 60 days.
- [Scheduled service checks](https://github.com/SKANUJTECH2003/examradar/actions/workflows/health.yml) run twice per hour with retries. They check the HTML, JavaScript, provider settings, anonymous access denial and feedback validation without creating data. They do not sign in, send email or test real user sessions. GitHub Actions notifications depend on personal settings. Check the schedule after long periods without repository activity.
- To reproduce locally run node --env-file=.env.local scripts/health.mjs. GitHub Actions uses the same two public Supabase settings as repository variables. No privileged key is needed.
