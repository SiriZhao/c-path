// Compare instrumented and plain programs using the shipped Python interpreter.
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
import { algorithms } from '../curriculum/algorithms.mjs'
import { experiments, buildTrace, parseTrace } from '../src/data/experiments.ts'
import { prepare } from '../src/lib/runtime/wasi.ts'

const other = [
  '4',
  '-2 5',
  '3',
  '[1, 3, 5, 5, 7]',
  '4',
  '[1, 3, 2, 1, 0]',
  '[8, 4, 6, 6, 7]',
  '1',
  '[0, 0, 1, 2, 3, 0, 1]',
  '[2, 6, 15]',
  '8',
  '2',
  '3',
  '21',
  '12',
  '3',
  '3',
  '6',
  '16',
  '9',
]
const edges = [
  [['-9', '0 0'], '-9'],
  [['1 1', '4'], ''],
  [['-1 -1 1', '3'], '3'],
  [['7'], '[7]'],
  [['4'], ''],
  [['2 2'], '[0, 0]'],
  [['-1', '1'], '[-1]'],
  [['0'], '0'],
  [['a'], '[0]'],
  [['0'], '[0]'],
  [['-8', '1'], '-8'],
  [['1 1 1 1 1 1', '6'], '1'],
  [['1 3 1 2'], '1'],
  [['1'], '1'],
  [['2 4', '1'], '0'],
  [['1 3', '3'], '-1'],
  [['2 1 0'], '1'],
  [['1 1 1 1'], '3'],
  [['-4', '0'], '1'],
  [['5 0', '0'], '0'],
]
const load = async (file) => new Uint8Array(await readFile('public/engines/0.10.3-v2/' + file)).buffer
async function run(source, id) {
  const fn = await prepare('python', source, load, () => {})
  const result = fn('')
  assert.equal(result.exitCode, 0, id + ' ' + result.stderr)
  assert.equal(result.stderr, '', id)
  return result.stdout.trimEnd()
}
let total = 0,
  steps = 0
for (const { number, id, example, expected } of algorithms.chapters) {
  const fields = experiments[number].fields
  const cases = [
    [fields.map((f) => f.initial), expected],
    [fields.map((f) => f.other), other[number - 1]],
    edges[number - 1],
  ]
  for (const [i, [values, answer]] of cases.entries()) {
    const { source, program } = buildTrace(number, example, values)
    if (!i) assert.equal(source, example, id)
    const plain = await run(source, id)
    assert.equal(plain, String(answer).trimEnd(), id + ' data ' + values)
    const { frames, output } = parseTrace(await run(program, id))
    assert.equal(output, plain, id + ' observations must not change the program output')
    assert(
      frames.every(
        (frame) =>
          frame.cells.length && frame.caption.every(Boolean) && !/[\u3400-\u9fff]/.test(frame.caption[1]),
      ),
      id,
    )
    steps += frames.length
    total++
  }
}
console.log(
  algorithms.chapters.length,
  'lessons,',
  total,
  'pairs of Python executions,',
  steps,
  'bilingual frames PASS',
)
