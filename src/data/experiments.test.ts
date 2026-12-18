import { describe, it, expect } from 'vitest'
import { buildTrace, experiments, ParameterError, parseTrace } from './experiments'
import lessons from './generated/pack-dsa.json'

describe('editable algorithm walkthroughs', () => {
  it('keeps the visible Python unchanged for every default and every observation out of the visible program', () => {
    expect(Object.keys(experiments)).toHaveLength(lessons.chapters.length)
    for (const { number, example } of lessons.chapters) {
      const spec = experiments[number]
      const initial = buildTrace(
        number,
        example,
        spec.fields.map((f) => f.initial),
      )
      expect(initial.source).toBe(example)
      const next = buildTrace(
        number,
        example,
        spec.fields.map((f) => f.other),
      )
      expect(next.source).not.toBe(example)
      expect(next.source).not.toContain('_frame')
      expect(next.program).toContain('_frame')
    }
  })
  it('rejects out-of-bounds, invalid or nonterminating examples before starting a worker', () => {
    const invalid: [number, string[]][] = [
      [1, ['5 0', '0 2']],
      [2, ['9 3', '5']],
      [3, ['5 3', '0']],
      [4, ['4; print(5)']],
      [5, ['']],
      [6, ['2 3.5']],
      [7, ['3 4', '3']],
      [8, ['0 1 1']],
      [8, ['1 0']],
      [8, ['0 2']],
      [9, ['a"\nprint(3)']],
      [10, ['1 -1 5 6']],
      [10, ['-1']],
      [11, ['1', '2']],
      [12, ['1 1 1 1 1 1 1', '0']],
      [13, ['4 2']],
      [14, ['5000']],
      [15, ['1 3 5', '4']],
      [16, ['1 2 2 1', '3']],
      [17, ['1 -1 0']],
      [18, ['0 2']],
      [19, ['2', '-2']],
      [20, ['1 2', '3']],
    ]
    for (const [id, values] of invalid)
      expect(() => buildTrace(id, lessons.chapters[id - 1].example, values)).toThrow(ParameterError)
  })
  it('separates observations from stdout, including runs with no answer', () => {
    const frame = '@@trace[["a","3"],[0],"测试","Test"]'
    expect(parseTrace(frame)).toEqual({
      frames: [{ cells: ['*a', '3'], active: [0], caption: ['测试', 'Test'] }],
      output: '',
    })
    expect(parseTrace('3\n' + frame + '\n').output).toBe('3')
    expect(() => parseTrace('text')).toThrow()
  })
})
