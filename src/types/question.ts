export type Question = {
  id: string
  subject: string
  year: number
  unit: string
  topic: string
  text: string
  marks: number
  type: string
  normalized: string
  repeated: number
  sourcePaper?: string
}
