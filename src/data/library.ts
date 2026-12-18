import data from './generated/library.json'
import { formal, archive, chapters, inChapter, loadQuestion, type Entry } from './index'
import type { Question, PracticeQuestion, TestCase, Progress } from '../types'
import { en, t } from '../i18n'
import { done } from '../lib/storage'

type Pair = string[]
type Unit = { id: string; number: number; title: Pair; drill?: { id: string; difficulty: string } }
export type Lesson = Unit & {
  steps?: { cells: string[]; caption: Pair }[]
  intro: Pair
  learn: Pair
  example: string
  markup?: string
  expected?: string
  input?: string
  drill?: Unit['drill'] & { answer: string; starter: string; options: string[] }
}
type Pack = {
  starter: string
  starters?: Record<string, string>
  chapters: Lesson[]
  references: Record<string, string>
}
type Task = { id: string; number: number; title: Pair; difficulty: string; aliases?: string }
type FullTask = Task & {
  walkthrough?: string[][]
  statement: Pair
  constraints: Pair
  inputFormat: Pair
  outputFormat: Pair
  hints: string[][]
  explanation: Pair
  testCases: TestCase[]
}
export type Track = { id: string; name: string; ext: string; summary: Pair; group: string; chapters: Unit[] }
export type Item = Entry & {
  unit: string
  track: string
  language: string
  key: string
  kind: 'read' | 'code' | 'web' | 'project' | 'repair' | 'archive'
  search: string
}
export const local = <T>(pair: T[]) => pair[en ? 1 : 0]
const cTitles = [
  'Your first output',
  'Variables and expressions',
  'Decisions and branches',
  'Loops and simulation',
  'Functions and recursion',
  'Characters and types',
  'Arrays',
  'Matrices and search',
  'Strings',
  'Pointers and memory',
  'Structs and enums',
  'Putting it together',
]
const cTrack: Track = {
  id: 'c',
  name: 'C',
  ext: 'c',
  group: 'systems',
  summary: [
    '从第一行输出学到指针与内存管理。',
    'Go from first output to pointers, memory and small projects.',
  ],
  chapters: chapters.map((c, i) => ({ ...c, title: [c.title, cTitles[i]] })),
}
const priority = [
  'c',
  'python',
  'cpp',
  'java',
  'javascript',
  'typescript',
  'go',
  'rust',
  'csharp',
  'sql',
  'html',
  'css',
  'kotlin',
  'swift',
  'php',
  'ruby',
  'dart',
  'r',
  'bash',
  'lua',
]
const order = (id: string) => (priority.includes(id) ? priority.indexOf(id) : 100)
export const tracks = [cTrack, ...(data.tracks as Track[]).filter((c) => c.chapters.length)].sort(
  (a, b) => order(a.id) - order(b.id),
)
export const isWeb = (id: string) => id === 'html' || id === 'css'
export const paths = tracks.filter((c) => c.id !== 'dsa')
export const languages = paths.filter((c) => !isWeb(c.id))
export const coding = languages
  .filter((c) => c.id !== 'sql')
  .sort((a, b) => Number(b.id === 'python') - Number(a.id === 'python'))
export const trackById = new Map(tracks.map((c) => [c.id, c]))
export const nameOf = (id: string) =>
  id === 'dsa' ? t('数据结构与算法', 'Data structures & algorithms') : (trackById.get(id)?.name ?? id)
const languageTokens = new Map<string, string>()
for (const c of paths)
  for (const key of [c.id, c.name.toLowerCase(), ...(c.ext === 'm' ? [] : [c.ext])])
    languageTokens.set(key, c.id)
export function searchTerms(value: string) {
  const terms = value
    .toLowerCase()
    .trim()
    .replace(/\bbinary\s+search\b(?!\s+tree)/g, '二分查找')
    .split(/\s+/)
    .filter(Boolean)
  return (q: Item) =>
    terms.every((term) => {
      const lang = languageTokens.get(term)
      if (lang) return q.language === lang
      return q.search.includes(term)
    })
}
const cEnglish = data.c as Record<string, { title: string; topics: string[] }>
const tasks = data.problems as Task[]
export const byKey = new Map<string, Item>()
const sequences = new Map<string, Item[]>()
const unitById = new Map<string, Track>()
const groups = new Map<string, Item[]>()
const variants = new Map<string, Item[]>()
export const trackFor = (unit: string) => unitById.get(unit)
export const groupFor = (unit: string) => groups.get(unit) ?? []
export const series = (id: string) => sequences.get(id) ?? []
export const choices = (q: Item) => variants.get(q.key) ?? []
export const preferred = (q: Item, language?: string) =>
  q.track === 'dsa' ? (choices(q).find((v) => v.language === language) ?? q) : q
export const courseLink = (id: string) => '#/courses/' + id
export const bankFor = (q: Item) =>
  q.kind === 'archive' ? '#/bank?archive=1' : '#/bank?track=' + q.track + '&unit=' + q.unit
export const all: Item[] = []
function make(
  entry: Entry,
  unit: Unit,
  track: string,
  kind: Item['kind'],
  language = track,
  key = entry.id,
  extra = '',
) {
  const item: Item = {
    ...entry,
    unit: unit.id,
    track,
    language,
    key,
    kind,
    search: [entry.id, entry.title, ...entry.topics, ...unit.title, nameOf(track), nameOf(language), extra]
      .join(' ')
      .toLowerCase(),
  }
  if (byKey.has(item.id)) throw Error('Duplicate item ' + item.id)
  byKey.set(item.id, item)
  if (!variants.has(key)) {
    variants.set(key, [])
    if (kind !== 'archive') all.push(item)
  }
  variants.get(key)!.push(item)
  return item
}
for (const track of tracks) {
  const seq: Item[] = []
  for (const unit of track.chapters) {
    const rows: Item[] = []
    const chapter = local(unit.title)
    const topics = [nameOf(track.id), chapter]
    unitById.set(unit.id, track)
    if (track.id === 'c') {
      for (const q of inChapter(unit.title[0])) {
        const translated = cEnglish[q.id]
        rows.push(
          make(
            { ...q, ...(en ? translated : {}), chapter },
            unit,
            'c',
            'code',
            'c',
            q.id,
            [
              q.title,
              ...q.topics,
              ...chapters[unit.number - 1].topics,
              translated?.title,
              translated?.topics,
            ].join(' '),
          ),
        )
      }
    } else {
      if (unit.drill)
        rows.push(
          make(
            {
              ...unit.drill,
              chapter,
              topics: [track.name, t('代码补全', 'Code completion')],
              title: chapter,
            },
            unit,
            track.id,
            'read',
          ),
        )
      const prefix = ['sql', 'dsa', 'html', 'css'].includes(track.id) ? track.id : 'core'
      for (const task of tasks.filter((q) => q.number === unit.number && q.id.startsWith(prefix + '-'))) {
        for (const lang of track.id === 'dsa' ? coding : [track]) {
          const id =
            prefix === 'core'
              ? task.id.replace('core-', lang.id + '-')
              : prefix === 'dsa' && lang.id !== 'python'
                ? task.id + '--' + lang.id
                : task.id
          const item = make(
            { id, chapter, topics, title: local(task.title), difficulty: task.difficulty },
            unit,
            track.id,
            isWeb(track.id) ? 'web' : 'code',
            lang.id,
            task.id,
            [...task.title, task.aliases].join(' '),
          )
          if (prefix !== 'dsa' || lang.id === 'python') rows.push(item)
        }
      }
    }
    for (const kind of ['project', 'repair'] as const) {
      const topic = kind === 'project' ? t('项目实战', 'Mini project') : t('修复代码', 'Debugging')
      for (const task of tasks.filter(
        (q) => q.number === unit.number && q.id.startsWith(kind + '-' + track.id + '-'),
      )) {
        rows.push(
          make(
            {
              id: task.id,
              chapter,
              topics: [...topics, topic],
              title: local(task.title),
              difficulty: task.difficulty,
            },
            unit,
            track.id,
            kind,
            track.id,
            task.id,
            task.title.join(' '),
          ),
        )
      }
    }
    seq.push(...rows)
    groups.set(unit.id, rows)
  }
  sequences.set(track.id, seq)
}
export const archived = archive.map((q) =>
  make(q, { id: 'archive', number: 0, title: [q.chapter, q.chapter] }, 'c', 'archive'),
)
export const complete = (p: Progress, q: Item) =>
  q.track === 'dsa' ? choices(q).some((item) => done(p, item.id)) : done(p, q.id)
export const solved = (p: Progress, q: Item) => choices(q).some((item) => done(p, item.id))
export const uniqueDone = (p: Progress) => all.filter((q) => solved(p, q)).length
export const nextItem = (p: Progress, q: Item) => {
  const seq = series(q.track),
    i = seq.findIndex((x) => x.key === q.key)
  const next = [...seq.slice(i + 1), ...seq.slice(0, i)].find((v) => !complete(p, v)) ?? seq[i + 1]
  return next && q.track === 'dsa' ? choices(next).find((v) => v.language === q.language) : next
}
const packs = import.meta.glob<{ default: Pack }>('./generated/pack-*.json')
const sets = import.meta.glob<{ default: FullTask[] }>('./generated/tasks-*.json')
const answers = import.meta.glob<{ default: Record<string, string> }>('./generated/answers-*.json')
export const solutionLanguages = data.solutionLanguages
export async function algorithmAnswer(key: string, language: string) {
  const list =
    language === 'python'
      ? (await pack('dsa')).references
      : (await answers['./generated/answers-' + language + '.json']()).default
  if (!list[key]) throw Error('Missing solution ' + key + ' ' + language)
  return list[key]
}
export async function pack(id: string) {
  return (await packs['./generated/pack-' + id + '.json']()).default
}
export async function loadItem(item: Item): Promise<PracticeQuestion> {
  if (item.track === 'c') {
    const q = await loadQuestion(formal.find((x) => x.id === item.id) ?? item)
    if (!en || item.kind === 'archive')
      return !en && q.id === 'orig-multiples-of-n'
        ? { ...q, outputFormat: '依次输出 n、2n、3n、4n、5n。每个结果单独占一行。' }
        : q
    const translations = (await import('./generated/english.json')).default as Record<
      string,
      Partial<Question>
    >
    return { ...q, ...translations[q.id], chapter: item.chapter }
  }
  const prefix =
    item.kind === 'repair' || item.kind === 'project' ? item.kind + '-' + item.track : item.key.split('-')[0]
  const solutionLanguage =
    item.track === 'dsa' && !solutionLanguages.includes(item.language) ? 'python' : item.language
  const [language, answer, set] = await Promise.all([
    pack(item.language),
    item.track === 'dsa' ? algorithmAnswer(item.key, solutionLanguage) : undefined,
    sets['./generated/tasks-' + prefix + '.json'](),
  ])
  const q = set.default.find((task) => task.id === item.key)!
  return {
    ...item,
    source: 'CodeTrail',
    sourceKind: 'original',
    solutionLanguage,
    statement: local(q.statement),
    inputFormat: local(q.inputFormat),
    outputFormat: local(q.outputFormat),
    constraints: local(q.constraints),
    walkthrough: q.walkthrough && local(q.walkthrough),
    explanation: local(q.explanation),
    hints: local(q.hints),
    examples: q.testCases.slice(0, 2).map((c) => ({ input: c.input, output: c.expectedOutput })),
    testCases: q.testCases,
    starterCode: language.starters?.[q.id] ?? language.starter,
    referenceSolution: answer ?? language.references[q.id],
  }
}
