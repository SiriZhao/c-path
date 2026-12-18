import { buildLibrary } from './library.mjs'
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = resolve('src/data')
const read = (name) => JSON.parse(readFileSync(resolve(root, name), 'utf8'))
export const chapters = read('chapters.json')
const priority = (n) => (n === 'originals.json' ? 0 : n === 'originals-phase6.json' ? 1 : 2)
export const files = readdirSync(root)
  .filter((n) => /^originals(-[a-z0-9-]+)?\.json$/.test(n))
  .sort((a, b) => priority(a) - priority(b) || a.localeCompare(b, 'en'))
export const levels = ['入门', '基础', '进阶', '挑战']
const preferred = [
  'orig-hello-world',
  'orig-sum-two-integers',
  'orig-even-or-odd',
  'orig-sum-to-n',
  'orig-function-absolute',
  'orig-array-sum',
  'orig-string-length',
  'orig-pointer-swap',
]
function order(q) {
  const start = preferred.indexOf(q.id)
  return start < 0 ? 100 + levels.indexOf(q.difficulty) : start
}
export const originals = files.flatMap(read)
export const archive = read('questions.json')
export const groups = chapters.map((c) =>
  originals.filter((q) => q.chapter === c.title).sort((a, b) => order(a) - order(b)),
)
export const records = groups.flat()
export function generate() {
  if (records.length !== originals.length)
    throw Error('Unknown chapter: ' + originals.filter((q) => !records.includes(q)).map((q) => q.id))
  if (new Set([...records, ...archive].map((q) => q.id)).size !== records.length + archive.length)
    throw Error('duplicate question id')
  const dir = resolve(root, 'generated')
  mkdirSync(dir, { recursive: true })
  buildLibrary(records)
  const write = (name, data) => writeFileSync(resolve(dir, name + '.json'), JSON.stringify(data) + '\n')
  const summary = ({ id, title, chapter, topics, difficulty }) => ({ id, title, chapter, topics, difficulty })
  write('index', { formal: records.map(summary), archive: archive.map(summary) })
  groups.forEach((group, i) => write(chapters[i].id, group))
  // No third-party C source is bundled in the public site.
  write(
    'archive',
    archive.map((q) => ({ ...q, referenceSolution: '' })),
  )
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) generate()
