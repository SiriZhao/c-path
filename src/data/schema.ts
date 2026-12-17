import type { Question } from '../types'
import { compareOutput } from '../lib/comparator'

export type Chapter = { id: string; number: number; title: string; topics: string[]; requires: string[] }
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
const text = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
function strings(value: unknown, min = 1): value is string[] {
  return (
    Array.isArray(value) && value.length >= min && value.every(text) && new Set(value).size === value.length
  )
}

export function validateQuestions(value: unknown): Question[] {
  if (!Array.isArray(value)) throw new Error('题库数据必须是数组')
  const ids = new Set<string>()
  for (const item of value) {
    if (!record(item) || !text(item.id) || !/^(pat-[0-9]+_[0-9]+|orig-[a-z0-9-]+)$/.test(item.id))
      throw Error('题目 id 格式无效')
    const id = item.id
    if (ids.has(id)) throw Error('重复 id ' + id)
    ids.add(id)
    const check = (condition: unknown, field: string) => {
      if (!condition) throw Error(id + ' 的 ' + field + ' 无效')
    }
    check(
      text(item.title) &&
        text(item.chapter) &&
        strings(item.topics) &&
        text(item.starterCode) &&
        text(item.source),
      '基本信息',
    )
    check(record(item.provenance) && text(item.provenance.path) && text(item.provenance.sha256), '来源')
    if (id.startsWith('pat-')) {
      check(
        item.sourceKind === 'pat-import' &&
          item.reviewStatus === 'source-imported-needs-statement-and-tests' &&
          item.contentStatus === 'imported' &&
          Array.isArray(item.testCases) &&
          !item.testCases.length &&
          Array.isArray(item.examples) &&
          !item.examples.length,
        '档案',
      )
      continue
    }
    check(
      item.sourceKind === 'original' &&
        item.reviewStatus === 'reviewed' &&
        item.contentStatus === 'ready-for-local-judge',
      '审核状态',
    )
    for (const key of [
      'statement',
      'constraints',
      'inputFormat',
      'outputFormat',
      'explanation',
      'referenceSolution',
      'author',
      'testVersion',
    ])
      check(text(item[key]), key)
    check(
      strings(item.hints, 3) && ['入门', '基础', '进阶', '挑战'].includes(String(item.difficulty)),
      '教学内容',
    )
    const tests = item.testCases,
      examples = item.examples
    if (!Array.isArray(tests) || !Array.isArray(examples)) throw Error(id + ' 缺少测试或样例')
    check(
      tests.every(
        (c) => record(c) && text(c.id) && typeof c.input === 'string' && typeof c.expectedOutput === 'string',
      ),
      '测试',
    )
    const fixed = tests.length === 1 && tests[0].input === ''
    check(
      (fixed || tests.length >= 5) &&
        new Set(tests.map((c) => c.id)).size === tests.length &&
        new Set(tests.map((c) => c.input)).size === tests.length,
      '测试覆盖',
    )
    check(
      examples.length >= (fixed ? 1 : 2) &&
        examples.every(
          (e) =>
            record(e) &&
            typeof e.output === 'string' &&
            tests.some(
              (c) => c.input === e.input && compareOutput(c.expectedOutput, e.output as string).passed,
            ),
        ),
      '样例',
    )
  }
  return value as Question[]
}

export function validateChapters(value: unknown): Chapter[] {
  if (!Array.isArray(value) || !value.length) throw Error('缺少章节数据')
  const ids = new Set<string>(),
    names = new Set<string>()
  value.forEach((c, i) => {
    if (
      !record(c) ||
      !text(c.id) ||
      ids.has(c.id) ||
      c.number !== i + 1 ||
      !text(c.title) ||
      names.has(c.title) ||
      !strings(c.topics) ||
      !strings(c.requires, 0) ||
      !c.requires.every((id) => ids.has(id))
    )
      throw Error('章节顺序或依赖无效 ' + (i + 1))
    ids.add(c.id)
    names.add(c.title)
  })
  return value as Chapter[]
}
