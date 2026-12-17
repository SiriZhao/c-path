import { describe, it, expect } from 'vitest'
import { compareOutput, executeLocalTests } from './comparator'
import { done, importProgress, recordLearningEvent, toggle } from './storage'
import { EMPTY_PROGRESS } from '../types'
import { chapters, formal } from '../data'
import { lessons } from '../ui/lessons'

describe('record compatibility', () => {
  it('remaps the previous strings chapter exactly once', () => {
    const old = {
      ...EMPTY_PROGRESS,
      curriculum: undefined,
      currentChapter: 'chapter-10',
      completed: ['orig-hello-world'],
      favorites: ['pat-2_0'],
    }
    const next = importProgress(JSON.stringify(old))
    expect(next.currentChapter).toBe('chapter-9')
    expect(next.completed).toEqual(old.completed)
    expect(next.favorites).toEqual(old.favorites)
    expect(importProgress(JSON.stringify({ ...next, currentChapter: 'chapter-10' })).currentChapter).toBe(
      'chapter-10',
    )
  })
  it('rejects destructive empty imports and non-object drafts', () => {
    for (const sample of [
      { version: 2 },
      { version: 1, completed: [42], code: { foo: 3 } },
      { ...EMPTY_PROGRESS, code: [] },
      { ...EMPTY_PROGRESS, favorites: 'bad' },
    ]) {
      expect(() => importProgress(JSON.stringify(sample))).toThrow()
    }
  })
  it('does not confuse a sample pass, review and final completion', () => {
    const id = 'orig-hello-world'
    let record = recordLearningEvent(EMPTY_PROGRESS, id, 'sample-passed')
    expect(done(record, id)).toBe(false)
    record = recordLearningEvent(record, id, 'local-tests-passed')
    expect(done(record, id)).toBe(true)
    expect(record.completed).toEqual([id])
    expect(toggle(toggle([], id), id)).toEqual([])
    expect(recordLearningEvent(record, id, 'needs-review').states[id]).toBe('local-tests-passed')
  })
})
describe('content and comparison invariants', () => {
  it('has one lesson and at least one exercise per chapter', () => {
    expect(lessons.length).toBe(chapters.length)
    expect(formal[0].id).toBe('orig-hello-world')
    for (const chapter of chapters) expect(formal.some((q) => q.chapter === chapter.title)).toBe(true)
  })
  it('tolerates only a single final line break', () => {
    expect(compareOutput('a\r\n', 'a').passed).toBe(true)
    expect(compareOutput('a\n\n', 'a').passed).toBe(false)
    expect(compareOutput('a\nb', 'a\n b').diff).toContain('第 2 行第 1 列')
  })
  it('never awards credit to an empty set or a crashed program printing the answer', async () => {
    const empty = await executeLocalTests([], async () => ({ status: 'OK' }))
    expect(empty.passed).toBe(false)
    const crash = await executeLocalTests(
      ['a', 'b'].map((id) => ({ id, input: '', expectedOutput: '1' })),
      async () => ({ status: 'RUNTIME_ERROR', stdout: '1' }),
    )
    expect(crash.passed).toBe(false)
    expect(crash.results).toHaveLength(1)
  })
})
