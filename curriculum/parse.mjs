// Compact bilingual source rows, expanded once during catalog generation.
export const levels = ['入门', '基础', '进阶', '挑战']
export function problems(source, prefix, unit, chapterSize = 3) {
  return source
    .trim()
    .split('\n')
    .filter((row) => !row.startsWith('#') && row.trim())
    .map((row, i) => {
      const [key, tz, te, sz, se, iz, ie, hz, he, ez, ee, tests, ...extra] = row.split('|')
      if (!tests || extra.length) throw Error('Expected 12 fields for ' + key)
      const number = unit || 1 + Math.floor(i / chapterSize)
      const cases = tests.split(';').map((pair, j) => {
        const [input, expected] = pair.split('=')
        if (expected == null) throw Error(key + ' missing output for ' + input)
        return { id: 'case-' + (j + 1), input: input + '\n', expectedOutput: expected + '\n' }
      })
      const starter = prefix === 'core'
      return {
        id: prefix + '-' + key,
        number,
        title: [tz, te],
        statement: [sz, se],
        inputFormat: [iz, ie],
        outputFormat: ['输出答案，单独占一行。', 'Print the answer on one line.'],
        constraints:
          starter && key === 'february'
            ? ['每组输入一个公历年份，范围为 1 至 9999。', 'Supply one year from 1 to 9999 per case.']
            : starter
              ? [
                  '每组一行，含 1 至 100 个整数，每个数的绝对值不超过 1000。另有说明时按题意取值。',
                  'Each case is a line of 1 to 100 integers between −1000 and 1000. Apply any tighter bounds given above.',
                ]
              : [
                  '每组一行，至多 1000 个整数，每个数的绝对值不超过 10000。答案在 32 位有符号整数范围内。',
                  'Each case fits on a line of up to 1,000 integers from −10,000 to 10,000. The answer fits in a signed 32-bit integer.',
                ],
        hints: [hz.split('/ '), he.split('/ ')],
        explanation: [ez, ee],
        testCases: cases,
        difficulty:
          levels[
            starter
              ? Math.min(3, Math.floor((number - 1) / 3))
              : Math.min(3, Math.floor((number - 1) / 6) + Number(i >= 3))
          ],
      }
    })
}
