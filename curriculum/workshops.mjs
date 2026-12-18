import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { levels } from './parse.mjs'

// Each line is a self-contained task. A language owns its function signature,
// driver and examples. Only the I/O contract is shared between languages.
const decode = (s) => s.replaceAll('↵', '\n')
export function workshop(language) {
  const src = new URL('./projects/' + language + '.txt', import.meta.url)
  const [json, ...lines] = readFileSync(src, 'utf8').trimEnd().split(/\r?\n/)
  const {
    header = '',
    method,
    stub,
    driver,
    probe,
    begin = '',
    end = '',
    before = header,
    name = 'solve',
    driverFirst = false,
    between = '',
    after = '',
  } = JSON.parse(json)
  assert.equal(lines.length, 6, language)
  const fn = (body, key = name) => {
    const [head, tail] = method.replaceAll('§', key).split('¶')
    assert(tail !== undefined, language)
    const space = head
      .split('\n')
      .at(-1)
      .match(/^[ \t]*/)[0]
    return head + decode(body).replaceAll('\n', '\n' + space) + tail
  }
  const linesOf = (parts) => parts.filter(Boolean).join('\n') + '\n'
  const assemble = (head, methods, main, tail) =>
    linesOf(driverFirst ? [head, ...main, between, ...methods, tail] : [head, ...methods, ...main, tail])
  const app = (body) => assemble(header, [fn(body)], [driver.replaceAll('§', name)], after)
  const attempts = []
  const funcs = []
  const tasks = lines.map((line, i) => {
    const [key, tz, te, sz, se, iz, ie, oz, oe, hz, he, ez, ee, cases, body, ...tail] = line.split('¦')
    const id = 'project-' + language + '-' + key
    assert(!tail.length && body && body !== stub, id)
    const label = name + (i + 1)
    funcs.push(fn(body, label))
    const testCases = cases.split(' • ').map((pair, j) => {
      const [input, expected, ...rest] = pair.split('⇒')
      assert(
        !rest.length &&
          /^[\x20-\x7e]{1,100}$/.test(input) &&
          input === input.trim() &&
          expected?.trim() &&
          expected === expected.trim(),
        id + ' ' + pair,
      )
      assert(!/["\\\x60$]/.test(input), id + ' probe literal')
      attempts.push(probe.replaceAll('§', label).replaceAll('¶', () => input))
      return { id: 'case-' + (j + 1), input: input + '\n', expectedOutput: expected + '\n' }
    })
    assert.equal(testCases.length, 6, id)
    return {
      id,
      number: i * 2 + 1,
      title: [tz, te],
      statement: [sz, se],
      inputFormat: [iz, ie],
      outputFormat: [oz, oe],
      constraints: [
        '每组输入一行，含 1 至 100 个可打印的 ASCII 字符，行首行尾无空格。',
        'Each case uses a single line of 1 to 100 printable ASCII characters with no leading or trailing spaces.',
      ],
      hints: [hz.split(' • '), he.split(' • ')],
      explanation: [ez, ee],
      testCases,
      difficulty: levels[[0, 1, 1, 2, 2, 3][i]],
    }
  })
  return {
    tasks,
    source: assemble(before, funcs, [begin, ...attempts], end || after),
    starter: app(stub),
    answers: Object.fromEntries(tasks.map(({ id }, i) => [id, app(lines[i].split('¦').at(-1))])),
  }
}
