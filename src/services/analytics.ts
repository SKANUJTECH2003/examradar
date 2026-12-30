import type { Question } from "../types/question";

export function annotateRepetition(questions: Question[]) {
  // Retain short technical terms (BFS, DFS, AI) and numeric parameters.
  const filler = new Set([
    "the",
    "a",
    "an",
    "of",
    "in",
    "to",
    "explain",
    "define",
    "describe",
    "what",
    "is",
    "are",
    "write",
    "about",
    "briefly",
    "समझाइए",
    "क्या",
    "है",
  ]);
  const words = questions.map(
    (q) => new Set(q.normalized.split(" ").filter((w) => w && !filler.has(w))),
  );
  const matches = questions.map((q) => new Set([q.year]));
  for (let i = 0; i < questions.length; i++) {
    const a = questions[i],
      left = words[i];
    for (let j = i + 1; j < questions.length; j++) {
      const b = questions[j],
        right = words[j];
      if (a.year === b.year || a.subject !== b.subject || !a.normalized)
        continue;
      if (a.normalized !== b.normalized) {
        if (
          !left.size ||
          !right.size ||
          Math.min(left.size, right.size) <
            0.55 * Math.max(left.size, right.size)
        )
          continue;
        let intersection = 0;
        for (const word of left) if (right.has(word)) intersection++;
        if (intersection / (left.size + right.size - intersection) < 0.55)
          continue;
      }
      matches[i].add(b.year);
      matches[j].add(a.year);
    }
  }
  return questions.map((q, i) => ({ ...q, repeated: matches[i].size }));
}
export function calculateTopicAnalytics(questions: Question[]) {
  const totals = new Map<
    string,
    { frequency: number; marks: number; years: Set<number>; count: number }
  >();
  questions.forEach((question) => {
    const current = totals.get(question.topic) || {
      frequency: 0,
      marks: 0,
      years: new Set<number>(),
      count: 0,
    };
    current.frequency += 1;
    current.marks += question.marks;
    current.years.add(question.year);
    current.count += 1;
    totals.set(question.topic, current);
  });
  return [...totals.entries()]
    .map(([topic, value]) => ({
      topic,
      frequency: value.frequency,
      marks: value.marks,
      years: value.years.size,
      count: value.count,
    }))
    .sort((a, b) => b.marks - a.marks || b.frequency - a.frequency);
}

export function calculateUnitMarks(questions: Question[]) {
  const totals = new Map<string, { marks: number; count: number }>();
  questions.forEach((question) => {
    const current = totals.get(question.unit) || { marks: 0, count: 0 };
    current.marks += question.marks;
    current.count += 1;
    totals.set(question.unit, current);
  });
  const totalMarks = [...totals.values()].reduce(
    (sum, value) => sum + value.marks,
    0,
  );
  return [...totals.entries()]
    .map(([unit, value]) => ({
      unit,
      marks: value.marks,
      count: value.count,
      percentage: totalMarks ? Math.round((value.marks / totalMarks) * 100) : 0,
    }))
    .sort((a, b) => b.marks - a.marks);
}

export function calculatePriorityScore(
  question: Question | undefined,
  questions: Question[],
) {
  if (!question) return 0;
  const topicStats = calculateTopicAnalytics(questions);
  const maxFrequency = Math.max(1, ...topicStats.map((item) => item.frequency));
  const maxMarks = Math.max(1, ...topicStats.map((item) => item.marks));
  const topic = topicStats.find((item) => item.topic === question.topic);
  const frequency = (topic?.frequency || 0) / maxFrequency;
  const marks = (topic?.marks || 0) / maxMarks;
  const latestYear = Math.max(...questions.map((item) => item.year), 2021);
  const recency = 1 - Math.min(1, Math.max(0, latestYear - question.year) / 4);
  const repetition = Math.min(1, question.repeated / 5);
  return Math.round(
    (frequency * 0.4 + marks * 0.35 + recency * 0.15 + repetition * 0.1) * 100,
  );
}
