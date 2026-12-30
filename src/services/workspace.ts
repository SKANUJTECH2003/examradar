import {
  annotateRepetition,
  calculateTopicAnalytics,
  calculateUnitMarks,
} from "./analytics";
import type { Question } from "../types/question";

export type Entry = {
  text: string;
  marks: number;
  topic: string;
  unit: string;
  id: string;
  star?: boolean;
  note?: string;
};
export type Paper = {
  id: string;
  name: string;
  year: number;
  rows: Entry[];
  file?: string;
};
export type Course = {
  id: string;
  title: string;
  syllabus: string;
  papers: Paper[];
  exam: string;
  minutes: number;
  done: string[];
};
export type Data = {
  name: string;
  college: string;
  semester: string;
  active: string;
  courses: Course[];
};
export const uid = () => crypto.randomUUID();
export const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim();
export function course(title: string): Course {
  return {
    id: uid(),
    title,
    syllabus: "",
    papers: [],
    exam: "",
    minutes: 90,
    done: [],
  };
}
export function topics(text: string) {
  return text
    .split(/\n+/)
    .flatMap((line) => {
      const [unit, ...rest] = line.split(/[:：]/);
      return rest
        .join(":")
        .split(/[,;，]/)
        .map((topic) => ({ unit: unit.trim(), topic: topic.trim() }))
        .filter((t) => t.unit && normalize(t.topic));
    })
    .sort((a, b) => b.topic.length - a.topic.length);
}
export function match(text: string, syllabus: string) {
  return findTopic(text, topics(syllabus));
}
function findTopic(text: string, candidates: ReturnType<typeof topics>) {
  const question = " " + normalize(text) + " ";
  return (
    candidates.find((t) =>
      question.includes(" " + normalize(t.topic) + " "),
    ) ?? { topic: "", unit: "" }
  );
}
export function parse(text: string, syllabus: string): Entry[] {
  const candidates = topics(syllabus);
  const formal =
    /^\s*problem\s+\d{1,3}[.):]\s*\[\s*\d+\s*(?:points?|marks?)\s*\]/im.test(
      text,
    );
  const numbered = formal
    ? /^\s*problem\s+\d{1,3}[.):]\s*/i
    : /^\s*(?:(?:q(?:uestion)?|प्रश्न)\s*\.?\s*\d{1,3}\s*[.):-]?|\d{1,3}[.)]\s+)/i;
  const lines = text
    .replace(/\r\n?/g, "\n")
    .replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x966))
    .replace(/\s+(?=(?:Q(?:uestion)?|प्रश्न)\s*\.?\s*\d{1,3}\b)/gi, "\n")
    .split("\n");
  const start = lines.findIndex((line) => numbered.test(line));
  const groups: string[] = [];
  for (const line of lines.slice(Math.max(0, start))) {
    if (
      !line.trim() ||
      /^\s*(?:page|पृष्ठ)\s*\d+\s*(?:(?:of|\/)\s*\d+)?\s*$/i.test(line)
    )
      continue;
    if (formal && /^\s*scratch paper\s+\d/i.test(line)) break;
    if (start < 0 || numbered.test(line))
      groups.push(line.replace(numbered, "").trim());
    else groups[groups.length - 1] += " " + line.trim();
  }
  return groups
    .map((value) => {
      const prefix = value.match(
        /^\[\s*(\d{1,3})\s*(?:points?|marks?|अंक)\s*\]\s*/i,
      );
      if (prefix) value = value.slice(prefix[0].length);
      const suffix = prefix
        ? null
        : value.match(
            /\s*(?:[[(]\s*(\d{1,3})\s*(?:marks?|points?|m|अंक)?\s*[\])]|(\d{1,3})\s*(?:marks?|points?|m|अंक))\s*$/i,
          );
      const text = value.slice(0, suffix?.index ?? value.length).trim();
      return {
        id: uid(),
        text,
        marks: Number(prefix?.[1] || suffix?.[1] || suffix?.[2] || 0),
        ...findTopic(text, candidates),
      };
    })
    .filter((row) => row.text);
}
export function initial(demo = false): Data {
  const c = course(demo ? "Algorithms" : "My subject");
  if (demo) {
    c.syllabus =
      "Unit I: Merge sort, Binary search\nUnit II: Dynamic programming, Knapsack\nUnit III: Graph traversal";
    c.papers = [2023, 2024, 2025].map((year, i) => ({
      year,
      id: uid(),
      name: "Sample · " + year,
      rows: parse(
        "Q1. Explain merge sort [5]\nQ2. " +
          [
            "Describe binary search",
            "Explain graph traversal",
            "Solve knapsack",
          ][i] +
          " [8]\nQ3. Explain dynamic programming [10]",
        c.syllabus,
      ),
    }));
  }
  return {
    name: demo ? "Demo student" : "Student",
    college: "",
    semester: "",
    active: c.id,
    courses: [c],
  };
}
export function analyze(c: Course) {
  const raw: Question[] = c.papers.flatMap((p) =>
    p.rows.map((r) => ({
      ...r,
      subject: c.title,
      sourcePaper: p.name,
      year: p.year,
      topic: r.topic || "Unmapped",
      unit: r.unit || "Unmapped",
      normalized: normalize(r.text),
      repeated: 1,
      type: !r.marks ? "Unknown" : r.marks >= 8 ? "Long" : "Short",
    })),
  );
  const rows = annotateRepetition(raw);
  const stats = calculateTopicAnalytics(rows).filter(
    (t) => t.topic !== "Unmapped",
  );
  const maxMarks = Math.max(1, ...stats.map((t) => t.marks)),
    maxCount = Math.max(1, ...stats.map((t) => t.count));
  const latest = Math.max(0, ...rows.map((r) => r.year));
  const ranked = stats
    .map((t) => {
      const group = rows.filter((q) => q.topic === t.topic);
      const recent = Math.max(...group.map((q) => q.year));
      return {
        ...t,
        priority: Math.round(
          (40 * t.count) / maxCount +
            (35 * t.marks) / maxMarks +
            15 * Math.max(0, 1 - (latest - recent) / 4) +
            10 * Math.min(1, Math.max(...group.map((q) => q.repeated)) / 5),
        ),
      };
    })
    .sort((a, b) => b.priority - a.priority);
  return {
    rows,
    ranked,
    units: calculateUnitMarks(rows),
    years: [...new Set(rows.map((r) => r.year))].sort(),
    marks: rows.reduce((n, q) => n + q.marks, 0),
  };
}
export function plan(
  c: Course,
  ranked: ReturnType<typeof analyze>["ranked"],
  today = new Date(),
) {
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const days = c.exam
    ? Math.round(
        (new Date(c.exam + "T00:00:00").getTime() - start.getTime()) / 86400000,
      )
    : 7;
  const pending = ranked.filter((t) => !c.done.includes(t.topic));
  if (!pending.length) return [];
  return Array.from({ length: Math.max(0, Math.min(30, days)) }, (_, i) => {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    let left = c.minutes;
    const blocks: { topic: string; minutes: number }[] = [];
    while (left >= 10) {
      const t = pending[(i + blocks.length) % pending.length];
      const minutes = Math.min(45, left);
      blocks.push({ topic: t.topic, minutes });
      left -= minutes + 10;
    }
    return {
      date: date.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      blocks,
    };
  });
}
