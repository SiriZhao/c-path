// Compile published programs with native toolchains. Network is not used.
import { execFileSync } from 'node:child_process'
import { strict as assert } from 'node:assert'
import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { algorithms } from '../curriculum/algorithms.mjs'
import { core } from '../curriculum/core.mjs'
import { algorithmSolutions } from '../curriculum/solutions.mjs'

const flags = process.argv.slice(2)
const languages = flags.filter((x) => !x.startsWith('--'))
const extra = flags.includes('--extra')
  ? JSON.parse(readFileSync('.qa-artifact/algorithm-cases.json', 'utf8'))
  : {}
const partial = flags.includes('--partial')
const ext = process.platform === 'win32' ? '.exe' : ''
const cwd = mkdtempSync(join(tmpdir(), 'codetrail-'))
const exe = (cmd, args, input = '') =>
  execFileSync(cmd, args, {
    cwd,
    input,
    encoding: 'utf8',
    timeout: 120000,
    windowsHide: true,
    env: { ...process.env, GOPROXY: 'off', GOTOOLCHAIN: 'local' },
  })
try {
  for (const lang of languages) {
    assert(['java', 'go', 'rust'].includes(lang), 'Unsupported compiler ' + lang)
    const course = (await import('../curriculum/languages/' + lang + '.mjs')).default
    const references = algorithmSolutions(course, partial)
    const tests = []
    const add = (id, source, cases) => {
      const name = 'p' + tests.length
      const folder = join(cwd, lang, name)
      mkdirSync(folder, { recursive: true })
      const file = join(folder, (lang === 'java' ? 'Main' : 'main') + '.' + course.ext)
      writeFileSync(file, lang === 'java' ? 'package ' + name + ';\n' + source : source)
      tests.push({ id, name, file, cases })
    }
    if (flags.includes('--projects')) {
      for (const q of course.builds) add(q.id, course.references[q.id], q.testCases)
    } else if (!flags.includes('--dsa')) {
      for (const c of course.chapters) add(c.id, c.example, [{ input: '', expectedOutput: c.expected }])
      for (const q of [...core, ...course.repairs, ...(course.builds ?? [])])
        add(q.id, course.references[q.id], q.testCases)
    }
    if (!flags.includes('--projects'))
      for (const q of algorithms.problems) {
        if (references[q.id]) add(q.id, references[q.id], q.testCases.concat(extra[q.id] ?? []))
      }
    assert(tests.length > 0)
    if (lang === 'java') {
      writeFileSync(
        join(cwd, 'sources.txt'),
        tests.map(({ name }) => 'java/' + name + '/Main.java').join('\n'),
      )
      exe('javac', ['--release', '17', '-encoding', 'UTF-8', '@sources.txt'])
    }
    if (lang === 'go') {
      writeFileSync(join(cwd, 'go.mod'), 'module codetrail.test\n\ngo 1.23\n')
      mkdirSync(join(cwd, 'bin'))
      exe('go', ['build', '-o', 'bin/', './go/...'])
    }
    let count = 0
    for (const { id, name, file, cases } of tests) {
      const input = cases.map((c) => c.input).join('')
      const binary = lang === 'rust' ? join(cwd, 'rust', name, 'app' + ext) : join(cwd, 'bin', name + ext)
      if (lang === 'rust') exe('rustc', ['--edition=2021', '-Awarnings', '-o', binary, file])
      const output =
        lang === 'java' ? exe('java', ['-cp', 'java', name + '.Main'], input) : exe(binary, [], input)
      const lines = output.replace(/\r\n/g, '\n').replace(/\n$/, '').split('\n')
      assert.equal(lines.length, cases.length, lang + ' ' + id + ' line count')
      for (const [i, c] of cases.entries()) {
        assert.equal(lines[i], c.expectedOutput.replace(/\n$/, ''), lang + ' ' + id + ' ' + c.input)
        count++
      }
    }
    console.log(lang, 'PASS', tests.length, 'programs,', count, 'cases')
  }
} finally {
  rmSync(cwd, { recursive: true, force: true })
}
