import { readdirSync, writeFileSync } from 'node:fs'
import { editions, cStarter, algorithmSolutions } from '../curriculum/solutions.mjs'
import { searchAliases } from '../curriculum/search.mjs'
import { readWebPath } from '../curriculum/web.mjs'
import { core } from '../curriculum/core.mjs'
import { algorithms } from '../curriculum/algorithms.mjs'
import { englishC } from '../curriculum/english.mjs'
import * as icons from 'simple-icons'
import assert from 'node:assert/strict'

const files = readdirSync('curriculum/languages')
  .filter((name) => name.endsWith('.mjs'))
  .sort()
export const courses = await Promise.all(
  files.map(async (name) => (await import('../curriculum/languages/' + name)).default),
)
export const problems = [
  ...core,
  ...algorithms.problems,
  ...courses.flatMap((c) => [...(c.problems ?? []), ...(c.repairs ?? []), ...(c.builds ?? [])]),
]
export const webPaths = ['html', 'css'].map(readWebPath)
export const routes = [...courses, ...webPaths, algorithms]
function verify() {
  const ids = new Set()
  for (const key of Object.keys(searchAliases))
    assert(
      algorithms.problems.some((q) => q.id === key),
      'Unknown algorithm alias ' + key,
    )
  function unique(id) {
    assert(/^[a-z][a-z0-9-]*$/.test(id) && !ids.has(id), 'Invalid/duplicate id ' + id)
    ids.add(id)
  }
  for (const c of routes) {
    unique(c.id)
    const names = new Set()
    for (const [i, ch] of c.chapters.entries()) {
      unique(ch.id)
      if (ch.drill) unique(ch.drill.id)
      assert(ch.number === i + 1 && ch.example.length > 5 && (ch.expected || (c.projects && ch.drill)), ch.id)
      for (const pair of [ch.title, ch.intro, ch.learn]) {
        assert(pair.length === 2 && pair.every(Boolean) && !/[\u3400-\u9fff]/.test(pair[1]), ch.id)
      }
      assert(!names.has(ch.title[0]), ch.id)
      names.add(ch.title[0])
      if (ch.drill) {
        assert.equal(ch.drill.starter.split('___').length, 2, ch.id)
        assert.equal(new Set(ch.drill.options).size, 3, ch.id)
        assert(ch.drill.options.includes(ch.drill.answer), ch.id)
        assert.equal(
          ch.drill.starter.replace('___', () => ch.drill.answer),
          ch.example,
          ch.id,
        )
      }
    }
    if (c.projects) {
      for (const q of c.projects) unique(q.id)
      for (const ch of c.chapters)
        assert.equal(c.projects.filter((q) => q.number === ch.number).length, 2, ch.id)
    }
    for (const q of [...(c.problems ?? core), ...(c.repairs ?? []), ...(c.builds ?? [])]) {
      assert(
        c.chapters[q.number - 1] && c.references[q.id]?.trim() && c.references[q.id] !== c.starter,
        c.id + ' ' + q.id,
      )
    }
  }
  for (const q of problems) {
    unique(q.id)
    if (!q.id.startsWith('sql-'))
      for (const { input, expectedOutput } of q.testCases) {
        for (const line of [input, expectedOutput]) {
          assert(/^[^\r\n]+\n$/.test(line), q.id + ' requires a single nonempty line per case')
        }
      }
    assert(
      q.testCases.length >= 5 && new Set(q.testCases.map((c) => c.input)).size === q.testCases.length,
      q.id,
    )
    for (const pair of [
      q.title,
      q.statement,
      q.inputFormat,
      q.outputFormat,
      q.constraints,
      q.explanation,
      q.hints,
    ]) {
      assert(pair.length === 2 && pair.every(Boolean) && !/[\u3400-\u9fff]/.test(String(pair[1])), q.id)
    }
    assert(
      q.hints.every((h) => new Set(h).size === 3 && h.every(Boolean)),
      q.id + ' hints',
    )
  }
}
export function buildLibrary(records) {
  verify()
  const put = (name, value) =>
    writeFileSync('src/data/generated/' + name + '.json', JSON.stringify(value) + '\n')
  const tracks = routes.map((c) => ({
    id: c.id,
    name: c.name,
    group: c.group,
    summary: c.summary,
    ext: c.ext,
    chapters: c.chapters.map(({ id, title, number, drill }) => ({
      id,
      title,
      number,
      drill: drill && { id: drill.id, difficulty: drill.difficulty },
    })),
  }))
  const english = englishC(records)
  put('library', {
    tracks,
    solutionLanguages: ['python', ...editions],
    problems: [...problems, ...webPaths.flatMap((c) => c.projects)].map(
      ({ id, number, title, difficulty }) => ({ id, number, title, difficulty, aliases: searchAliases[id] }),
    ),
    c: Object.fromEntries(
      Object.entries(english).map(([id, e]) => [id, { title: e.title, topics: e.topics }]),
    ),
  })
  put('english', english)
  const mapping = {
    html: 'html5',
    cpp: 'cplusplus',
    java: 'openjdk',
    objc: 'apple',
    csharp: 'dotnet',
    bash: 'gnubash',
    sql: 'sqlite',
    groovy: 'apachegroovy',
  }
  const logos = {}
  for (const id of ['c', ...courses.concat(webPaths).map((c) => c.id)]) {
    const key = mapping[id] ?? id
    const icon = icons['si' + key[0].toUpperCase() + key.slice(1)]
    if (icon)
      logos[id] = {
        path: icon.path,
        color:
          {
            javascript: '#aa7600',
            c: '#4269ac',
            java: '#cd5228',
            go: '#007e9f',
            php: '#575aa3',
            rust: '#3c3431',
          }[id] ?? '#' + icon.hex,
      }
  }
  put('logos', logos)
  for (const c of routes) {
    const { chapters, starter, starters, references } = c
    put('pack-' + c.id, { chapters, starter, starters, references })
    if (c.projects) put('labs-' + c.id, c.projects)
    if (c.builds?.length) put('tasks-project-' + c.id, c.builds)
    if (c.repairs?.length) put('tasks-repair-' + c.id, c.repairs)
  }
  const cPack = { id: 'c', chapters: [], references: {}, starter: cStarter }
  put('pack-c', cPack)
  for (const lang of editions) {
    const course = lang === 'c' ? cPack : courses.find((c) => c.id === lang)
    put('answers-' + lang, algorithmSolutions(course))
  }
  put('tasks-core', core)
  for (const c of routes) if (c.problems?.length) put('tasks-' + c.id, c.problems)
}
