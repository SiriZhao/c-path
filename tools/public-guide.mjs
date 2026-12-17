/** Keep the GitHub learning links in sync with the actual course and exercise bank. */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { chapters, groups, records } from './catalog.mjs'

const check = process.argv.includes('--check')
const site = 'https://sirizhao.github.io/c-path/#/'
const read = (path) => readFileSync(path, 'utf8').replaceAll('\r\n', '\n')
const count = (n) => n.toLocaleString('en-US')
const escape = (s) => s.replace(/[\\[\]|\x60*_<>]/g, (c) => '\\' + c)
const link = (name, path) => '[' + escape(name) + '](' + site + path + ')'
const question = (q) => link(q.title, 'practice/' + q.id)
const course = (c) => link(String(c.number).padStart(2, '0') + ' ' + c.title, 'courses/' + c.id)
const featured = [
  'orig-escape-path',
  'orig-box-remainder',
  'orig-leap-year',
  'orig-sum-digits',
  'orig-recursive-factorial',
  'orig-two-keys',
  'orig-average',
  'orig-boundary-sum',
  'orig-space-cleanup',
  'orig-pointer-swap',
  'orig-receipt-total',
  'orig-borrow-menu',
]
const inventory =
  '**' +
  chapters.length +
  ' 章可运行课程**　·　**' +
  records.length +
  ' 道原创练习**　·　**' +
  count(records.reduce((n, q) => n + q.testCases.length, 0)) +
  ' 组本地测试**'
const preview = ['| 章节与示例 | 选一道练习 | 全章题目 |', '| --- | --- | ---: |']
const index = [
  '# C·Path 练习目录',
  '',
  inventory,
  '',
  '点击题名进入编辑器。用浏览器的页内查找搜索知识点，也可以打开[在线题库](' +
    site +
    'bank)按难度和完成状态筛选。',
  '',
  '[仓库首页](../README.md) · [专项练习与自测](practice-trails.md) · [我的复习](' + site + 'review)',
  '',
  chapters.map((c) => '[' + escape(c.title) + '](#' + c.id + ')').join(' · '),
]
for (const [i, c] of chapters.entries()) {
  const group = groups[i]
  const feature = group.find((q) => q.id === featured[i]) || group[0]
  const bank = link(group.length + ' 题', 'bank?chapter=' + encodeURIComponent(c.title))
  preview.push('| ' + course(c) + ' | ' + question(feature) + ' | ' + bank + ' |')
  index.push(
    '',
    '<a id="' + c.id + '"></a>',
    '',
    '## ' + course(c),
    '',
    bank + ' · ' + c.topics.map(escape).join(' · '),
    '',
    '| 练习 | 难度 | 知识点 |',
    '| --- | --- | --- |',
  )
  for (const q of group)
    index.push('| ' + question(q) + ' | ' + q.difficulty + ' | ' + q.topics.map(escape).join('、') + ' |')
}
function publish(file, content) {
  if (check) {
    if (!existsSync(file) || read(file) !== content) throw new Error('Stale ' + file + '. Run node tools/public-guide.mjs.')
  } else writeFileSync(file, content)
}
let home = read('README.md')
for (const [name, value] of [
  ['inventory', inventory],
  ['chapters', preview.join('\n')],
]) {
  const start = '<!-- ' + name + ':start -->',
    end = '<!-- ' + name + ':end -->'
  const a = home.indexOf(start),
    b = home.indexOf(end)
  if (a < 0 || b <= a) throw new Error('Missing README section ' + name)
  home = home.slice(0, a + start.length) + '\n' + value + '\n' + home.slice(b)
}
publish('README.md', home)
publish('docs/exercises.md', index.join('\n') + '\n')

const routes = new Set([
  '',
  'courses',
  'settings',
  'review',
  'help',
  'bank',
  'bank?archive=1',
  ...chapters.flatMap((c) => ['courses/' + c.id, 'bank?chapter=' + encodeURIComponent(c.title)]),
  ...records.map((q) => 'practice/' + q.id),
])
const targets = new Set()
const markdown = (dir) =>
  readdirSync(dir)
    .filter((n) => n.endsWith('.md'))
    .map((n) => dir + '/' + n)
for (const file of [...markdown('.'), ...markdown('docs')]) {
  const body = read(file)
  for (const [, value] of body.matchAll(/(?:\]\(|(?:src|srcset|href)=")([^\s")]+)/g)) {
    if (value.startsWith(site)) {
      if (!routes.has(value.slice(site.length))) throw new Error(file + ' has a stale learning link ' + value)
      targets.add(value)
    } else if (!/^(https?:|#|mailto:)/.test(value)) {
      const path = resolve(dirname(file), decodeURIComponent(value.split('#')[0]))
      if (!existsSync(path)) throw new Error(file + ' links to missing ' + value)
    }
  }
}
console.log(
  'Verified GitHub guide for %d chapters, %d exercises and %d distinct learning links.',
  chapters.length,
  records.length,
  targets.size,
)
