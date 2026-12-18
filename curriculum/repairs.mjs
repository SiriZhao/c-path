import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { levels } from './parse.mjs'

// Each starter runs successfully but gives a wrong answer on the first example.
// Keep the failing code and the corrected body side by side for regression tests.
export function repairsFor(language) {
  const raw = readFileSync(new URL('./repairs/' + language + '.txt', import.meta.url), 'utf8')
  const rows = raw.trim().split(/\r?\n/)
  assert.equal(rows.length, 6, language)
  return rows.map((row, i) => {
    const [key, tz, te, sz, se, iz, ie, hz, he, ez, ee, cases, broken, fixed, ...rest] = row.split('¦')
    const id = 'repair-' + language + '-' + key
    assert(!rest.length && fixed && broken !== fixed, id)
    const testCases = cases.split(';').map((pair, index) => {
      const [input, value] = pair.split('=')
      assert(/^-?\d+( -?\d+)*$/.test(input) && /^-?\d+$/.test(value), id + ' ' + pair)
      assert(input.split(' ').length <= 100 && input.split(' ').every((x) => Math.abs(+x) <= 1000), id)
      return { id: 'case-' + (index + 1), input: input + '\n', expectedOutput: value + '\n' }
    })
    assert(testCases.length >= 6, id)
    const task = {
      id,
      number: (i + 1) * 2,
      title: [tz, te],
      statement: [sz, se],
      inputFormat: [iz, ie],
      outputFormat: ['每组输出一个整数。', 'Print one integer per case.'],
      constraints: [
        '每行 1 至 100 个整数，取值范围 −1000 至 1000。输入说明中可能有更严格的限制。',
        'Each line contains 1 to 100 integers from −1000 to 1000. Observe any narrower bounds in the input format.',
      ],
      hints: [hz.split(' • '), he.split(' • ')],
      explanation: [ez, ee],
      testCases,
      difficulty: levels[[0, 1, 1, 2, 2, 3][i]],
    }
    return { task, broken: broken.replaceAll('↵', '\n'), fixed: fixed.replaceAll('↵', '\n') }
  })
}
