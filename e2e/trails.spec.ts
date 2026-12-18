import { replaceProgram } from './replaceProgram'
import { readFileSync } from 'node:fs'
import { strFromU8, unzipSync } from 'fflate'
import { expect, test, type Page } from '@playwright/test'
import { button, tab, library, distinctCount } from './helpers'

async function edit(page: Page, source: string) {
  await tab(page, 'Code')
  const box = page.locator('.cm-content')
  await replaceProgram(page, box, source)
}

async function copyAnswer(page: Page) {
  await tab(page, 'Problem')
  await button(page, 'Show solution').click()
  const source = await page.locator('.reference-code').innerText()
  await edit(page, source)
  return source
}

test('all paths open, translated lessons are linked, completion has feedback on both answers', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.goto('./?lang=en#/courses')
  await expect(page.locator('.track-card')).toHaveCount(library.tracks.length)
  const requests: string[] = []
  await page.route(/^https:\/\/(ce\.judge0\.com|wandbox\.org)\//, async (r) => {
    requests.push(r.request().url())
    await r.abort()
  })
  for (const track of library.tracks) {
    const first = track.chapters[0]
    await page.goto('./?lang=en#/courses/' + track.id)
    await expect(page.locator('.lesson h2')).toHaveText(first.title[1])
    await expect(page.locator('.demo')).not.toHaveValue('')
    const rows = page.locator('.lesson-item')
    await expect(rows.first()).toBeVisible()
    if (first.drill) await expect(rows.first()).toHaveAttribute('href', '#/practice/' + first.drill.id)
    expect(await page.locator('main').innerText()).not.toMatch(/\p{Script=Han}/u)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), track.id).toBe(true)
  }
  expect(requests).toEqual([])
  await page.goto('./?lang=en#/courses/python-1')
  await page.locator('.lesson-item').first().click()
  await button(page, 'strip').click()
  await button(page, 'Check answer').click()
  await expect(page.locator('.drill [role=status]')).toContainText('Try again')
  await button(page, 'split').click()
  await button(page, 'Check answer').click()
  await expect(page.locator('.drill [role=status]')).toContainText('Correct')
  await page.locator('.locale').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN')
  await expect(page.locator('h1')).toHaveText('拆开一行数据')
  await page.goto('./?lang=zh#/')
  await expect(page.locator('.total b')).toHaveText('1')
  await expect(page.locator('.total')).toContainText(String(distinctCount))
  await page.getByLabel('切换学习路线').selectOption('sql')
  await expect(page.locator('.current .primary')).toHaveAttribute('href', '#/practice/sql-read-1')
})

test('deduplicated progress persists when switching language, locale, and review list', async ({ page }) => {
  test.setTimeout(90000)
  await page.goto('./?lang=en#/practice/javascript-join')
  await button(page, 'Save').click()
  const solution = await copyAnswer(page)
  await button(page, 'Submit tests').click()
  await expect(page.locator('.result-status')).toHaveText('Local tests passed', { timeout: 45000 })
  await tab(page, 'Code')
  await page.getByLabel('Solution language').selectOption('python')
  await expect(page).toHaveURL(/practice\/python-join$/)
  const draft = 'print(42)'
  await edit(page, draft)
  await page.locator('.locale').click()
  await expect(page.locator('.problem h1')).toHaveText('两站客流')
  await tab(page, '代码')
  await expect(page.locator('.cm-content')).toHaveText(draft)
  await page.locator('.locale').click()
  await expect(page.locator('.problem h1')).toHaveText('Two stops')
  await tab(page, 'Code')
  await page.getByLabel('Solution language').selectOption('javascript')
  await tab(page, 'Code')
  await expect.poll(() => page.locator('.cm-line').allTextContents()).toEqual(solution.split('\n'))
  expect(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem('c-path.progress.v1')!).code['javascript-join'],
    ),
  ).toBe(solution)
  await page.goto('./?lang=en#/bank?state=done')
  await expect(page.locator('.bank-row')).toHaveCount(1)
  await expect(page.locator('.bank-row')).toContainText('JavaScript')
  await page.goto('./?lang=en#/review?tab=star')
  await expect(page.locator('.bank-row')).toHaveCount(1)
  await expect(page.locator('[aria-label="Unsave Two stops"]')).toHaveAttribute('aria-pressed', 'true')
  await page.goto('./?lang=en#/practice/typescript-join')
  await copyAnswer(page)
  await button(page, 'Submit tests').click()
  await expect(page.locator('.result-status')).toHaveText('Local tests passed', { timeout: 45000 })
  await page.goto('./?lang=en#/')
  await expect(page.locator('.total b')).toHaveText('1')
  await page.goto('./?lang=en#/bank?track=python&state=todo&q=python-join')
  await expect(page.locator('.bank-row')).toHaveCount(1)
})

test('a debugging exercise reproduces the bug and the learner fixes it', async ({ page }) => {
  test.setTimeout(120000)
  await page.goto('./?lang=en#/bank?track=python&kind=repair')
  await expect(page.locator('.bank-row')).toHaveCount(6)
  await page.getByRole('button', { name: 'Open Parking below zero' }).click()
  await expect(page.locator('.repair-note')).toContainText('Debugging')
  await tab(page, 'Code')
  await button(page, 'Run examples').click()
  await expect(page.locator('.result-status')).toHaveText('Wrong answer', { timeout: 45000 })
  await expect(page.locator('details[open]')).toContainText('Expected')
  await tab(page, 'Problem')
  await page.locator('.hints button').first().click()
  await expect(page.locator('.hints p').first()).toContainText('number line')
  await copyAnswer(page)
  await button(page, 'Submit tests').click()
  await expect(page.locator('.result-status')).toHaveText('Local tests passed', { timeout: 45000 })
  await expect(page.locator('.out')).toContainText('6/6')
})

test('algorithm walkthrough advances and a different solution language earns chapter credit', async ({
  page,
}) => {
  test.setTimeout(90000)
  await page.goto('./?lang=en#/courses/dsa-1')
  const step = page.locator('.walk p')
  const beginning = await step.innerText()
  await button(page, 'Next step').click()
  await expect(step).not.toHaveText(beginning)
  await button(page, 'Previous step').click()
  await expect(step).toHaveText(beginning)
  await page.locator('.lesson-item').first().click()
  await expect(page.locator('.problem h1')).toHaveText('A slice of the ledger')
  await tab(page, 'Code')
  await expect(page.locator('.toolbar select option')).toHaveCount(
    library.tracks.filter((c) => !['dsa', 'sql', 'html', 'css'].includes(c.id)).length + 1,
  )
  await page.getByLabel('Solution language').selectOption('javascript')
  await expect(page).toHaveURL(/dsa-slice--javascript/)
  await edit(
    page,
    'for (const line of input.trim().split(/\\n/)) {\n  const [l,r,...values] = line.split(" ").map(Number)\n  console.log(values.slice(l, r+1).reduce((s,v) => s+v,0))\n}',
  )
  await button(page, 'Submit tests').click()
  await expect(page.locator('.result-status')).toHaveText('Local tests passed', { timeout: 45000 })
  await expect(page.locator('.crumbs .next')).toHaveAttribute('href', /--javascript$/)
  await page.goto('./?lang=en#/courses/dsa-1')
  await expect(
    page.locator('.lesson-item').first().locator('.lucide-circle-check, .lucide-circle-check-big'),
  ).toHaveCount(1)
  await expect(page.getByLabel('Solution language')).toHaveValue('javascript')
  await expect(page.locator('.lesson-item').nth(1)).toHaveAttribute('href', /--javascript$/)
  await page.getByLabel('Solution language').selectOption('java')
  await expect(page.locator('.lesson-item').nth(1)).toHaveAttribute('href', /--java$/)
  await page.goto('./?lang=en#/bank?track=dsa&state=done')
  await expect(page.locator('.bank-row')).toHaveCount(1)
  await expect(page.locator('.bank-row')).toContainText('JavaScript')
})

for (const id of ['cpp-join', 'ruby-join', 'php-join', 'sql-roster']) {
  test(id + ' runs the published solution entirely in the browser', async ({ page }) => {
    test.setTimeout(140000)
    const contacts: string[] = []
    page.on('request', (req) => {
      if (req.url().startsWith('https://')) contacts.push(req.url())
    })
    await page.goto('./?lang=en#/practice/' + id)
    await copyAnswer(page)
    await button(page, 'Submit tests').click()
    await expect(page.locator('.result-status')).toHaveText('Local tests passed', { timeout: 120000 })
    expect(contacts).toEqual([])
  })
}

test('remote submission requires one consent per run, posts one batch and rejects excess output', async ({
  page,
}) => {
  const sent: { language_id: number; source_code: string; stdin: string }[] = []
  let extra = true
  await page.route('https://ce.judge0.com/**', async (route) => {
    if (route.request().method() === 'POST') {
      sent.push(route.request().postDataJSON())
      await route.fulfill({ json: { token: '123-abc' } })
    } else
      await route.fulfill({
        json: {
          status: { id: 3 },
          exit_code: 0,
          stdout: '13\n9\n0\n1000\n14\n2000\n' + (extra ? '0\n' : ''),
        },
      })
  })
  await page.goto('./?lang=en#/practice/go-join')
  const source = await copyAnswer(page)
  const consent: string[] = []
  page.on('dialog', async (d) => {
    consent.push(d.message())
    if (consent.length === 1) await d.dismiss()
    else await d.accept()
  })
  await button(page, 'Submit online').click()
  await expect(page.locator('.result-status')).toHaveText('Stopped')
  expect(sent).toEqual([])
  await tab(page, 'Code')
  await button(page, 'Submit online').click()
  await expect(page.locator('.result-status')).toHaveText('Wrong answer')
  expect(sent).toHaveLength(1)
  expect(sent[0].language_id).toBe(107)
  expect(sent[0].source_code.trim()).toBe(source.trim())
  expect(sent[0].stdin.trim().split('\n')).toHaveLength(6)
  extra = false
  await tab(page, 'Code')
  await button(page, 'Submit online').click()
  await expect(page.locator('.result-status')).toHaveText('Online tests passed')
  expect(sent).toHaveLength(2)
  expect(consent).toHaveLength(3)
  expect(consent.every((m) => m.includes('ce.judge0.com'))).toBe(true)
})

test('download contains the latest edit, local statement, exact inputs and no solution', async ({ page }) => {
  await page.goto('./?lang=en#/practice/repair-python-blocks')
  await tab(page, 'Code')
  const input = '-13 3\n'
  await page.getByLabel('Custom input').fill(input)
  const draft = 'print(-5)\n# 学习笔记   \n'
  await edit(page, draft)
  const download = page.waitForEvent('download')
  await button(page, 'Download practice pack').click()
  const zip = await download
  expect(zip.suggestedFilename()).toBe('CodeTrail-repair-python-blocks.zip')
  const files = unzipSync(readFileSync(await zip.path()))
  expect(Object.keys(files)).toHaveLength(16)
  expect(strFromU8(files['main.py'])).toEqual(draft)
  expect(strFromU8(files['starter/main.py'])).toContain('int(a[0] / a[1])')
  expect(strFromU8(files['README.md'])).toContain('Parking below zero')
  expect(strFromU8(files['custom.in'])).toEqual(input)
  expect(strFromU8(files['tests/01.in'])).toBe('-1 4\n')
  expect(strFromU8(files['tests/01.out'])).toBe('-1\n')
  expect(strFromU8(files['tests/06.out'])).toBe('2\n')
  expect(Object.keys(files).some((k) => k.includes('solution'))).toBe(false)
})

test('compare solutions without replacing the working code', async ({ page }) => {
  await page.goto('./?lang=en#/practice/dsa-queens--typescript')
  const draft = 'const n = 9 // still in progress'
  await edit(page, draft)
  await tab(page, 'Problem')
  await button(page, 'Show solution').click()
  await expect(page.locator('.worked li')).toHaveCount(2)
  await expect(page.locator('.worked')).toContainText('one-cell board')
  const select = page.getByLabel('Reference language')
  await expect(select).toHaveValue('typescript')
  const solution = page.locator('.reference-code')
  await expect(solution).toContainText('function solve(a: number[])')
  await select.selectOption('cpp')
  await expect(solution).toContainText('vector<bool>')
  await select.selectOption('python')
  await expect(solution).toContainText('def solve(a)')
  await select.selectOption('javascript')
  await expect(solution).toContainText('function solve(a)')
  await select.selectOption('typescript')
  await expect(solution).toContainText('function solve(a: number[])')
  await tab(page, 'Code')
  await expect(page.locator('.toolbar select')).toHaveValue('typescript')
  await expect(page.locator('.cm-content')).toHaveText(draft)
})

test('language projects use original text cases, resume after a locale switch and follow the plan', async ({
  page,
}) => {
  test.setTimeout(90000)
  await page.goto('./?lang=en#/plans/projects?language=javascript')
  await expect(page.locator('.day-task')).toHaveCount(12)
  await page.locator('.day-task').nth(1).click()
  await expect(page).toHaveURL(/project-javascript-initials$/)
  await expect(page.locator('.crumbs > a')).toContainText('Plan · Day 1')
  await expect(page.locator('.problem')).toContainText('Avatar initials')
  await copyAnswer(page)
  await button(page, 'Submit tests').click()
  await expect(page.locator('.result-status')).toHaveText('Local tests passed', { timeout: 45000 })
  await expect(page.locator('.out')).toContainText('6/6')
  await page.locator('.locale').click()
  await expect(page.locator('.problem h1')).toHaveText('头像缩写')
  await tab(page, '代码')
  await expect(page.locator('.cm-content')).toContainText('toUpperCase')
  await expect(page.locator('.crumbs .next')).toHaveAttribute('href', '#/practice/javascript-read-3')
  await page.goto('./?lang=en#/bank?track=javascript&kind=project')
  await expect(page.locator('.bank-row')).toHaveCount(6)
  await page.goto('./?lang=en#/plans/web?language=css')
  await expect(page.locator('.day-task')).toHaveCount(36)
  await page.locator('.day-task').nth(1).click()
  await expect(page).toHaveURL(/css-lab-masthead$/)
  await expect(page.locator('.crumbs > a')).toContainText('Plan · Day 1')
  await expect(page.locator('.crumbs .next')).toHaveAttribute('href', '#/practice/css-lab-caption')
})
