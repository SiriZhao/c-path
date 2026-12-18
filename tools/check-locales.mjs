// Load each locale through Vite so lazy problem packs and ID resolution are
// exercised in the same way as the web app. Never run a learner's program here.
import { createServer } from 'vite'
import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { generate } from './catalog.mjs'

const digest = (data) => createHash('sha256').update(JSON.stringify(data)).digest('hex')
const comparable = (source) => source.replace(/\/\* [^\n]*? \*\//g, '').trim()
async function snapshot(lang) {
  globalThis.location = new URL('https://localhost/?lang=' + lang)
  const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, watch: null, hmr: false },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const m = await vite.ssrLoadModule('/tools/guide-model.ts')
    const { labs } = await vite.ssrLoadModule('/src/data/web.ts')
    assert.equal(m.en, lang === 'en')
    const rows = new Map()
    function check(id, ...text) {
      if (m.en) assert(!/\p{Script=Han}/u.test(JSON.stringify(text)), 'Check English text in ' + id)
    }
    for (const track of m.tracks) {
      check(track.id, m.local(track.summary))
      for (const ch of track.chapters) check(ch.id, m.local(ch.title))
      if (track.id === 'c') continue
      const { chapters } = await m.pack(track.id)
      for (const ch of chapters) {
        check(
          ch.id,
          m.local(ch.intro),
          m.local(ch.learn),
          ch.steps?.map((s) => m.local(s.caption)),
        )
      }
    }
    for (const item of m.byKey.values()) {
      if (item.kind === 'archive') continue
      const { id, key } = item
      check(id, item.title, item.topics, item.chapter)
      assert(!rows.has(id), id)
      if (item.kind === 'web') {
        const q = labs.get(id)
        check(id, ...[q.statement, q.hint, q.explanation].map((v) => m.local(v)))
        rows.set(id, digest([key, q.markup, q.starter, q.checks, q.solution]))
      } else if (item.kind === 'read') {
        const pack = await m.pack(item.track)
        const unit = pack.chapters.find((ch) => ch.id === item.unit)
        rows.set(id, digest([key, unit.drill, unit.example, unit.expected]))
      } else {
        const q = await m.loadItem(item)
        check(
          id,
          q.title,
          q.hints,
          q.statement,
          q.inputFormat,
          q.outputFormat,
          q.constraints,
          q.explanation,
          q.walkthrough,
          q.starterCode,
          q.referenceSolution,
        )
        // A few legacy C programs carry a translated title in a block comment.
        const code = (src) => (item.track === 'c' ? comparable(src) : src)
        rows.set(id, digest([key, q.examples, q.testCases, code(q.starterCode), code(q.referenceSolution)]))
      }
    }
    for (const plan of m.plans) {
      check(plan.id, plan.title, plan.level, plan.intro)
      for (const lang of plan.languages) for (const { goal } of plan.days(lang)) check(plan.id, goal)
    }
    return rows
  } finally {
    await vite.close()
    delete globalThis.location
  }
}

generate()
const zh = await snapshot('zh')
const en = await snapshot('en')
assert.equal(zh.size, en.size)
for (const [id, digest] of zh)
  assert.equal(en.get(id), digest, 'Different grading data across languages for ' + id)
console.log(zh.size, 'exercise variants share grading data in Chinese and English.')
