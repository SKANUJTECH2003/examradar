# ExamRadar · Know what to study.

Find recurring topics in past papers and plan your revision. ExamRadar groups questions by topic, compares marks across years and helps you decide what to revise next.

[**Open ExamRadar**](https://examradar-one.vercel.app/) · [Try the demo after sign-in](https://examradar-one.vercel.app/demo) · [Follow the walkthrough](DEMO_GUIDE.md)

[![ExamRadar home page with a study notebook and topic chart](docs/media/home.png)](https://examradar-one.vercel.app/)

## From past papers to a revision plan

1. **Pick a tool** on the home page. Sign in with Google or a verified email and password to return to that tool.
2. **Set up a subject** in Settings. In Syllabus Manager, enter one unit per line or import your syllabus.
3. **Add past papers** in My Question Papers. Upload PDFs, photos or text, or paste questions. Review each draft for question boundaries, year, marks and topics before saving.
4. **Compare years** in Exam Intelligence. Use Question Explorer to read the original wording and save questions for revision.
5. **Plan a sprint** with your exam date and daily study time. Add notes in Revision Studio or print a PDF from Reports.

![Papers, extraction, analysis and revision](docs/media/flow.svg)

## Inside the Algorithms demo

![Study overview using built-in demo data](docs/media/overview.png)

<details>
<summary>Watch the six-screen tour or open individual screenshots</summary>

![Home, overview, past papers, analytics, question explorer and sprint planner](docs/media/walkthrough.gif)

[Past papers](docs/media/papers.png) · [Exam Intelligence](docs/media/analytics.png) · [Question Explorer](docs/media/questions.png) · [Sprint Planner](docs/media/planner.png)

</details>

The built-in demo has **3 papers and 9 questions**. To reproduce the smaller example below, start with an empty subject.

## Try three sample papers

**Merge sort appears in three years. Does that mean the same question appeared three times?**

Download these original practice PDFs and keep their filenames unchanged. If GitHub opens a document preview, use the download button. Set the syllabus to **Unit I: Merge sort, Binary search, Dijkstra, Huffman tree**. In the same blank workspace, import all three under **My Question Papers**.

| Synthetic paper | First question | Second question |
| --- | --- | --- |
| [DAA 2023](docs/samples/DAA-2023.pdf) | Merge sort example · 8 marks | Binary search · 5 marks |
| [DAA 2024](docs/samples/DAA-2024.pdf) | Merge sort example · 8 marks | Dijkstra · 7 marks |
| [DAA 2025](docs/samples/DAA-2025.pdf) | Merge sort trace · 8 marks | Huffman tree · 6 marks |

The parser extracts **six questions worth 42 marks** from these files. All three merge sort questions fall under **Divide & Conquer**. The first two use identical wording and match across two years. The 2025 version asks for a trace and matches only itself. These results refer to this sample alone. Built-in demo data and previous uploads can change the dashboard totals.

## Where your work is saved

Cloud workspaces use Supabase. After signing in, open Settings to switch to sample data or a separate device workspace. Local work stays in this browser profile and does not sync to your account. Anyone using the profile can open it. Clearing site data can erase it.

## Run locally

Use Node 22.19 or later in the Node 22 line.

```sh
npm ci
npm run dev
```

Without Supabase settings, choose **Continue on this device** or **Explore sample papers** in the local build. With cloud settings, sign in first.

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
- The Supabase feedback inbox requires project access. Sort created_at newest first, filter resolved to false, and mark reviewed items resolved. Bug, Idea and Other are submissions. Blank messages are automatic categories, capped once per page/category per app load. Failed login attempts include incorrect credentials. Treat reports as unverified. Do not publish private messages in GitHub issues.
- For a fresh Supabase deployment apply supabase/feedback.sql once. No client role can read the inbox. Each hour the database accepts up to 100 manual and 100 automatic entries separately. Accepted writes clear entries older than 60 days.
- [Scheduled service checks](https://github.com/SKANUJTECH2003/examradar/actions/workflows/health.yml) run twice per hour with retries. They check the HTML, JavaScript, provider settings, anonymous access denial and feedback validation without creating data. They do not sign in, send email or test real user sessions. GitHub Actions notifications depend on personal settings. Check the schedule after long periods without repository activity.
- To reproduce locally run node --env-file=.env.local scripts/health.mjs. GitHub Actions uses the same two public Supabase settings as repository variables. No privileged key is needed.
