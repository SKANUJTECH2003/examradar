import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("public/ocr", { recursive: true });
for (const lang of ["eng", "hin"])
  copyFileSync(
    "node_modules/@tesseract.js-data/" +
      lang +
      "/4.0.0_best_int/" +
      lang +
      ".traineddata.gz",
    "public/ocr/" + lang + ".traineddata.gz",
  );
