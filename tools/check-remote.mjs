// Opt-in integration test for the public runners. One request per track, using
// only CodeTrail's own fixture programs. Never read editor drafts or user files.
import { core } from '../curriculum/core.mjs'
import { provider, runRemote } from '../src/lib/runtime/remote.ts'
import assert from 'node:assert/strict'
import { writeFileSync, mkdirSync } from 'node:fs'

function batch(id, { template, bodies, snippets, demo }, problems) {
  let n = 0
  const ends = problems.map((q) => (n += q.testCases.length))
  const join = (fn, sep = '\n') => bodies.map((b, i) => fn(b, ends[i], i)).join(sep)
  const samples = (fn, sep = '\n') => snippets.map(fn).join(sep)
  const wrap = (body) => template.replace('§', () => body)
  const blocks = samples((s) => '{\n' + s + '\n}')
  const conditions = join((body, end) => 'if (testIndex <= ' + end + ') {\n' + body + '\n}')
  const cstyle = 'if (testIndex++ == 0) {\nexamples();\n}\n' + conditions + '\nreturn 0;'
  switch (id) {
    case 'java':
    case 'csharp':
      return wrap(cstyle).replace(
        'static int solve',
        'static void examples(){\n' + blocks + '\n}\n    static int testIndex = 0;\n    static int solve',
      )
    case 'go':
      return wrap(
        'testIndex++\nif testIndex == 1 { examples() }\n' +
          join((b, e) => 'if testIndex <= ' + e + ' {\n' + b + '\n}') +
          '\nreturn 0',
      ).replace('func solve', 'var testIndex int\nfunc examples(){\n' + blocks + '\n}\nfunc solve')
    case 'rust':
      return wrap(
        'let index = INDEX.fetch_add(1, std::sync::atomic::Ordering::Relaxed);\nif index == 0 {\n' +
          blocks +
          '\n}\n' +
          join((b, e) => 'if index < ' + e + ' { return {\n' + b + '\n}; }') +
          '\n0',
      ).replace(
        'fn solve',
        'static INDEX: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);\nfn solve',
      )
    case 'kotlin':
      return wrap('testIndex++\nif (testIndex == 1) { examples() }\n' + conditions + '\nreturn 0').replace(
        'fun solve',
        'var testIndex = 0\nfun examples(){\n' + samples((s) => 'run {\n' + s + '\n}') + '\n}\nfun solve',
      )
    case 'swift':
      return wrap('testIndex += 1\nif testIndex == 1 { examples() }\n' + conditions + '\nreturn 0').replace(
        'func solve',
        'var testIndex = 0\nfunc examples(){\n' + samples((s) => 'do {\n' + s + '\n}') + '\n}\nfunc solve',
      )
    case 'cobol': {
      const declarations = demo.split('working-storage section.')[1].split('procedure division.')[0]
      const dispatch =
        'add 1 to test-index\nevaluate true\n' +
        join((b, e, i) => 'when test-index <= ' + e + ' perform task-' + i) +
        '\nend-evaluate'
      const tasks = join((b, e, i) => 'task-' + i + '.\n    ' + b + '.')
      return (
        wrap(dispatch).replace(
          'procedure division.',
          () =>
            declarations + '01 test-index binary-long value 0.\nprocedure division.\n' + samples((s) => s),
        ) +
        '\n' +
        tasks +
        '\n'
      )
    }
    case 'zig': {
      const funcs = join((b, e, i) => 'fn task' + i + '(a: []const i32) i32 {\n' + b + '\n}')
      const dispatch =
        'testIndex += 1;\n' +
        join((b, e, i) => 'if (testIndex <= ' + e + ') return task' + i + '(a);') +
        '\nreturn 0;'
      return wrap(dispatch)
        .replace('fn solve', () => funcs + '\nvar testIndex: usize = 0;\nfn solve')
        .replace('    var buffer:', () => blocks + '\n    var buffer:')
    }
    case 'nim': {
      const indent = (s) => '  ' + s.replaceAll('\n', '\n  ')
      const funcs =
        samples((s) => 'block:\n' + indent(s)) +
        '\n' +
        join((b, e, i) => 'proc task' + i + '(a: seq[int]): int =\n' + indent(b))
      return wrap(
        (
          'inc testIndex\n' +
          join((b, e, i) => 'if testIndex <= ' + e + ': return task' + i + '(a)') +
          '\nreturn 0'
        ).replaceAll('\n', '\n  '),
      ).replace('proc solve', () => funcs + '\nvar testIndex = 0\nproc solve')
    }
    case 'erlang': {
      const funcs =
        samples((s, i) => 'demo' + i + '() -> ' + s + '.') +
        '\n' +
        join((b, e, i) => 'task' + i + '(A) -> ' + b + '.')
      const dispatch =
        'I = case get(testIndex) of undefined -> 1; N -> N+1 end,\nput(testIndex,I),\n' +
        (snippets.length
          ? 'if I =:= 1 -> ' + samples((s, i) => 'demo' + i + '()', ', ') + '; true -> ok end,\n'
          : '') +
        'if\n' +
        join((b, e, i) => 'I =< ' + e + ' -> task' + i + '(A);') +
        '\ntrue -> 0 end'
      return wrap(dispatch).replace('solve(A) ->', () => funcs + '\nsolve(A) ->')
    }
    case 'lisp':
      return (
        '(defparameter *index* 0)\n' +
        samples((s) => s) +
        '\n' +
        wrap('(incf *index*)\n  (cond\n' + join((b, e) => '    ((<= *index* ' + e + ') ' + b + ')') + ')')
      )
    case 'pascal': {
      const funcs =
        samples((s, i) => 'procedure Demo' + i + ';\n' + s + ';') +
        '\n' +
        join((b, e, i) => 'function Task' + i + '(a: TData): LongInt;\n' + b)
      const dispatch =
        'begin\nInc(testIndex);\nif testIndex = 1 then begin\n' +
        samples((s, i) => 'Demo' + i + ';') +
        '\nend;\n' +
        join((b, e, i) => 'if testIndex <= ' + e + ' then Exit(Task' + i + '(a));') +
        '\nResult := 0\nend;'
      return wrap(dispatch).replace(
        'function Solve',
        () => 'var testIndex: LongInt = 0;\n' + funcs + '\nfunction Solve',
      )
    }
    case 'vb': {
      const header =
        samples((s, i) => 'Sub Demo' + i + '()\n' + s + '\nEnd Sub') +
        '\n' +
        join((b, e, i) => 'Function Task' + i + '(ByVal a As Integer()) As Integer\n' + b + '\nEnd Function')
      const dispatch =
        'Static testIndex As Integer = 0\ntestIndex += 1\nIf testIndex = 1 Then\n' +
        samples((s, i) => 'Demo' + i + '()') +
        '\nEnd If\n' +
        join((b, e, i) => 'If testIndex <= ' + e + ' Then Return Task' + i + '(a)') +
        '\nReturn 0'
      return wrap(dispatch).replace('    Function Solve', () => header + '\n    Function Solve')
    }
    case 'd':
      return wrap(cstyle).replace(
        'int solve',
        'int testIndex;\nvoid examples(){\n' + blocks + '\n}\nint solve',
      )
    case 'dart':
      return wrap(cstyle).replace(
        'int solve',
        'int testIndex = 0;\nvoid examples(){\n' + blocks + '\n}\nint solve',
      )
    case 'groovy':
      return wrap('testIndex++\nif (testIndex == 1) examples()\n' + conditions + '\nreturn 0').replace(
        'int solve',
        '@groovy.transform.Field int testIndex=0\ndef examples(){\n' +
          samples((s) => '({ ->\n' + s + '\n}).call()') +
          '\n}\nint solve',
      )
    case 'scala':
      return wrap(
        'testIndex += 1\nif (testIndex == 1) examples()\n' +
          join((b, e) => 'if (testIndex <= ' + e + ') {\n' + b + '\n} else ') +
          '0',
      ).replace(
        'def solve',
        'var testIndex = 0\ndef examples(): Unit = {\n' +
          samples((s) => '{\n' + s + '\n};') +
          '\n}\ndef solve',
      )
    case 'lua':
      return (
        'local testIndex = 0\n' +
        samples((s) => 'do\n' + s + '\nend') +
        '\n' +
        wrap('testIndex = testIndex + 1\n' + join((b, e) => 'if testIndex <= ' + e + ' then\n' + b + '\nend'))
      )
    case 'r':
      return (
        'testIndex <- 0L\n' +
        samples((s) => 'local({\n' + s + '\n})') +
        '\n' +
        wrap(
          'testIndex <<- testIndex + 1L\n' +
            join((b, e) => 'if (testIndex <= ' + e + ') return({\n' + b + '\n})'),
        )
      )
    case 'bash':
      return (
        'testIndex=0\n' +
        samples((s) => '(\n' + s + '\n)') +
        '\n' +
        wrap(
          '(( ++testIndex ))\n' +
            join((b, e) => 'if (( testIndex <= ' + e + ' )); then\n' + b + '\nreturn\nfi'),
        )
      )
    case 'perl':
      return (
        'my $testIndex = 0;\n' +
        blocks +
        '\n' +
        wrap('$testIndex++;\n' + join((b, e) => 'if ($testIndex <= ' + e + ') {\n' + b + '\n}'))
      )
    case 'julia':
      return (
        'const testIndex = Ref(0)\n' +
        samples((s) => 'let\n' + s + '\nend') +
        '\n' +
        wrap(
          'testIndex[] += 1\n' +
            join((b, e) => 'if testIndex[] <= ' + e + '\nreturn begin\n' + b + '\nend\nend'),
        )
      )
    case 'objc':
      return wrap(
        'static int testIndex;\nif (testIndex++ == 0) run_examples();\n' + conditions + '\nreturn 0;',
      ).replace('int solve(', 'static void run_examples(void) {\n' + blocks + '\n}\nint solve(')
    case 'clojure':
      return (
        '(def test-index (atom 0))\n' +
        samples((s) => s) +
        '\n' +
        wrap('(let [i (swap! test-index inc)] (cond\n' + join((b, e) => '(<= i ' + e + ') ' + b) + '))')
      )
    case 'elixir':
      return (
        samples((s) => '(fn ->\n' + s + '\nend).()') +
        '\n' +
        wrap(
          'i = Process.get(:index, 0) + 1\nProcess.put(:index, i)\ncond do\n' +
            join((b, e) => 'i <= ' + e + ' ->\n' + b) +
            '\nend',
        )
      )
    case 'octave':
      return (
        samples((s) => s) +
        '\n' +
        wrap(
          'persistent test_index = 0;\ntest_index += 1;\n' +
            join((b, e) => 'if test_index <= ' + e + '\n' + b + '\nreturn;\nend'),
        )
      )
    case 'fortran':
      return wrap(
        'integer, save :: test_index = 0\ntest_index = test_index+1\n' +
          join((b, e) => 'if (test_index <= ' + e + ') then\nblock\n' + b + '\nend block\nreturn\nend if'),
      ).replace('! input', () => samples((s) => 'block\n' + s + '\nend block'))
    case 'fsharp':
      return (
        'let mutable testIndex = 0\n' +
        samples(
          (s, i) =>
            'let example' + i + ' () =\n    ' + s.replaceAll('\n', '\n    ') + '\nexample' + i + ' ()',
        ) +
        '\n' +
        wrap(
          (
            'testIndex <- testIndex + 1\n' +
            join(
              (b, e, i) =>
                (i ? 'elif' : 'if') + ' testIndex <= ' + e + ' then\n    ' + b.replaceAll('\n', '\n    '),
            ) +
            '\nelse 0'
          ).replaceAll('\n', '\n    '),
        )
      )
    case 'ocaml':
      return (
        'let test_index = ref 0;;\n' +
        samples((s) => 'let () = (\n' + s + '\n);;') +
        '\n' +
        wrap(
          'incr test_index;\n' +
            join((b, e) => 'if !test_index <= ' + e + ' then (\n' + b + '\n) else ') +
            '0',
        )
      )
    case 'haskell':
      return (
        template.split('solve ::')[0] +
        'solve :: Int -> [Int] -> Int\nsolve i a\n' +
        join((b, e) => '  | i <= ' + e + ' = ' + b) +
        '\n  | otherwise = 0\nmain :: IO ()\nmain = do\n' +
        samples((s) => '  (' + s.replaceAll('\n', '\n  ') + ')') +
        '\n  interact (unlines . zipWith (\\i line -> show (solve i (map read (words line)))) [1..] . lines)\n'
      )
    default:
      throw Error('No test bundler for ' + id)
  }
}
const files = process.argv.slice(2)
const offline = files.includes('--export')
const repairsOnly = files.includes('--repairs')
const coreOnly = files.includes('--core')
let failures = 0
for (const id of files.filter((x) => !x.startsWith('--'))) {
  try {
    assert(provider(id))
    const course = (await import('../curriculum/languages/' + id + '.mjs')).default
    const chapterSet = repairsOnly ? [] : course.chapters
    const negative = coreOnly
      ? []
      : course.repairs.map((q) => ({ id: 'bug-' + q.id, testCases: [q.testCases[0]] }))
    const problems = [...(repairsOnly ? [] : core), ...(coreOnly ? [] : course.repairs), ...negative]
    const fixtures = {
      ...course.fixtures,
      snippets: repairsOnly ? [] : course.fixtures.snippets,
      bodies: [
        ...course.fixtures.bodies.slice(repairsOnly ? core.length : 0, coreOnly ? core.length : undefined),
        ...(coreOnly ? [] : course.fixtures.broken),
      ],
    }
    const source = fixtures.finalize(batch(id, fixtures, problems))
    const tests = problems.flatMap((q) => q.testCases.map((c) => ({ ...c, key: q.id })))
    const input = tests.map((c) => c.input).join('')
    const answers = [
      ...chapterSet.map((c) => [c.id, c.expected]),
      ...tests.map((t) => [t.key + ' ' + t.input.trim(), t.expectedOutput.trim(), t.key.startsWith('bug-')]),
    ]
    if (offline) {
      const base = '.qa-artifact/fixtures/' + id + '/'
      mkdirSync(base, { recursive: true })
      const standalone = [
        ...chapterSet.map((ch) => ({ id: ch.id, program: ch.example, inputs: [''], outputs: [ch.expected] })),
        ...[...problems, ...(!coreOnly && !repairsOnly ? (course.builds ?? []) : [])].map((q) => {
          const negative = q.id.startsWith('bug-')
          const program = negative ? course.starters[q.id.slice(4)] : course.references[q.id]
          return {
            id: q.id,
            program,
            negative,
            inputs: q.testCases.map((t) => t.input),
            outputs: q.testCases.map((t) => t.expectedOutput.replace(/\n$/, '')),
          }
        }),
      ]
      writeFileSync(base + 'standalone.json', JSON.stringify(standalone, null, 2) + '\n')
      writeFileSync(base + 'Main.' + course.ext, source)
      writeFileSync(base + 'input.txt', input)
      writeFileSync(
        base + 'expected.txt',
        answers
          .filter(([, , negative]) => !negative)
          .map(([, s]) => s)
          .join('\n') + '\n',
      )
      writeFileSync(
        base + 'negative.txt',
        answers
          .filter(([, , negative]) => negative)
          .map(([, s]) => s)
          .join('\n') + '\n',
      )
      continue
    }
    const service = files.includes('--wandbox') ? 'wandbox.org' : provider(id)
    const result = await runRemote(id, source, input, new AbortController().signal, service)
    if (result.status !== 'OK')
      throw Error(
        [
          result.status,
          result.detail,
          result.compileDiagnostics,
          result.stderr,
          result.stdout.slice(-120),
        ].join('\n'),
      )
    const actual = result.stdout.trimEnd().replaceAll('\r', '').split('\n')
    const diffs = answers
      .map(([key, want, negative], i) =>
        (
          negative
            ? /^-?\d+$/.test(actual[i]?.trim()) && actual[i]?.trim() !== want
            : actual[i]?.trim() === want
        )
          ? null
          : [key, want, actual[i]],
      )
      .filter(Boolean)
    if (diffs.length || actual.length !== answers.length)
      throw Error(
        JSON.stringify({
          count: actual.length,
          expected: answers.length,
          diffs: diffs.slice(0, 12),
          stderr: result.stderr,
        }),
      )
    console.log(
      id,
      service,
      'PASS',
      chapterSet.length,
      'examples +',
      tests.length - negative.length,
      'cases +',
      negative.length,
      'reproduced bugs',
    )
  } catch (e) {
    failures++
    console.error(id, String(e), e.cause?.message ?? '')
  }
}
if (failures) process.exitCode = 1
