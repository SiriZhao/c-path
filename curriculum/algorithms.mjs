import { readdirSync, readFileSync } from 'node:fs'
import { levels } from './parse.mjs'
import python from './languages/python.mjs'

const chapters = [],
  problems = [],
  references = {}
const dir = 'curriculum/algorithms'
const walkthroughs = new Map()
for (const line of readFileSync('curriculum/walkthroughs.txt', 'utf8').trim().split(/\r?\n/)) {
  const [key, example, zh, en, ...rest] = line.split('¦')
  const steps = [zh.split(' / '), en.split(' / ')]
  if (
    !example ||
    rest.length ||
    steps[0].length < 2 ||
    steps[0].length !== steps[1].length ||
    walkthroughs.has(key) ||
    /[\u3400-\u9fff]/.test(en)
  )
    throw Error('Check worked example ' + key)
  walkthroughs.set(key, { example, steps })
}
const code = (s) => s.replaceAll('↵', '\n')
for (const name of readdirSync(dir)
  .filter((f) => f.endsWith('.txt'))
  .sort()) {
  const text = readFileSync(dir + '/' + name, 'utf8')
    .replaceAll('\r', '')
    .trim()
  const [head, trace, rows] = text.split('\n---\n')
  const [titles, goal, reason, expected, ...program] = head.split('\n')
  const number = chapters.length + 1
  const steps = trace.split('\n').map((row) => {
    const [cells, zh, en] = row.split('¦')
    if (!en || !zh) throw Error(name + ' trace')
    return { cells: cells.split(' '), caption: [zh, en] }
  })
  chapters.push({
    id: 'dsa-' + number,
    number,
    title: titles.split('¦'),
    intro: goal.split('¦'),
    learn: reason.split('¦'),
    expected,
    example: program.join('\n') + '\n',
    steps,
  })
  for (const [i, row] of rows.split('\n').entries()) {
    const [key, z, e, sz, se, iz, ie, hz, he, ez, ee, cases, body, ...rest] = row.split('¦')
    const id = 'dsa-' + key
    if (rest.length || !body) throw Error(id + ' needs 13 fields')
    const testCases = cases.split(';').map((pair, k) => {
      const [input, n] = pair.split('=')
      if (!/^-?\d+$/.test(n)) throw Error(id + ' ' + pair)
      return { id: 'case-' + (k + 1), input: input + '\n', expectedOutput: n + '\n' }
    })
    references[id] = python.starter.replace('    return 0', () =>
      code(body)
        .split('\n')
        .map((line) => '    ' + line)
        .join('\n'),
    )
    const walkthrough = walkthroughs.get(key)
    if (!walkthrough || walkthrough.example !== cases.split(';')[0]) throw Error(id + ' example 1 changed')
    walkthroughs.delete(key)
    problems.push({
      id,
      number,
      walkthrough: walkthrough.steps,
      title: [z, e],
      statement: [sz, se],
      inputFormat: [iz, ie],
      explanation: [ez, ee],
      difficulty: levels[Math.min(3, Math.floor(number / 8) + Math.floor(i / 2))],
      testCases,
      hints: [hz.split(' / '), he.split(' / ')],
      constraints: [
        '单组输入不超过 1000 个整数，数值在 −10000 至 10000 之间，另有界限时以题面为准。答案在 32 位有符号整数范围内。',
        'At most 1,000 integers per case, each between −10,000 and 10,000 unless specified otherwise. The result fits in a signed 32-bit integer.',
      ],
      outputFormat: ['输出一个整数，单独占一行。', 'Print one integer on its own line.'],
    })
  }
}
if (walkthroughs.size) throw Error('Unlinked walkthroughs ' + [...walkthroughs.keys()])
export const algorithms = {
  id: 'dsa',
  name: 'DSA',
  ext: 'py',
  group: 'algorithms',
  summary: [
    '从数组到图，逐步推演算法，再用喜欢的语言解题。',
    'Trace each step, then solve the problem in your language of choice.',
  ],
  chapters,
  problems,
  references,
}
