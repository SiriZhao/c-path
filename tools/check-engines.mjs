// Execute the exact WASI files served by Pages, outside the browser's UI loop.
import { readFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
import { algorithms } from '../curriculum/algorithms.mjs'
import { algorithmSolutions, editions } from '../curriculum/solutions.mjs'
import { core } from '../curriculum/core.mjs'
import { prepare, programs } from '../src/lib/runtime/wasi.ts'
const load = async (file) => new Uint8Array(await readFile('public/engines/0.10.3-v2/' + file)).buffer
let count = 0
const languages = process.argv.slice(2).filter((arg) => !arg.startsWith('--'))
const partial = process.argv.includes('--partial')
const extra = process.argv.includes('--extra')
  ? JSON.parse(await readFile('.qa-artifact/algorithm-cases.json', 'utf8'))
  : {}
export async function check(language, source, tests, id) {
  try {
    const execute = await prepare(language, source, load, () => {})
    for (const { input, expectedOutput, cases = 1 } of tests) {
      const r = execute(input)
      assert.equal(r.exitCode, 0, r.stderr + r.stdout)
      if (language === 'javascript' || language === 'typescript') assert.equal(r.stderr, '')
      const norm = (s) => s.replaceAll('\r', '').replace(/\n$/, '')
      assert.equal(
        norm(r.stdout),
        norm(expectedOutput),
        id +
          ' input ' +
          input +
          ' returned ' +
          JSON.stringify(r) +
          ' expected ' +
          JSON.stringify(expectedOutput),
      )
      count += cases
    }
  } catch (e) {
    console.error(id, source)
    throw e
  }
}
for (const track of languages.length
  ? languages
  : [...Object.keys(programs), 'dsa', ...editions.filter((id) => programs[id]).map((id) => 'dsa-' + id)]) {
  const language = track === 'dsa' ? 'python' : track.replace(/^dsa-/, '')
  const start = count
  const course =
    track === 'dsa' ? algorithms : (await import('../curriculum/languages/' + language + '.mjs')).default
  if (track.startsWith('dsa-')) {
    const answers = algorithmSolutions(course, partial)
    for (const q of algorithms.problems) {
      if (!answers[q.id]) continue
      const tests = [...q.testCases],
        cases = extra[q.id] ?? []
      if (language === 'ruby' || language === 'php') {
        // Keep all published tests isolated. Amortize VM startup for extra
        // checks, also exercising the starter's line-by-line input loop.
        for (let i = 0; i < cases.length; i += 40) {
          const part = cases.slice(i, i + 40)
          tests.push({
            input: part.map((t) => t.input).join(''),
            expectedOutput: part.map((t) => t.expectedOutput).join(''),
            cases: part.length,
          })
        }
      } else tests.push(...cases)
      await check(language, answers[q.id], tests, language + ' ' + q.id)
    }
    console.log(track, 'PASS', count - start, 'runs')
    continue
  }
  for (const ch of course.chapters) {
    await check(language, ch.example, [{ input: ch.input ?? '', expectedOutput: ch.expected }], ch.id)
    for (const option of ch.drill?.options.slice(1) ?? []) {
      const src = ch.drill.starter.replace('___', () => option)
      let output
      try {
        output = (await prepare(language, src, load, () => {}))(ch.input ?? '')
      } catch {
        continue
      }
      if (output.exitCode === 0 && !output.stderr)
        assert.notEqual(output.stdout.trimEnd(), ch.expected, ch.id + ' ambiguous ' + option)
    }
  }
  console.log(track, count - start, 'demos')
  for (const q of [...(course.problems ?? core), ...(course.repairs ?? []), ...(course.builds ?? [])]) {
    if (q.id.startsWith('repair-')) {
      const r = (await prepare(language, course.starters[q.id], load, () => {}))(q.testCases[0].input)
      assert.equal(r.exitCode, 0, q.id + ' broken starter must run ' + r.stderr)
      assert.equal(r.stderr, '', q.id)
      assert.notEqual(
        r.stdout.trimEnd(),
        q.testCases[0].expectedOutput.trimEnd(),
        q.id + ' missing counterexample',
      )
    }
    await check(language, course.references[q.id], q.testCases, language + ' ' + q.id)
  }
  console.log(track, 'PASS', count - start, 'runs')
}
