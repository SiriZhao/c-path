import { describe, expect, it } from 'vitest'
import { chapters, formal, archive, questions, loadQuestion } from './index'
import { validateQuestions, validateChapters } from './schema'
import old from './originals.json'
import phase6 from './originals-phase6.json'
import pat from './questions.json'

const sources = Object.values(
  import.meta.glob('./originals*.json', { eager: true, import: 'default' }),
).flat()
describe('question bank schema', () => {
  it('indexes all published questions and preserves both legacy collections', async () => {
    expect(formal).toHaveLength(sources.length)
    expect(archive).toHaveLength(pat.length)
    expect(questions).toHaveLength(sources.length + pat.length)
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length)
    expect(chapters.length).toBeGreaterThan(0)
    const ids = new Set(formal.map((q) => q.id))
    for (const q of [...old, ...phase6]) expect(ids.has(q.id)).toBe(true)
    const originals = new Map(validateQuestions(sources).map((q) => [q.id, q]))
    for (const entry of formal) expect(await loadQuestion(entry)).toEqual(originals.get(entry.id))
    for (const entry of archive) {
      const q = await loadQuestion(entry)
      expect(q.sourceKind).toBe('pat-import')
      expect(q.referenceSolution).toBe('')
    }
  })
  it('rejects duplicate or malformed records', () => {
    expect(() => validateQuestions([pat[0], pat[0]])).toThrow('重复 id')
    expect(() => validateQuestions([{ ...pat[0], id: 'bad-id' }])).toThrow('格式无效')
    for (const bad of [
      { testCases: [] },
      { examples: [{ input: '', output: '???' }] },
      { hints: ['a', 'a', 'b'] },
      { sourceKind: 'pat-import' },
    ]) {
      expect(() => validateQuestions([{ ...old[0], ...bad }])).toThrow()
    }
    expect(() => validateChapters([{ ...chapters[0], requires: [chapters[0].id] }])).toThrow()
  })
})
