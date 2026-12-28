![ExamRadar — Find patterns in past papers. Plan your next revision sprint.](docs/media/header.svg)

**ExamRadar** turns previous years’ university question papers (PYQs) into a searchable question bank, topic charts and a printable revision sheet. Use it to decide what to revise when time is short.

[Run locally](#run-locally) · [Try sample papers](#try-three-sample-papers) · [Demo guide](DEMO_GUIDE.md) · [Contribute](CONTRIBUTING.md)

![ExamRadar demo with sample papers, topic analysis and Question Explorer](docs/media/walkthrough.gif)

## From papers to a study plan

1. **Import your papers.** Add PDFs, JPGs or PNGs up to 20 MB each. Keep the exam year in the filename.
2. **Check the questions.** Search the extracted text and compare marks and topic labels against the original. Scans can introduce errors.
3. **Compare years.** Use topic charts and the heatmap to see what recurs. Bookmark questions worth practising.
4. **Plan a sprint.** Set your available time, work through timed sessions and export a two-column revision sheet.

## Run locally

Use Node.js 22.19 and npm. From a terminal, run the following commands.

```sh
git clone https://github.com/SKANUJTECH2003/examradar.git
cd examradar
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Launch demo → Continue as Demo Student**. To explore without uploading files, open **My Question Papers → Load sample PYQs** and follow the [demo guide](DEMO_GUIDE.md).

## Try three sample papers

**Merge sort appears in three years. Does that mean the same question appeared three times?**

Download these original practice PDFs and keep their filenames unchanged. If GitHub opens a document preview, use the download button. In a fresh browser session, import all three under **My Question Papers**.

| Synthetic paper | First question | Second question |
| --- | --- | --- |
| [DAA 2023](docs/samples/DAA-2023.pdf) | Merge sort example · 8 marks | Binary search · 5 marks |
| [DAA 2024](docs/samples/DAA-2024.pdf) | Merge sort example · 8 marks | Dijkstra · 7 marks |
| [DAA 2025](docs/samples/DAA-2025.pdf) | Merge sort trace · 8 marks | Huffman tree · 6 marks |

The parser extracts **six questions** from these files. All three merge sort questions fall under **Divide & Conquer**. The first two use identical wording and match across two years. The 2025 version asks for a trace and matches only itself. These results refer to this sample alone. Built-in demo data and previous uploads can change the dashboard totals.

## Screenshots

**Overview** · Compare study priorities and see the distribution of marks.

![Light dashboard with sample analytics](public/screenshots/dashboard-light.png)

<details>
<summary>View the syllabus manager and printable revision studio</summary>

![Syllabus manager in dark mode](public/screenshots/syllabus-dark.png)

![Revision studio in dark mode](public/screenshots/revision-studio-dark.png)

</details>

## How it works

![Processing flow from papers through extraction and analysis to revision](docs/media/flow.svg)

| Layer | Implementation |
| --- | --- |
| Interface | [React and TypeScript](src/App.tsx) handle navigation, uploads and study tools. |
| Document processing | [PDF.js and Tesseract.js](src/services/documentProcessing.ts) extract text. PDFs with fewer than 40 extracted characters fall back to OCR. |
| Analysis | [Topic and repetition scoring](src/services/analytics.ts) compares normalized wording across distinct years. |
| Scheduling | [Sprint planning](src/services/scheduling.ts) fits revision sessions into the time available. |

Priority scores weight topic frequency (40%), marks (35%), recency (15%) and repetition (10%). They describe patterns in past papers. They cannot predict future exam questions.

### Data and limitations

Uploaded questions are processed in the browser and stored in local storage. Use only papers you have permission to process. Avoid sensitive documents on shared devices. The demo uses illustrative data. Text extraction depends on page layout and scan quality. Topic labels and repeat counts are heuristic.

## Development

```sh
npm run lint
npm run test
npm run build
```

The production build uses Vite. The existing [Vercel configuration](vercel.json) handles client-side routes. See the [contribution guide](CONTRIBUTING.md) for reproducing a problem with synthetic data.

Built by [Anuj Kumar Vishwakarma](https://github.com/SKANUJTECH2003) · [Portfolio](https://anujkumarvishwakarma.netlify.app/)

If ExamRadar helped you revise, you can star this repository to find it again. For a missed match, [report a minimal example](https://github.com/SKANUJTECH2003/examradar/issues).
