import { replaceProgram } from './replaceProgram'
import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { strFromU8, unzipSync } from 'fflate'
import { button, tab, mobile } from './helpers'
import type { Lab } from '../src/data/web'
const labs: Lab[] = ['html', 'css'].flatMap((id) =>
  JSON.parse(readFileSync(new URL('../src/data/generated/labs-' + id + '.json', import.meta.url), 'utf8')),
)

async function replaceSource(page: Page, source: string) {
  await tab(page, 'Code')
  const editor = page.locator('.cm-content')
  await replaceProgram(page, editor, source)
}
async function check(page: Page) {
  await button(page, 'Check page').click()
  return page.locator('.runbar [role=status]')
}

test('every web lab rejects the starter and accepts its reference in a real layout', async ({ page }) => {
  test.setTimeout(180000)
  const failures: string[] = []
  for (const q of labs.values()) {
    await page.goto('./?lang=en#/practice/' + q.id)
    await expect(page.locator('.problem h1')).toHaveText(q.title[1])
    await tab(page, 'Code')
    await expect(await check(page), q.id).toContainText('to fix')
    await expect(page.locator('.web-result .failed').first()).toBeVisible()
    await replaceSource(page, q.solution)
    const status = await check(page)
    await expect(status).not.toHaveText('')
    if (!(await status.innerText()).includes('All checks passed'))
      failures.push(q.id + ' ' + (await page.locator('.web-result').innerText()))
    if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth))
      failures.push(q.id + ' overflow')
  }
  expect(failures).toEqual([])
})

test('preview is local and inert, progress requires a check, drafts survive locale changes', async ({
  page,
}) => {
  const requests: string[] = []
  await page.route('https://example.invalid/**', async (r) => {
    requests.push(r.request().url())
    await r.abort()
  })
  await page.goto('./?lang=en#/practice/html-lab-journal')
  const source = '<h1 id="title" onmouseover="parent.bad=true"> Lake    walk </h1><p>Wind at noon.</p>'
  const unwanted =
    '<img src="https://example.invalid/a"><script>parent.bad=true</script><iframe src="https://example.invalid/b"></iframe><style>@import "https://example.invalid/x"</style><meta http-equiv="refresh" content="0;url=https://example.invalid/c">'
  await replaceSource(page, source + unwanted)
  await tab(page, 'Preview')
  const frame = page.frameLocator('.web-preview')
  await expect(frame.locator('h1')).toHaveText('Lake walk')
  await expect(frame.locator('body script, iframe, img, body style, body meta, [onmouseover]')).toHaveCount(0)
  await expect(page.locator('.runbar [role=status]')).toBeEmpty()
  expect(await page.evaluate(() => Reflect.has(window, 'bad'))).toBe(false)
  await expect(await check(page)).toContainText('All checks passed')
  expect(requests).toEqual([])
  await page.goto('./?lang=zh#/practice/html-lab-journal')
  await tab(page, '代码')
  await expect(page.locator('.cm-content')).toContainText('Lake')
  await expect(button(page, '检查页面')).toBeVisible()
  await page.goto('./?lang=en#/practice/css-lab-masthead')
  const css =
    '@import "https://example.invalid/file"; h1{font: bold 28px/35px system-ui; background: url(https://example.invalid/pic)}'
  await replaceSource(page, css)
  await expect(await check(page)).toContainText('All checks passed')
  expect(requests).toEqual([])
  await tab(page, 'Code')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    button(page, 'Download practice pack').click(),
  ])
  const files = unzipSync(readFileSync(await download.path()))
  expect(strFromU8(files['main.css'])).toBe(css)
  expect(strFromU8(files['index.html'])).toContain('Over the ridge')
  expect(JSON.parse(strFromU8(files['checks.json']))).toHaveLength(3)
  await page.goto('./?lang=en#/bank?kind=web')
  await expect(page.locator('main')).toContainText('Exercise · 48')
})

test('lessons update the preview on edit and let learners reset the example', async ({ page }) => {
  await page.goto('./?lang=en#/courses/css-1')
  const demo = page.locator('.demo')
  const preview = page.frameLocator('.web-preview').locator('p')
  await expect(preview).toHaveCSS('line-height', '27px')
  await demo.fill('p { line-height: 42px; }')
  await expect(preview).toHaveCSS('line-height', '42px')
  await button(page, 'Reset example').click()
  await expect(preview).toHaveCSS('line-height', '27px')
  await page.locator('.lesson-item').first().click()
  await expect(page.locator('.drill h1')).toContainText('Type that reads well')
  await button(page, '1.5').click()
  await button(page, 'Check answer').click()
  await expect(page.locator('.drill [role=status]')).toContainText('Correct')
  await expect(page.locator('.drill')).not.toContainText('undefined')
  if (mobile(page))
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})
