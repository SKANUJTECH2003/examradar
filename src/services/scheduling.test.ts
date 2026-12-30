import { describe, expect, it } from "vitest";
import { generateStudySchedule } from "./scheduling";

describe("study scheduling", () => {
  it("never exceeds the available study time", () => {
    const schedule = generateStudySchedule(
      [
        { name: "Dynamic Programming", priority: 100 },
        { name: "Sorting", priority: 80 },
        { name: "Graphs", priority: 60 },
      ],
      120,
      45,
      10,
    );

    const studyMinutes = schedule.reduce(
      (sum, session) => sum + session.minutes,
      0,
    );
    expect(studyMinutes).toBeLessThanOrEqual(120);
  });

  it("returns empty schedules for no time or topics", () => {
    expect(generateStudySchedule([], 120)).toEqual([]);
    expect(
      generateStudySchedule([{ name: "Sorting", priority: 80 }], 0),
    ).toEqual([]);
  });

  it("orders higher-priority topics first", () => {
    const schedule = generateStudySchedule(
      [
        { name: "Sorting", priority: 40 },
        { name: "Dynamic Programming", priority: 95 },
      ],
      90,
      45,
      10,
    );
    expect(schedule[0].topic).toBe("Dynamic Programming");
  });
});
