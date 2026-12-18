import { replaceProgram } from '../e2e/replaceProgram.ts'
// Capture real, reproducible learning sessions from the already built site.
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const folder = 'assets/screenshots/v' + pkg.version + '/'
mkdirSync(folder, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 4285, strictPort: true } })
const browser = await chromium.launch()
const site = 'http://127.0.0.1:4285/code-trail/'
const errors = []
async function capture(
  name,
  route,
  selector,
  { lang = 'zh', width = 1366, height = 880, dark = false, action } = {},
) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: width < 600,
    hasTouch: width < 850,
  })
  try {
    page.setDefaultTimeout(20000)
    page.on('pageerror', (e) => errors.push(name + ': ' + e.message))
    page.on('request', (r) => {
      if (/^https?:/.test(r.url()) && !r.url().startsWith(site)) errors.push(r.url())
    })
    await page.goto(site + '?lang=' + lang + '#/' + route)
    await page.locator(selector).first().waitFor()
    if (dark) await page.locator('header [aria-label*="theme" i],header [aria-label*="主题"]').first().click()
    if (action) await action(page)
    await page.evaluate(async () => {
      await document.fonts.ready
      document.activeElement?.blur()
      window.scrollTo(0, 0)
    })
    await page.mouse.move(1, 1)
    await page.waitForTimeout(300)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    assert.equal(overflow, 0, name + ' horizontal overflow')
    if (name)
      await page.screenshot({
        path: name === 'preview' ? 'public/preview.png' : folder + name + '.png',
        animations: 'disabled',
      })
    console.log(name || route, lang, width, height, 'PASS')
  } finally {
    await page.close()
  }
}
const solve =
  (lang, web = false) =>
  async (page) => {
    const button = (text) => page.getByRole('button', { name: text, exact: true })
    if (!web) await button(lang === 'zh' ? '查看参考解法' : 'Show solution').click()
    const solution = await page.locator('.reference-code').textContent()
    assert(solution?.trim())
    const box = page.locator('.cm-content')
    await replaceProgram(page, box, solution)
    if (web) {
      await button(lang === 'zh' ? '检查页面' : 'Check page').click()
      await page.locator('.runbar .passed').waitFor()
    } else {
      await button(lang === 'zh' ? '提交本地测试' : 'Submit tests').click()
      await page.locator('.result-status.passed').waitFor({ timeout: 60000 })
    }
    await page.locator('.problem').evaluate((el) => el.scrollTo(0, 0))
  }
try {
  await capture('preview', '', '.current', { width: 1280, height: 672 })
  for (const lang of ['zh', 'en']) {
    await capture('home-' + lang, '', '.current', { lang })
    await capture('trace-' + lang, 'courses/dsa-2', '.walk', {
      lang,
      action: (page) => page.locator('.walk-controls button').last().click(),
    })
    await capture('graph-' + lang, 'courses/dsa-17', '.walk', {
      lang,
      height: 945,
      action: async (page) => {
        await page.locator('.trace-toggle').click()
        await page.locator('.trace-config .primary').click()
        await page.locator('.trace-network').waitFor({ timeout: 45000 })
        await page.locator('.walk-controls button').last().click()
        await page.locator('.walk-controls button').last().click()
      },
    })
    await capture('plans-' + lang, 'plans', '.plan-grid', { lang })
    await capture('project-' + lang, 'practice/project-python-badge', '.cm-content', {
      lang,
      action: solve(lang),
    })
    await capture('web-' + lang, 'practice/css-lab-tint', '.cm-content', { lang, action: solve(lang, true) })
    await capture('mobile-' + lang, 'courses/dsa-1', '.walk', { lang, width: 390, height: 844 })
    for (const [route, selector] of [
      ['', '.current'],
      ['plans', '.plan-grid'],
      ['plans/first-week', '.plans'],
      ['courses', '.track-card'],
      ['bank', '.bank-row'],
      ['practice/project-python-badge', '.problem'],
      ['practice/css-lab-board', '.problem'],
    ]) {
      for (const width of [360, 768, 1024]) await capture(null, route, selector, { lang, width, height: 860 })
    }
  }
  await capture('paths-dark', 'courses', '.track-card', { lang: 'en', dark: true })
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
