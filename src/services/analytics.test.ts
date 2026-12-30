import { describe, expect, it } from "vitest";
import type { Question } from "../types/question";
import {
  annotateRepetition,
  calculateTopicAnalytics,
  calculateUnitMarks,
  calculatePriorityScore,
} from "./analytics";

const questions: Question[] = [
  {
    id: "1",
    subject: "DAA",
    year: 2024,
    unit: "Unit IV",
    topic: "Dynamic Programming",
    text: "Solve 0/1 knapsack",
    marks: 10,
    type: "Long",
    normalized: "solve 0 1 knapsack",
    repeated: 1,
  },
  {
    id: "2",
    subject: "DAA",
    year: 2025,
    unit: "Unit IV",
    topic: "Dynamic Programming",
    text: "Solve the 0/1 knapsack problem",
    marks: 8,
    type: "Long",
    normalized: "solve the 0 1 knapsack problem",
    repeated: 1,
  },
  {
    id: "3",
    subject: "DAA",
    year: 2023,
    unit: "Unit II",
    topic: "Sorting",
    text: "Explain merge sort",
    marks: 5,
    type: "Short",
    normalized: "explain merge sort",
    repeated: 1,
  },
];

describe("analytics services", () => {
  it("aggregates topic frequency and marks", () => {
    const topics = calculateTopicAnalytics(questions);
    expect(topics[0].topic).toBe("Dynamic Programming");
    expect(topics[0].frequency).toBe(2);
    expect(topics[0].marks).toBe(18);
  });

  it("calculates unit marks and percentages", () => {
    const units = calculateUnitMarks(questions);
    expect(units.find((unit) => unit.unit === "Unit IV")?.marks).toBe(18);
    expect(units.find((unit) => unit.unit === "Unit IV")?.percentage).toBe(78);
  });

  it("detects repeated normalized questions", () => {
    const annotated = annotateRepetition(questions);
    expect(annotated[0].repeated).toBeGreaterThan(1);
  });

  it("returns normalized priority scores from 0 to 100", () => {
    const score = calculatePriorityScore(questions[0], questions);
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});
