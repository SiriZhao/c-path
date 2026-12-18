// Author-only verification. Supply language IDs explicitly for network runs.
// The bundled program invokes only the six project functions and example cases.
import { strict as assert } from 'node:assert'
import { mkdirSync, writeFileSync } from 'node:fs'
import { workshop } from '../curriculum/workshops.mjs'
import { provider, runRemote } from '../src/lib/runtime/remote.ts'

const args = process.argv.slice(2)
const local = args.includes('--export')
const languages = args.filter((id) => !id.startsWith('--'))
assert(languages.length, 'Set at least one language')
for (const id of languages) {
  try {
    const { source, tasks, answers } = workshop(id)
    const tests = tasks.flatMap((q) => q.testCases.map((c) => ({ ...c, id: q.id + ' ' + c.input.trim() })))
    const expected = tests.map((c) => c.expectedOutput).join('')
    if (local) {
      const dir = '.qa-artifact/workshops/' + id + '/'
      mkdirSync(dir, { recursive: true })
      const { ext } = (await import('../curriculum/languages/' + id + '.mjs')).default
      writeFileSync(dir + 'Main.' + ext, source)
      writeFileSync(dir + 'expected.txt', expected)
      writeFileSync(
        dir + 'standalone.json',
        JSON.stringify(
          tasks.map((q) => ({
            id: q.id,
            program: answers[q.id],
            inputs: q.testCases.map((t) => t.input),
            outputs: q.testCases.map((t) => t.expectedOutput.replace(/\n$/, '')),
          })),
          null,
          2,
        ),
      )
      continue
    }
    assert(provider(id))
    const r = await runRemote(id, source, '', new AbortController().signal)
    if (r.status !== 'OK')
      throw Error(
        [r.status, r.detail, r.compileDiagnostics, r.stderr, r.stdout.slice(-120)].filter(Boolean).join('\n'),
      )
    const lines = r.stdout.replaceAll('\r', '').replace(/\n$/, '').split('\n')
    const diffs = tests.flatMap(({ id, expectedOutput }, i) =>
      lines[i] + '\n' === expectedOutput ? [] : [[id, expectedOutput.trimEnd(), lines[i]]],
    )
    if (diffs.length || lines.length !== tests.length)
      throw Error(JSON.stringify({ count: lines.length, diffs, stderr: r.stderr }))
    console.log(id, provider(id), 'PASS', tasks.length, 'projects', tests.length, 'cases')
  } catch (e) {
    process.exitCode = 1
    console.error(id, String(e), e.cause?.message ?? '')
  }
}
