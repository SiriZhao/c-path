import summaries from './generated/index.json'
import chapterData from './chapters.json'
import { validateChapters, validateQuestions } from './schema'
import type { Question } from '../types'

export type Entry = Pick<Question, 'id' | 'title' | 'topics' | 'chapter' | 'difficulty'>
export const formal: Entry[] = summaries.formal
export const archive: Entry[] = summaries.archive
export const chapters = validateChapters(chapterData)
export const questions = [...formal, ...archive]
export const byId = new Map(questions.map((q) => [q.id, q]))
export const chapterOf = (q: Entry) => chapters.find((c) => c.title === q.chapter)
export const inChapter = (name: string) => formal.filter((q) => q.chapter === name)
export const twoDigits = (n: number) => String(n).padStart(2, '0')
export const bankLink = (chapter: string) => '#/bank?chapter=' + encodeURIComponent(chapter)
export const practiceLink = (id: string) => '#/practice/' + id
export const lessonLink = (q: Entry) => '#/courses/' + (chapterOf(q)?.id ?? 'chapter-1')
const chunks = import.meta.glob(['./generated/chapter-*.json', './generated/archive.json'], {
  import: 'default',
})
const cache = new Map<string, Question[]>()
export async function loadQuestion(entry: Entry) {
  const key = entry.id.startsWith('pat-') ? 'archive' : chapterOf(entry)?.id
  if (!key) throw Error('找不到对应的章节')
  if (!cache.has(key)) {
    const data = await chunks['./generated/' + key + '.json']()
    cache.set(key, validateQuestions(data))
  }
  const question = cache.get(key)?.find((q) => q.id === entry.id)
  if (!question) throw Error('本章缺少这道题')
  return question
}
