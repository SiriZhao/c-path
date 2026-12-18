import { describe, it, expect } from 'vitest'
import { getPlan, inPlan, nextPractice, plans } from './plans'
import { byKey, trackFor, series, uniqueDone } from './library'
import { EMPTY_PROGRESS } from '../types'
import { exportProgress, importProgress, recordLearningEvent } from '../lib/storage'

describe('study plans', () => {
  it('links every supported language and day to real course content', () => {
    expect(plans.map((p) => p.id)).toEqual([
      'first-week',
      'c',
      'debug',
      'sql',
      'projects',
      'web',
      'interview',
      'deep-dive',
    ])
    for (const plan of plans) {
      for (const lang of plan.languages) {
        const data = getPlan(EMPTY_PROGRESS, plan.id, lang)!
        expect(data.days.length).toBeGreaterThan(5)
        expect(data.rows.every((q) => q.language === lang && byKey.has(q.id) && !!trackFor(q.unit))).toBe(
          true,
        )
        expect(data.days.every((day) => day.goal && day.rows.length >= 2)).toBe(true)
        expect(new Set(data.rows.map((q) => q.key)).size).toBe(data.rows.length)
        expect(data.next).toBe(data.rows[0])
        const pinned = {
          ...EMPTY_PROGRESS,
          plan: { id: plan.id, language: lang },
          completed: data.rows.map((q) => q.id),
        }
        expect(getPlan(pinned)?.remaining).toBe(0)
        expect(nextPractice(pinned, data.rows.at(-1)!)).toBeUndefined()
      }
    }
  })
  it('moves through the selected plan, skips previous solves, and restores the pin', () => {
    const pinned = { ...EMPTY_PROGRESS, plan: { id: 'first-week', language: 'python' } }
    const p = recordLearningEvent(pinned, 'python-join', 'local-tests-passed')
    const first = byKey.get('python-read-1')!
    expect(inPlan(p, first)?.index).toBe(0)
    expect(nextPractice(p, first)?.id).toBe('python-voucher')
    expect(nextPractice(p, byKey.get('python-voucher')!)?.id).toBe('python-read-2')
    const reloaded = importProgress(exportProgress(p))
    expect(getPlan(reloaded)?.url).toBe('#/plans/first-week?language=python')
    expect(inPlan(p, byKey.get('javascript-join')!)).toBeUndefined()
    expect(getPlan(reloaded, 'first-week', 'javascript')?.remaining).toBe(21)
    expect(uniqueDone(reloaded)).toBe(1)
  })
  it('accepts algorithm solves in other languages while keeping plan navigation consistent', () => {
    const pinned = { ...EMPTY_PROGRESS, plan: { id: 'interview', language: 'go' } }
    const p = recordLearningEvent(pinned, 'dsa-slice--java', 'online-tests-passed')
    expect(getPlan(p)?.next.id).toBe('dsa-pivot--go')
    expect(getPlan(p)?.remaining).toBe(41)
    expect(nextPractice(p, byKey.get('dsa-pivot--go')!)?.id).toBe('dsa-two-sum--go')
    expect(getPlan({ ...p, plan: { id: 'unknown', language: 'none' } })).toBeUndefined()
    expect(getPlan(p, 'interview', 'unknown')?.lang).toBe('python')
    expect(nextPractice(p, series('c')[0])?.id).toBe(series('c')[1].id)
  })
})
