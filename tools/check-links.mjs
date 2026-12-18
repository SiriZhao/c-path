/** Validate repository links and Pages destinations without contacting remote services. */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import { runnerImport } from 'vite'
import { strict as assert } from 'node:assert'
import { generate } from './catalog.mjs'
import { problems, webPaths } from './library.mjs'
import { records } from './catalog.mjs'

generate()
const { module: m } = await runnerImport('./tools/guide-model.ts')
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const catalog = new Set(m.tracks.flatMap((c) => c.chapters.map((ch) => ch.id)))
const site = new URL(pkg.homepage)
const fixed = [...problems, ...records].reduce((n, q) => n + q.testCases.length, 0)
const checks = webPaths.flatMap((t) => t.projects).reduce((n, q) => n + q.checks.length, 0)
const files = readdirSync('.').filter((x) => x.endsWith('.md'))
for (const dir of ['docs', '.github']) {
  for (const file of readdirSync(dir, { recursive: true })) {
    if (/\.(md|yml)$/.test(file)) files.push(dir + '/' + file)
  }
}
let local = 0,
  online = 0
const errors = []
function validate(url) {
  const route = new URL(url.hash.slice(1) || '/', site)
  const [, section, id] = route.pathname.split('/')
  const params = route.searchParams
  const language = params.get('language')
  const track = params.get('track')
  const unit = params.get('unit')
  assert(url.pathname === site.pathname, 'old base ' + url.pathname)
  if (section === 'practice') assert(m.byKey.has(id), 'unknown exercise ' + id)
  else if (section === 'courses') assert(!id || catalog.has(id), 'unknown chapter ' + id)
  else if (section === 'plans') {
    if (id) {
      const plan = m.plans.find((p) => p.id === id)
      assert(plan, 'unknown plan ' + id)
      assert(!language || plan.languages.includes(language), 'unsupported language ' + language)
    }
  } else if (section === 'bank') {
    assert(!track || m.trackById.has(track), 'unknown path ' + track)
    assert(!unit || catalog.has(unit), 'unknown unit ' + unit)
  } else
    assert(['', 'settings', 'review', 'help', 'algorithms'].includes(section), 'unknown route ' + section)
  assert(['zh', 'en', null].includes(url.searchParams.get('lang')), 'invalid locale')
}
for (const file of files) {
  const source = readFileSync(file, 'utf8')
  if (/^README(\.en)?\.md$/.test(file)) {
    for (const n of [catalog.size, m.all.length, m.plans.length, fixed, checks, m.languages.length].filter(
      Boolean,
    )) {
      assert(source.includes(n.toLocaleString('en-US')), file + ' missing current statistic ' + n)
    }
  }
  for (const [match, md, html, plain] of source.matchAll(
    /\]\(([^)\s]+)\)|(?:href|src|srcset)="([^"]+)"|url:\s*"(https?:\/\/[^"]+)"/g,
  )) {
    const target = md ?? html ?? plain
    try {
      if (target.startsWith('https://') || target.startsWith('http://')) {
        const url = new URL(target)
        if (url.origin === site.origin) {
          validate(url)
          online++
        }
        if (url.hostname === 'github.com' && /^\/SiriZhao\/c-path(\/|$)/i.test(url.pathname))
          throw Error('old repository')
        continue
      }
      if (!target || target.startsWith('#') || target.startsWith('mailto:')) continue
      const path = resolve(dirname(file), decodeURIComponent(target.split(/[?#]/)[0]))
      assert(!relative('.', path).startsWith('..' + sep) && existsSync(path), 'missing file')
      local++
    } catch (e) {
      errors.push(file + ' ' + match + ' ' + e.message)
    }
  }
}
if (errors.length) throw Error(errors.join('\n'))
console.log(
  files.length,
  'documents,',
  local,
  'file references,',
  online,
  'Pages links verified against the app catalog',
)
