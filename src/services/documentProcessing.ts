import * as pdfjs from 'pdfjs-dist'
import { createWorker } from 'tesseract.js'
import type { Question } from '../types/question'

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

export type ExtractedDocument = {
  text: string
  method: 'pdf-text' | 'ocr'
  pageCount: number
}

export async function extractPdf(file: File): Promise<ExtractedDocument> {
  const data = new Uint8Array(await file.arrayBuffer())
  const pdf = await pdfjs.getDocument({ data }).promise
  const pages: string[] = []

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber)
    const content = await page.getTextContent()
    pages.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '))
  }

  const text = pages.join('\n').trim()
  if (text.length >= 40) {
    return { text, method: 'pdf-text', pageCount: pdf.numPages }
  }

  const scannedPages: string[] = []
  const worker = await createWorker('eng')
  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber)
      const viewport = page.getViewport({ scale: 1.5 })
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(viewport.width)
      canvas.height = Math.ceil(viewport.height)
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Canvas rendering is unavailable')
      await page.render({ canvasContext: context, viewport, canvas }).promise
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error('Could not prepare PDF page')), 'image/png')
      })
      const ocr = await worker.recognize(blob)
      scannedPages.push(ocr.data.text)
    }
  } finally {
    await worker.terminate()
  }
  return { text: scannedPages.join('\n').trim(), method: 'ocr', pageCount: pdf.numPages }
}

export async function extractImage(file: File): Promise<ExtractedDocument> {
  const worker = await createWorker('eng')
  try {
    const result = await worker.recognize(file)
    return { text: result.data.text.trim(), method: 'ocr', pageCount: 1 }
  } finally {
    await worker.terminate()
  }
}

export function normalizeQuestionText(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function classifyTopic(text: string) {
  const value = text.toLowerCase()
  const rules: Array<[string, RegExp]> = [
    ['Dynamic Programming', /\bdynamic programming\b|0\/1 knapsack|\blcs\b|matrix chain/],
    ['Greedy Algorithms', /\bgreedy\b|knapsack|huffman|mst|spanning tree/],
    ['Divide & Conquer', /\bdivide\b|merge sort|quick sort|master theorem/],
    ['Graph Algorithms', /\bdijkstra\b|bellman|graph|shortest path/],
    ['Backtracking', /\bbacktrack|n queens|n-queens|branch and bound/],
    ['Binary Search', /\bbinary search\b/],
    ['Minimum Spanning Tree', /\bminimum spanning\b|prim\b|kruskal\b/],
    ['Sorting', /\bsort\b|\bsorting\b/],
  ]
  return rules.find(([, pattern]) => pattern.test(value))?.[0] || 'General Concepts'
}

export function parseQuestions(
  text: string,
  subject: string,
  sourcePaper: string,
  year: number,
): Question[] {
  const clean = text
    .replace(/\r/g, '')
    .split(/\n{2,}|(?=\bQ(?:UESTION)?\.?\s*\d{1,2}\b)|(?=\b\d{1,2}[.)]\s+)/i)
    .map((value) => value.replace(/^\s*(?:Q(?:UESTION)?\.?\s*)?\d{1,2}[.)]\s*/i, '').replace(/\n/g, ' ').trim())
    .filter((value) => value.length >= 12)

  const unitKeywords: Array<[string, RegExp]> = [
    ['Unit I', /\basymptotic\b|recurrence|master theorem|binary search/],
    ['Unit II', /\bmerge sort\b|quick sort|divide and conquer/],
    ['Unit III', /\bgreedy\b|knapsack|huffman|spanning tree/],
    ['Unit IV', /\bdynamic programming\b|knapsack|lcs|matrix chain/],
    ['Unit V', /\bgraph\b|dijkstra|backtrack|n-queens|np complete/],
  ]

  return clean.map((questionText, index) => {
    const marksMatch = questionText.match(/(?:\[|\()?(\d{1,2})\s*(?:marks?|m)(?:\]|\))?/i)
    const topic = classifyTopic(questionText)
    const unit = unitKeywords.find(([, pattern]) => pattern.test(questionText.toLowerCase()))?.[0] || 'Unit I'
    const normalized = normalizeQuestionText(questionText)
    return {
      id: `UP-${sourcePaper}-${index + 1}`.replace(/[^a-z0-9-]/gi, '-'),
      subject,
      year,
      unit,
      topic,
      text: questionText.replace(/\s*\[?\d{1,2}\s*(?:marks?|m)\]?$/i, '').trim(),
      marks: marksMatch ? Number(marksMatch[1]) : 5,
      type: (marksMatch ? Number(marksMatch[1]) : 5) >= 8 ? 'Long' : 'Short',
      normalized,
      repeated: 1,
      sourcePaper,
    }
  })
}
