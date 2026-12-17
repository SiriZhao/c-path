import type { TestCase } from '../types'

export type Comparison = { passed: boolean; expected: string; actual: string; diff?: string }

function normalize(value: string): string {
  return value.replace(/\r\n/g, '\n').replace(/\r/g, '\n').replace(/\n$/, '')
}

export function compareOutput(expected: string, actual: string): Comparison {
  const left = normalize(expected)
  const right = normalize(actual)
  if (left === right) return { passed: true, expected, actual }
  const a = Array.from(left),
    b = Array.from(right)
  const max = Math.max(a.length, b.length)
  let index = 0
  while (index < max && a[index] === b[index]) index += 1
  const lines = a.slice(0, index).join('').split('\n')
  const show = (c: string) =>
    c === undefined ? '已结束' : c === ' ' ? '空格' : c === '\n' ? '换行' : JSON.stringify(c)
  return {
    passed: false,
    expected,
    actual,
    diff: `第 ${lines.length} 行第 ${Array.from(lines.at(-1)!).length + 1} 列，期望 ${show(a[index])}，实际 ${show(b[index])}`,
  }
}

export async function executeLocalTests(
  testCases: TestCase[],
  execute: (input: string, index: number) => Promise<{ status: string; stdout?: string; detail?: string }>,
) {
  const results = [] as Array<Comparison & { id: string; status: string; detail?: string }>
  for (const testCase of testCases) {
    const output = await execute(testCase.input, results.length)
    const comparison = compareOutput(testCase.expectedOutput, output.stdout ?? '')
    results.push({
      id: testCase.id,
      status: output.status,
      detail: output.detail,
      ...comparison,
      passed: output.status === 'OK' && comparison.passed,
    })
    if (output.status !== 'OK') break
  }
  return {
    results,
    passed:
      results.length > 0 && results.length === testCases.length && results.every((result) => result.passed),
  }
}
