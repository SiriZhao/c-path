/** Generate both catalogs from the app's actual routes, translations and study plans. */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { runnerImport } from 'vite'
import { generate, records } from './catalog.mjs'
import { problems, webPaths } from './library.mjs'

const check = process.argv.includes('--check')
const site = JSON.parse(readFileSync('package.json', 'utf8')).homepage
const md = (s) => s.replace(/[\\[\]|\x60*_<>]/g, (c) => '\\' + c)
const files = new Map()
const save = (path, lines) => files.set('docs/' + path, lines.join('\n').trimEnd() + '\n')
const count = (n) => n.toLocaleString('en-US')
const tests = [...records, ...problems].reduce((n, q) => n + q.testCases.length, 0)
const checks = webPaths.flatMap((t) => t.projects).reduce((n, q) => n + q.checks.length, 0)
generate()
for (const locale of ['zh', 'en']) {
  const base = site + '?lang=' + locale
  globalThis.location = new URL(base)
  const { module: m } = await runnerImport('./tools/guide-model.ts')
  const {
    en,
    t,
    local,
    practiceLink,
    tracks,
    plans,
    planLink,
    nameOf,
    groupFor,
    series,
    courseLink,
    difficulty,
  } = m
  assert.equal(en, locale === 'en')
  const ext = t('.md', '.en.md'),
    other = t('.en.md', '.md')
  const link = (title, href) => '[' + md(title) + '](' + base + href + ')'
  const entry = (q) => link(q.title, practiceLink(q.id))
  const unit = (c) => link(String(c.number).padStart(2, '0') + ' · ' + local(c.title), courseLink(c.id))
  const guide = (id) => 'courses/' + id + ext
  const total = tracks.reduce((n, c) => n + c.chapters.length, 0)
  const stats = t(
    total +
      ' 章 · ' +
      count(m.all.length) +
      ' 道练习 · ' +
      count(tests) +
      ' 组输入输出用例 · ' +
      checks +
      ' 项网页检查',
    total +
      ' lessons · ' +
      count(m.all.length) +
      ' exercises · ' +
      count(tests) +
      ' input/output cases · ' +
      checks +
      ' web checks',
  )
  const home = '[' + t('仓库首页', 'Home') + '](../README' + ext + ')'
  const otherText = t('English', '简体中文')
  const main = [
    t('# 码途课程与题目目录', '# CodeTrail course and exercise directory'),
    '',
    home +
      ' · [' +
      otherText +
      '](exercises' +
      other +
      ') · [' +
      t('学习计划', 'Study plans') +
      '](practice-trails' +
      ext +
      ') · ' +
      link(t('搜索题库', 'Search the library'), '#/bank'),
    '',
    '**' + stats + '**',
    '',
    t(
      '点击路径名查看章目录，或直接打开右侧的练习。通用题可以换语言重做，总数只计一次。',
      'Choose a path for its full syllabus, or try an exercise on the right. Shared problems count once, even when you solve them in several languages.',
    ),
    '',
    t(
      '| 学习路径 | 章节 | 路径内练习 | 从这里开始 |',
      '| Learning path | Lessons | Exercises in path | Try one |',
    ),
    '| --- | ---: | ---: | --- |',
  ]
  const kinds = {
    read: t('代码补全', 'Complete the code'),
    project: t('项目实战', 'Mini project'),
    repair: t('修复代码', 'Debugging'),
    web: t('网页实作', 'Web lab'),
    code: t('编程', 'Coding'),
  }
  const ordered = [m.trackById.get('dsa'), ...m.paths]
  const seen = new Set()
  for (const track of ordered) {
    const { id, chapters } = track
    const name = nameOf(id),
      rows = series(id)
    const sample = rows.find((q) => q.kind === 'project') ?? rows.find((q) => q.kind !== 'read')
    main.push(
      '| [' +
        md(name) +
        '](' +
        guide(id) +
        ') | ' +
        chapters.length +
        ' | ' +
        rows.length +
        ' | ' +
        entry(sample) +
        ' |',
    )
    const lines = [
      '# ' + name + ' · ' + t('课程与练习', 'Lessons and practice'),
      '',
      '[' +
        t('全部路径', 'All paths') +
        '](../exercises' +
        ext +
        ') · [' +
        otherText +
        '](' +
        id +
        other +
        ') · ' +
        link(t('在线题库', 'Practice online'), '#/bank?track=' + id),
      '',
      local(track.summary),
      '',
      t(
        '点击章名进入课程，点击题名打开工作台。',
        'Choose a lesson heading for the walkthrough or an exercise title to open the editor.',
      ),
      '',
    ]
    for (const ch of chapters) {
      lines.push(
        '## ' + unit(ch),
        '',
        t('| 练习 | 形式 | 难度 |', '| Exercise | Format | Level |'),
        '| --- | --- | --- |',
      )
      for (const q of groupFor(ch.id)) {
        assert(m.byKey.has(q.id) && kinds[q.kind] && q.title)
        seen.add(q.key)
        lines.push(
          '| ' +
            entry(q) +
            ' | ' +
            (q.key.startsWith('core-') ? t('跨语言基础题', 'Shared problem') : kinds[q.kind]) +
            ' | ' +
            difficulty(q.difficulty) +
            ' |',
        )
      }
      lines.push('')
    }
    save(guide(id), lines)
  }
  assert.equal(seen.size, m.all.length)
  save('exercises' + ext, main)
  const guidePlans = [
    t('# 选一个学习计划', '# Choose a study plan'),
    '',
    home +
      ' · [' +
      otherText +
      '](practice-trails' +
      other +
      ') · [' +
      t('课程目录', 'All courses') +
      '](exercises' +
      ext +
      ') · ' +
      link(t('查看在线计划', 'Browse plans'), '#/plans'),
    '',
    t(
      '选择一个目标，打开计划后可以更换语言。开始计划会把下一题固定在首页。已经通过的题会自动计入。',
      'Pick a goal. You can change languages on the plan page. Start a plan to pin your next exercise to the home page. Previous passes already count.',
    ),
    '',
  ]
  for (const p of plans) {
    const lang = p.languages[0],
      days = p.days(lang)
    guidePlans.push(
      '## ' + link(p.title, planLink(p.id, lang)),
      '',
      p.intro,
      '',
      t('下表以 ' + nameOf(lang) + ' 为例。', 'Schedule shown for ' + nameOf(lang) + '.'),
      '',
      t('| 天数 | 今日目标 | 练习 |', '| Day | Goal | Exercises |'),
      '| ---: | --- | --- |',
    )
    days.forEach(({ goal, rows }, i) =>
      guidePlans.push('| ' + (i + 1) + ' | ' + md(goal) + ' | ' + rows.map(entry).join(' · ') + ' |'),
    )
    guidePlans.push('')
  }
  save('practice-trails' + ext, guidePlans)
  console.log(locale, tracks.length, 'paths,', plans.length, 'plans,', stats)
}
delete globalThis.location
if (!check) mkdirSync('docs/courses', { recursive: true })
const outdated = []
for (const [path, content] of files) {
  if (check) {
    if (!existsSync(path) || readFileSync(path, 'utf8').replaceAll('\r\n', '\n') !== content)
      outdated.push(path)
  } else writeFileSync(path, content)
}
if (outdated.length) throw Error('Run npm run guides to update: ' + outdated.join(', '))
console.log(files.size, check ? 'guides current' : 'guides generated')
