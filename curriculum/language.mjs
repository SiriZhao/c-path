import { workshop } from './workshops.mjs'
import { repairsFor } from './repairs.mjs'
import { core } from './core.mjs'
import { levels } from './parse.mjs'

const lines = (raw) =>
  raw
    .trim()
    .split('\n')
    .filter((row) => row.trim())
    .map((x) => x.replaceAll('↵', '\n'))
export function language({
  id,
  name,
  ext,
  group,
  summary,
  stub,
  template,
  demo = '§',
  lessons,
  answers,
  problems = core,
  transform = (x) => x,
  finalize = (x) => x,
}) {
  const solution = lines(answers)
  const course = lines(lessons)
  if (course.length !== 12 || solution.length !== problems.length)
    throw Error(id + ' has ' + course.length + ' lessons and ' + solution.length + ' solutions')
  const wrap = (frame, body) => {
    const [start, end] = frame.split('§')
    if (end === undefined) throw Error('Missing insertion point for ' + id)
    const indent = start.split('\n').at(-1).match(/^\s*/)[0]
    return finalize(start + body.replaceAll('\n', '\n' + indent) + end + '\n')
  }
  const chapters = course.map((line, i) => {
    const [zh, en, code, expected, alt1, alt2, hint, enHint, note, enNote, ...rest] = line.split('¦')
    const n = i + 1
    const marked = wrap(demo, code)
    const answer = /«(.+?)»/.exec(marked)?.[1]
    if (rest.length || !enNote || !answer || !expected || new Set([answer, alt1, alt2]).size !== 3)
      throw Error(id + ' lesson ' + n + ': ' + line)
    const example = marked.replace(/«|»/g, '')
    return {
      number: n,
      title: [zh, en],
      intro: [hint, enHint],
      learn: [note, enNote],
      example,
      expected,
      id: id + '-' + n,
      drill: {
        id: id + '-read-' + n,
        starter: marked.replace('«' + answer + '»', '___'),
        answer,
        options: [answer, alt1, alt2],
        difficulty: levels[Math.floor(i / 3)],
      },
    }
  })
  const repairs = problems === core ? repairsFor(id) : []
  const projects = problems === core ? workshop(id) : null
  const cases = repairs.map((r) => r.task)
  return {
    id,
    name,
    ext,
    group,
    summary,
    chapters,
    repairs: cases,
    builds: projects?.tasks,
    starters: Object.fromEntries([
      ...repairs.map((r) => [r.task.id, wrap(template, r.broken)]),
      ...(projects?.tasks ?? []).map((q) => [q.id, projects.starter]),
    ]),
    fixtures: {
      template,
      finalize,
      demo,
      bodies: [...solution.map(transform), ...repairs.map((r) => r.fixed)],
      broken: repairs.map((r) => r.broken),
      snippets: chapters.map((c) =>
        c.example.slice(demo.indexOf('§'), c.example.length - (demo.length - demo.indexOf('§'))),
      ),
    },
    ...(problems === core ? {} : { problems }),
    starter: wrap(template, stub),
    references: {
      ...projects?.answers,
      ...Object.fromEntries(
        problems
          .map((q, i) => [q.id, wrap(template, transform(solution[i], i))])
          .concat(repairs.map((r) => [r.task.id, wrap(template, r.fixed)])),
      ),
    },
  }
}
