import { readdirSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

// IDs bind the authored English edition to the original, versioned C tests.
// Source programs differ only in the title comments attached to some starters.
export function englishC(records) {
  const root = 'curriculum/english'
  const table = Object.fromEntries(records.map((q) => [q.id, q]))
  const translations = {}
  for (const file of readdirSync(root)
    .filter((n) => n.endsWith('.txt'))
    .sort()) {
    for (const row of readFileSync(root + '/' + file, 'utf8')
      .trim()
      .split(/\r?\n/)) {
      const [
        key,
        title,
        tags,
        statement,
        inputFormat,
        outputFormat,
        constraints,
        tips,
        explanation,
        ...extra
      ] = row.split('¦')
      const id = 'orig-' + key
      const q = table[id]
      assert(
        q &&
          !translations[id] &&
          !extra.length &&
          row.split('¦').every((s) => s.trim()) &&
          !/\p{Script=Han}/u.test(row),
        file + ' ' + id,
      )
      const topics = tags.split(', '),
        hints = tips.split(' • ')
      assert(hints.length === 3 && new Set(hints).size === 3 && topics.length >= 2, id)
      const overlay = { title, topics, statement, inputFormat, outputFormat, constraints, hints, explanation }
      for (const key of ['starterCode', 'referenceSolution']) {
        if (/\p{Script=Han}/u.test(q[key])) {
          overlay[key] = q[key].replace(/\/\* [^\n]*\p{Script=Han}[^\n]* \*\//gu, () => '/* ' + title + ' */')
          assert(!/\p{Script=Han}/u.test(overlay[key]) && !title.includes('*/'), id)
        }
      }
      translations[id] = overlay
    }
  }
  assert.equal(Object.keys(translations).length, records.length, 'Missing C translation')
  return translations
}
