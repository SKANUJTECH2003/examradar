import * as pdfjs from "pdfjs-dist";
import { createWorker } from "tesseract.js";
import workerPath from "tesseract.js/dist/worker.min.js?url";
import corePath from "tesseract.js-core/tesseract-core-lstm.wasm.js?url";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;
export async function extract(
  file: File,
  progress: (s: string) => void,
  scan = false,
) {
  if (file.size > 20 * 1024 * 1024) throw Error("Limit 20 MB per file");
  if (/\.txt$/i.test(file.name)) return file.text();
  let worker: Awaited<ReturnType<typeof createWorker>> | undefined;
  async function ocr(input: File | HTMLCanvasElement) {
    progress("Reading English and Hindi text…");
    worker ??= await createWorker(["eng", "hin"], 1, {
      workerPath,
      corePath,
      langPath: location.origin + "/ocr",
      logger: (m) => {
        if (m.status === "recognizing text")
          progress("OCR · " + Math.round(m.progress * 100) + "%");
      },
    });
    return (await worker.recognize(input)).data.text;
  }
  try {
    if (/\.(png|jpe?g)$/i.test(file.name)) return await ocr(file);
    if (!/\.pdf$/i.test(file.name)) throw Error("Choose PDF, JPG, PNG or TXT");
    const task = pdfjs.getDocument({ data: await file.arrayBuffer() });
    try {
      const pdf = await task.promise;
      if (pdf.numPages > 60)
        throw Error("Split this PDF into files of up to 60 pages");
      const pages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        progress("Page " + i + " of " + pdf.numPages);
        const page = await pdf.getPage(i);
        const content = scan ? { items: [] } : await page.getTextContent();
        const text = content.items
          .map((item) =>
            "str" in item ? item.str + (item.hasEOL ? "\n" : " ") : "",
          )
          .join("")
          .trim();
        // A short numbered question can be the only text on the final page.
        if (
          !scan &&
          (text.length >= 24 ||
            /^(?:q(?:uestion)?|प्रश्न)\s*\.?\s*\p{Nd}+\s*[.):-]?\s*\p{L}|^\d+[.)]\s+\p{L}/iu.test(
              text,
            ))
        )
          pages.push(text);
        else {
          const size = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({
            scale: Math.min(2, 3000 / Math.max(size.width, size.height)),
          });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          await page.render({ canvas, viewport }).promise;
          pages.push((await ocr(canvas)).trim() || (scan ? "" : text));
          canvas.width = 0;
        }
        page.cleanup();
      }
      const headers = pages.map((page, i) => {
        const first = page.split("\n", 1)[0].trim().replace(/\s+/g, " ");
        return first.startsWith(i + 1 + " ") &&
          /\b(?:exam|final|midterm|name)\b/i.test(first)
          ? first.slice(first.indexOf(" ") + 1)
          : "";
      });
      return pages
        .map((page, i) =>
          headers[i] &&
          headers.filter((h) => h === headers[i]).length >= 3 &&
          page.includes("\n")
            ? page.slice(page.indexOf("\n") + 1)
            : page,
        )
        .join("\n");
    } finally {
      await task.destroy();
    }
  } finally {
    await worker?.terminate();
  }
}
