# Earlier deployment verification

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

## Follow-up release checks

20 unit tests passed, including the full 2,000-question limit over ten years. The local cloud build passed 14 Playwright tests in WebKit on Windows. These include all three repository PDFs and the [MIT 6.006 Spring 2020 final](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/e03194e510866d81da1071da884876e3_MIT6_006S20_final.pdf). To run that optional test set EXAMRADAR_MIT_PDF to a local copy of the paper. For WebKit install the Playwright webkit browser, set EXAMRADAR_WEBKIT=1 and exclude the Chromium-only printable report test with --grep-invert "printable report".

The MIT fixture produced ten main questions with all ten expected scores totaling 180 points. This checks segmentation and marks, not exact mathematical notation. Review OCR, diagrams, equations and optional sections manually.

Two independent authenticated production clients verified private PDF round-trip, workspace updates and stale-write rejection. The live browser displayed the change after refresh. This is optimistic concurrency, not real-time collaborative editing. Physical device coverage and high traffic capacity remain unmeasured.
