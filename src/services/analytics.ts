import type { Question } from '../types/question'

export function calculateRepetitionCount(question: Question, questions: Question[]) {
  const target = new Set(question.normalized.split(' ').filter((word) => word.length >= 4))
  if (!target.size) return 1
  const seenYears = new Set<number>()
  questions.forEach((candidate) => {
    if (candidate.normalized === question.normalized) {
      seenYears.add(candidate.year)
      return
    }
    const candidateWords = new Set(candidate.normalized.split(' ').filter((word) => word.length >= 4))
    const intersection = [...target].filter((word) => candidateWords.has(word)).length
    const union = new Set([...target, ...candidateWords]).size
    if (union > 0 && intersection / union >= 0.55) {
      seenYears.add(candidate.year)
    }
  })
  return Math.max(1, seenYears.size)
}

export function annotateRepetition(questions: Question[]) {
  return questions.map((question) => ({
    ...question,
    repeated: calculateRepetitionCount(question, questions),
  }))
}

export function calculateTopicAnalytics(questions: Question[]) {
  const totals = new Map<string, { frequency: number; marks: number; years: Set<number>; count: number }>()
  questions.forEach((question) => {
    const current = totals.get(question.topic) || { frequency: 0, marks: 0, years: new Set<number>(), count: 0 }
    current.frequency += 1
    current.marks += question.marks
    current.years.add(question.year)
    current.count += 1
    totals.set(question.topic, current)
  })
  return [...totals.entries()].map(([topic, value]) => ({
    topic,
    frequency: value.frequency,
    marks: value.marks,
    years: value.years.size,
    count: value.count,
  })).sort((a, b) => b.marks - a.marks || b.frequency - a.frequency)
}

export function calculateUnitMarks(questions: Question[]) {
  const totals = new Map<string, { marks: number; count: number }>()
  questions.forEach((question) => {
    const current = totals.get(question.unit) || { marks: 0, count: 0 }
    current.marks += question.marks
    current.count += 1
    totals.set(question.unit, current)
  })
  const totalMarks = [...totals.values()].reduce((sum, value) => sum + value.marks, 0)
  return [...totals.entries()].map(([unit, value]) => ({
    unit,
    marks: value.marks,
    count: value.count,
    percentage: totalMarks ? Math.round(value.marks / totalMarks * 100) : 0,
  })).sort((a, b) => b.marks - a.marks)
}

export function calculatePriorityScore(question: Question | undefined, questions: Question[]) {
  if (!question) return 0
  const topicStats = calculateTopicAnalytics(questions)
  const maxFrequency = Math.max(1, ...topicStats.map((item) => item.frequency))
  const maxMarks = Math.max(1, ...topicStats.map((item) => item.marks))
  const topic = topicStats.find((item) => item.topic === question.topic)
  const frequency = (topic?.frequency || 0) / maxFrequency
  const marks = (topic?.marks || 0) / maxMarks
  const latestYear = Math.max(...questions.map((item) => item.year), 2021)
  const recency = 1 - Math.min(1, Math.max(0, latestYear - question.year) / 4)
  const repetition = Math.min(1, question.repeated / 5)
  return Math.round((frequency * 0.40 + marks * 0.35 + recency * 0.15 + repetition * 0.10) * 100)
}
