import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { levels } from './parse.mjs'

const text = (s) => s.replaceAll('↵', '\n')
export function readWebPath(id) {
  const html = id === 'html'
  const name = id.toUpperCase()
  const projects = []
  const source = readFileSync('curriculum/web/' + id + '.txt', 'utf8')
    .trim()
    .replaceAll('\r', '')
  const chapters = source.split(/\n\n+/).map((block, i) => {
    const [lesson, ...tasks] = block.split('\n')
    const number = i + 1
    const key = id + '-' + number
    const [zh, en, intro, eng, learn, why, body, marked, other1, other2, ...extra] = lesson.split('¦')
    const answer = marked.match(/«(.+?)»/)?.[1]
    assert(
      !extra.length && other2 && tasks.length === 2 && answer && new Set([answer, other1, other2]).size === 3,
      key,
    )
    const example = text(marked.replace(/[«»]/g, ''))
    const difficulty = levels[Math.floor(i / 3)]
    assert.equal(html, !body, key)
    for (const [j, line] of tasks.entries()) {
      const [
        slug,
        cn,
        title,
        statement,
        prompt,
        hint,
        tip,
        explanation,
        approach,
        page,
        starter,
        solution,
        rules,
        ...tail
      ] = line.split('¦')
      const task = id + '-lab-' + slug
      assert(!tail.length && starter && solution && starter !== solution && rules && !!page !== html, task)
      for (const field of [cn, title, statement, prompt, hint, tip, explanation, approach])
        assert(field?.trim(), task)
      assert(!/[\u3400-\u9fff]/.test([title, prompt, tip, approach].join('')), task)
      const checks = rules.split(' • ').map((s) => {
        const [selector, test, expected, ...rest] = s.split('@')
        assert(selector && test && expected && !rest.length, task + ' ' + s)
        return { selector, test, expected }
      })
      assert(checks.length >= 3, task)
      projects.push({
        id: task,
        number,
        title: [cn, title],
        statement: [statement, prompt],
        hint: [hint, tip],
        explanation: [explanation, approach],
        markup: text(page),
        starter: text(starter),
        solution: text(solution),
        checks,
        difficulty: levels[Math.min(3, Math.floor(i / 3) + (j && i % 3 === 2 ? 1 : 0))],
      })
    }
    const drill = {
      id: id + '-read-' + number,
      starter: text(marked.replace('«' + answer + '»', '___')),
      answer,
      options: [answer, other1, other2],
      difficulty,
    }
    return {
      id: key,
      number,
      title: [zh, en],
      intro: [intro, eng],
      learn: [learn, why],
      example,
      markup: text(body),
      drill,
    }
  })
  assert.equal(chapters.length, 12, id)
  return {
    id,
    name,
    group: 'web',
    ext: id,
    chapters,
    projects,
    problems: [],
    references: {},
    summary: html
      ? [
          '在实时预览中构建语义清晰的页面、表单与表格。',
          'Build semantic pages, forms and tables with a live preview.',
        ]
      : [
          '在浏览器里调试选择器、盒模型、弹性布局和网格。',
          'Experiment with selectors, the box model, flexbox and grid in your browser.',
        ],
  }
}
