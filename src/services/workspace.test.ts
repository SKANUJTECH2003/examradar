import { it, expect } from "vitest";
import { analyze, initial, match, parse, plan } from "./workspace";
it("keeps sample and device data separate", () => {
  expect(analyze(initial().courses[0]).rows).toHaveLength(0);
  expect(analyze(initial(true).courses[0]).rows).toHaveLength(9);
});
it("recognizes Hindi, missing marks and the longest phrase", () => {
  const syllabus = "Unit I: खोज, रेखीय खोज\nUnit II: Sorting";
  expect(match("रेखीय खोज समझाएँ", syllabus).topic).toBe("रेखीय खोज");
  const rows = parse(
    "Header\nQ1. रेखीय खोज समझाएँ [8 अंक]\nQ2. Explain sorting",
    syllabus,
  );
  expect(rows.map((r) => r.marks)).toEqual([8, 0]);
  expect(rows[1].unit).toBe("Unit II");
});
it("handles numbered questions, line wraps and unknown topics", () => {
  const rows = parse(
    "1. Give\nan example (5 marks)\n2) Compare A and B [10]",
    "",
  );
  expect(rows.map((r) => r.text)).toEqual([
    "Give an example",
    "Compare A and B",
  ]);
  expect(rows[0].topic).toBe("");
});
it("deletion removes questions and repetition from analytics", () => {
  const c = initial(true).courses[0];
  c.papers = c.papers.slice(1, 2);
  const result = analyze(c);
  expect(result.marks).toBe(23);
  expect(result.rows.every((r) => r.repeated === 1)).toBe(true);
});
it("respects exam date, breaks and completed topics", () => {
  const c = initial(true).courses[0];
  c.exam = "2027-01-03";
  c.done = ["Dynamic programming"];
  const days = plan(c, analyze(c).ranked, new Date(2027, 0, 1));
  expect(days.length).toBe(2);
  for (const { blocks } of days) {
    expect(blocks.every((b) => !c.done.includes(b.topic))).toBe(true);
    expect(
      blocks.reduce((n, b) => n + b.minutes, 0) + 10 * (blocks.length - 1),
    ).toBeLessThanOrEqual(c.minutes);
  }
});
it("distinguishes short technical terms and counts repeats across years", () => {
  const c = initial().courses[0];
  c.papers = [2024, 2025].map((year) => ({
    id: String(year),
    year,
    name: String(year),
    rows: parse(
      year === 2024
        ? "Q1. Explain BFS [4]\nQ2. Define SQL [6]"
        : "Q1. Explain DFS [5]\nQ2. Define SQL [5]",
      "I: BFS, DFS\nII: SQL",
    ),
  }));
  const a = analyze(c);
  expect(a.rows.map((r) => r.repeated)).toEqual([1, 2, 1, 2]);
  expect(a.marks).toBe(20);
  expect(a.units.map((u) => u.percentage)).toEqual([55, 45]);
  expect(a.ranked[0].topic).toBe("SQL");
});
it("keeps unmapped marks in totals without diluting mapped ranks", () => {
  const c = initial().courses[0];
  c.papers = [
    {
      id: "p",
      name: "p",
      year: 2025,
      rows: parse("Q1. Explain SQL [5]", "I: SQL"),
    },
  ];
  const before = analyze(c);
  c.papers[0].rows.push(...parse("Q2. Other [50]", ""));
  expect(analyze(c).ranked).toEqual(before.ranked);
  expect(analyze(c).marks).toBe(55);
});
it("reads Hindi numbers and ignores page footers", () => {
  const rows = parse(
    "प्रश्न १. खोज समझाइए [८ अंक]\nपृष्ठ १/२\nप्रश्न २. क्रम समझाइए (४ अंक)",
    "",
  );
  expect(rows.map((r) => r.marks)).toEqual([8, 4]);
});
it("handles the full 2000-question limit across ten years", () => {
  const c = initial().courses[0];
  c.papers = Array.from({ length: 10 }, (_, i) => ({
    id: String(i),
    year: 2015 + i,
    name: String(i),
    rows: parse(
      Array.from(
        { length: 200 },
        (_, j) =>
          "Q" + (j + 1) + ". Describe sorting algorithm case " + j + " [5]",
      ).join("\n"),
      "I: Sorting",
    ),
  }));
  const t = performance.now();
  const result = analyze(c);
  console.log("2000 questions in ms", Math.round(performance.now() - t));
  expect(result.marks).toBe(10000);
  expect(result.rows.every((r) => r.repeated === 10)).toBe(true);
}, 15000);
it("keeps subparts under the parent problem and excludes scratch pages", () => {
  const rows = parse(
    "Instructions\nProblem 1. [10 points] Graphs\n1. Find a path [4 points]\n2. Prove correctness [6 points]\nProblem 2. [8 points] Trees\nSCRATCH PAPER 1. Extra space",
    "",
  );
  expect(rows.map((r) => r.marks)).toEqual([10, 8]);
  expect(rows[1].text).toBe("Trees");
});
