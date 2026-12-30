export type StudyTopic = {
  name: string;
  priority: number;
  estimatedMinutes?: number;
};

export type StudySession = {
  topic: string;
  minutes: number;
  breakMinutes: number;
  priority: number;
};

export function generateStudySchedule(
  topics: StudyTopic[],
  availableMinutes: number,
  preferredSessionMinutes = 45,
  breakMinutes = 10,
) {
  if (availableMinutes <= 0 || topics.length === 0) return [];
  const safeSession = Math.max(15, preferredSessionMinutes);
  const safeBreak = Math.max(0, breakMinutes);
  const ordered = [...topics].sort((a, b) => b.priority - a.priority);
  const sessions: StudySession[] = [];
  let remaining = Math.max(0, availableMinutes);

  for (const topic of ordered) {
    if (remaining <= 0) break;
    const minutes = Math.min(
      topic.estimatedMinutes || safeSession,
      safeSession,
      remaining,
    );
    if (minutes > 0) {
      sessions.push({
        topic: topic.name,
        minutes,
        breakMinutes: safeBreak,
        priority: topic.priority,
      });
      remaining -=
        minutes +
        (sessions.length < ordered.length ? Math.min(safeBreak, remaining) : 0);
    }
  }
  return sessions;
}
