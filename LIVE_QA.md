# ExamRadar release verification

[Public site](https://examradar-one.vercel.app) · Vercel deployment dpl_3Qj7Xxqf1Vy9XJQaj8CAXvWiDdg8

18 unit tests passed. Lint and the cloud build passed. Vite warned that two JavaScript chunks exceed 500 kB before compression.

13 Playwright tests passed against the public deployment in Edge. The first multi-page test had failed before the fix. The corrected extraction kept both questions and their 5 and 3 marks, excluding the page footer. Scanned English text passed with automatic and forced OCR. Hindi digits were tested with text input. A damaged PDF did not block subsequent uploads.

The two-year reference dataset totals 20 marks with a 55% / 45% unit split. SQL repeats across years. BFS and DFS remain distinct. Unmapped rows contribute to totals without becoming the ranking baseline.

The suite covers local and demo workspaces, subject isolation, paper preview and deletion, filters, revision notes, profile, planner progress, print output, touch navigation and theme. It checks document width on 15 routes at 320, 390 and 768 CSS pixels. Authentication resend is simulated. A separate live Supabase check confirmed provider settings and denied anonymous workspace access.

## Reproduce in PowerShell

```powershell
npm.cmd test
npm.cmd run lint
npm.cmd run build:cloud
$env:EXAMRADAR_TEST_URL='https://examradar-one.vercel.app'
$env:EXAMRADAR_CLOUD_TEST='1'
npm.cmd run e2e -- --fully-parallel --workers=3 --timeout=100000
```

## Remaining release checks

Test real institution papers including low-quality Hindi scans, equations, multi-column layouts and optional sections. Review extracted rows before saving. Previously saved rows retain their original marks. Check authenticated uploads and sync across physical phones and desktops. No load or Safari test was performed. Reconcile local source with origin/main before the next Git-triggered deployment.
