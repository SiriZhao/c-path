import { describe, expect, it, vi } from 'vitest'
import {
  algorithmAnswer,
  all,
  archived,
  byKey,
  choices,
  coding,
  complete,
  groupFor,
  languages,
  loadItem,
  nextItem,
  pack,
  preferred,
  searchTerms,
  series,
  solutionLanguages,
  solved,
  trackFor,
  tracks,
  uniqueDone,
  type Item,
} from './library'
import { labs } from './web'
import { formal } from './index'
import { provider } from '../lib/runtime/remote'
import { exportProgress, importProgress, recordLearningEvent } from '../lib/storage'
import { EMPTY_PROGRESS } from '../types'

const byId = (id: string) => byKey.get(id)!
const code = all.filter((q) => q.kind !== 'read' && q.kind !== 'web')
const core = code.filter((q) => q.key.startsWith('core-'))
const drills = all.filter((q) => q.kind === 'read')
const repairs = code.filter((q) => q.kind === 'repair')
const algorithms = series('dsa')

describe('curriculum links', () => {
  it('counts shared challenges and algorithm editions once, excluding archive entries', () => {
    expect(core).toHaveLength(36)
    expect(algorithms).toHaveLength(100)
    expect(formal).toHaveLength(200)
    expect(series('sql')).toHaveLength(48)
    expect(drills).toHaveLength((languages.length + 1) * 12)
    expect(repairs).toHaveLength((languages.length - 2) * 6)
    expect(code.filter((q) => q.kind === 'project')).toHaveLength((languages.length - 2) * 6)
    expect(all).toHaveLength(200 + 36 + 36 + 100 + 48 + repairs.length * 2 + drills.length)
    expect(new Set(all.map((q) => q.key)).size).toBe(all.length)
    expect(byKey.size).toBe(
      all.length +
        core.length * (coding.length - 2) +
        algorithms.length * (coding.length - 1) +
        archived.length,
    )
    expect(archived.every((q) => q.kind === 'archive' && !all.includes(q))).toBe(true)
    expect(uniqueDone({ ...EMPTY_PROGRESS, completed: archived.map((q) => q.id) })).toBe(0)
    const local = languages
      .filter((c) => !provider(c.id))
      .map((c) => c.id)
      .sort()
    expect(local).toEqual(['c', 'cpp', 'javascript', 'php', 'python', 'ruby', 'sql', 'typescript'])
  })

  it('has a unique, reachable chapter and starter for every exercise', async () => {
    const owned = new Set<string>()
    for (const c of tracks) {
      const rows = c.chapters.flatMap((unit) => {
        expect(trackFor(unit.id)).toBe(c)
        return groupFor(unit.id)
      })
      expect(rows).toEqual(series(c.id))
      expect(rows.length).toBe(
        c.id === 'c'
          ? 200
          : c.id === 'sql'
            ? 48
            : c.id === 'dsa'
              ? 100
              : ['html', 'css'].includes(c.id)
                ? 36
                : 60,
      )
      for (const row of rows) {
        expect(row.track).toBe(c.id)
        expect(byId(row.id)).toBe(row)
        expect(owned.has(row.id)).toBe(false)
        owned.add(row.id)
      }
      if (c.id === 'c') continue
      const loaded = await pack(c.id)
      for (const ch of loaded.chapters) {
        const items = groupFor(ch.id)
        expect(items.length).toBeGreaterThan(0)
        if (c.id === 'dsa') {
          expect(ch.steps!.length).toBeGreaterThan(1)
          continue
        }
        const drill = ch.drill!
        expect(items[0].id).toBe(drill.id)
        expect(drill.starter.split('___')).toHaveLength(2)
        expect(drill.starter.replace('___', () => drill.answer)).toBe(ch.example)
        expect(new Set(drill.options).size).toBe(3)
        expect(drill.options).toContain(drill.answer)
      }
    }
    expect(owned.size).toBe(all.length + core.length * (coding.length - 2))
  })

  it('keeps visual tasks separate from runnable languages and connects every project to a bilingual unit', () => {
    expect(labs.size).toBe(48)
    expect(all.filter((q) => q.kind === 'web')).toHaveLength(labs.size)
    for (const lab of labs.values()) {
      const item = byId(lab.id)
      expect(item.unit).toBe(item.language + '-' + lab.number)
      expect(item.kind).toBe('web')
      expect(lab.markup.length > 0).toBe(item.language === 'css')
      expect(coding.map((c) => c.id)).not.toContain(item.language)
      expect(choices(item)).toHaveLength(1)
      expect(new Set(lab.checks.map((c) => c.selector + '@' + c.test)).size).toBe(lab.checks.length)
      for (const pair of [lab.title, lab.statement, lab.hint, lab.explanation]) {
        expect(pair).toHaveLength(2)
        expect(pair[0]).toMatch(/\p{Script=Han}/u)
        expect(pair[1]).not.toMatch(/\p{Script=Han}/u)
      }
    }
  })

  it('can lazy-load every language edition and a solution for every coding task', async () => {
    const errors: string[] = []
    for (const row of code) {
      const variants = choices(row)
      const languages =
        row.track === 'dsa' ? coding.length : row.key.startsWith('core-') ? coding.length - 1 : 1
      if (variants.length !== languages) errors.push(row.id + ' variants')
      for (const item of variants) {
        const q = await loadItem(item)
        if (
          q.id !== item.id ||
          q.title !== item.title ||
          !q.statement ||
          !q.inputFormat ||
          !q.outputFormat ||
          !q.explanation ||
          q.hints.length !== 3 ||
          !q.starterCode ||
          !q.referenceSolution ||
          q.starterCode === q.referenceSolution ||
          (q.testCases.length < 5 && !(q.testCases.length === 1 && q.testCases[0].input === '')) ||
          q.examples.length < 1
        )
          errors.push(item.id)
        if (
          item.track === 'dsa' &&
          (!q.walkthrough ||
            q.walkthrough.length < 2 ||
            q.solutionLanguage !== (solutionLanguages.includes(item.language) ? item.language : 'python'))
        )
          errors.push(item.id + ' steps')
      }
    }
    expect(errors).toEqual([])
  }, 30000)

  it('keeps runnable algorithm answers separate from the editor language', async () => {
    expect(solutionLanguages).toHaveLength(10)
    for (const q of algorithms) {
      const solutions = await Promise.all(solutionLanguages.map((id) => algorithmAnswer(q.key, id)))
      expect(new Set(solutions).size, q.key).toBe(solutionLanguages.length)
    }
    const ruby = preferred(algorithms[0], 'ruby')
    expect(nextItem(EMPTY_PROGRESS, ruby)?.language).toBe('ruby')
    expect(preferred(algorithms[0], 'sql')).toBe(algorithms[0])
    expect(preferred(algorithms[0], 'unknown')).toBe(algorithms[0])
  })

  it('searches both locales, common abbreviations and exact language names', () => {
    const ids = (phrase: string) => all.filter(searchTerms(phrase)).map((q) => q.key)
    expect(ids('KMP')).toEqual(['dsa-border', 'dsa-find-all'])
    expect(ids('BFS')).toEqual(ids('广度优先'))
    expect(ids('breadth-first search')).toEqual(ids('广度优先'))
    expect(ids('Dijkstra')).toContain('dsa-dijkstra')
    expect(ids('二分查找')).toEqual(ids('Binary search'))
    expect(ids('二分查找').filter((id) => id.startsWith('dsa-'))).toHaveLength(5)
    expect(searchTerms('java')(byId('javascript-join'))).toBe(false)
    expect(searchTerms('Java TWO stops')(byId('java-join'))).toBe(true)
    expect(searchTerms('Js 两站')(byId('javascript-join'))).toBe(true)
    expect(searchTerms('c++ 前缀和')(byId('dsa-slice--cpp'))).toBe(true)
  })

  it('serves complete English practice text without changing inputs or reference code', async () => {
    vi.resetModules()
    vi.stubGlobal('location', { href: 'https://test.invalid/?lang=en#/bank' })
    try {
      const eng = await import('./library')
      const errors: string[] = []
      for (const row of code) {
        const cn = await loadItem(row)
        const en = await eng.loadItem(eng.byKey.get(row.id) as Item)
        const body = [
          en.title,
          en.chapter,
          en.statement,
          en.inputFormat,
          en.outputFormat,
          en.constraints,
          ...en.hints,
          en.explanation,
          ...(en.walkthrough ?? []),
        ]
        if (
          body.some((x) => !x || /\p{Script=Han}/u.test(x)) ||
          cn.referenceSolution !== en.referenceSolution ||
          JSON.stringify(cn.testCases) !== JSON.stringify(en.testCases)
        )
          errors.push(cn.id)
      }
      expect(errors).toEqual([])
    } finally {
      vi.unstubAllGlobals()
      vi.resetModules()
    }
  }, 30000)
})

describe('progress across languages', () => {
  it('preserves legacy drafts and separates per-language runs from distinct solves', () => {
    const cId = 'orig-hello-world'
    let p = importProgress(
      JSON.stringify({ version: 1, completed: [cId], code: { [cId]: '/* my old program */' } }),
    )
    const js = byId('javascript-join'),
      py = byId('python-join')
    const algo = byId('dsa-slice--java')
    p = recordLearningEvent(p, js.id, 'sample-passed')
    expect(uniqueDone(p)).toBe(1)
    p = recordLearningEvent(p, js.id, 'local-tests-passed')
    expect(complete(p, py)).toBe(false)
    expect(solved(p, py)).toBe(true)
    p = recordLearningEvent(p, py.id, 'local-tests-passed')
    p = recordLearningEvent(p, algo.id, 'online-tests-passed')
    p = recordLearningEvent(p, 'python-read-1', 'drill-passed')
    p = recordLearningEvent(p, 'python-read-1', 'opened')
    p = importProgress(exportProgress({ ...p, algorithmLanguage: 'java' }))
    expect(p.code[cId]).toBe('/* my old program */')
    expect(p.algorithmLanguage).toBe('java')
    expect(p.states['python-read-1']).toBe('drill-passed')
    expect(complete(p, algorithms[0])).toBe(true)
    expect(uniqueDone(p)).toBe(4)
  })
})
