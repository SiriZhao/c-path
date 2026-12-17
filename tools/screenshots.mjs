import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, readFileSync } from 'node:fs'
const server = await preview({ preview: { port: 4285, host: '127.0.0.1', strictPort: true } })
const browser = await chromium.launch()
const dir =
  process.argv[2] || 'assets/screenshots/v' + JSON.parse(readFileSync('package.json', 'utf8')).version
mkdirSync(dir, { recursive: true })
try {
  for (const [width, height, suffix] of [
    [1440, 960, ''],
    [390, 844, '-mobile'],
    [768, 1024, '-tablet'],
    [1366, 768, '-laptop'],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 800,
      isMobile: width < 800,
    })
    page.on('pageerror', (e) => console.error(e))
    page.on('console', (m) => {
      if (m.type() === 'error') console.error(m.text())
    })
    page.setDefaultTimeout(9000)
    const open = (route) => page.goto('http://127.0.0.1:4285/c-path/#/' + route)
    async function shot(name) {
      await page.waitForTimeout(240)
      const filename = name + suffix
      const publish = [
        'home',
        'home-dark',
        'bank',
        'practice',
        'course',
        'result',
        'editor-mobile',
        'home-mobile',
        'practice-mobile',
        'practice-dark-mobile',
        'compile-error',
        'review',
        'settings',
      ]
      const output = process.argv[2] || publish.includes(filename) ? dir : '.qa-artifact/layout'
      mkdirSync(output, { recursive: true })
      await page.screenshot({ path: output + '/' + filename + '.png' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
      if (overflow) throw Error(name + ' overflow ' + width)
    }
    await open('')
    await page.locator('h1').waitFor()
    await shot('home')
    await open('bank')
    await page.locator('.results').waitFor()
    await shot('bank')
    await open('courses/chapter-7')
    await page.locator('.lesson').waitFor()
    await shot('course')
    await open('practice/orig-hello-world')
    await page.locator('.problem').waitFor()
    await shot('practice')
    if (width < 851) await page.getByRole('button', { name: '代码', exact: true }).click()
    await page.getByRole('button', { name: '运行', exact: true }).click()
    await page.locator('.result-status').waitFor()
    await shot('result')
    if (width < 851) {
      await page.getByRole('button', { name: '代码', exact: true }).click()
      await shot('editor')
    }
    if (width === 1440) {
      const box = page.getByRole('textbox', { name: 'C 代码编辑器' })
      await box.click()
      await box.selectText()
      await page.keyboard.insertText(
        '#include <stdio.h>\n\nint main(void) {\n    printf("Hello, C!")\n    return 0;\n}',
      )
      await page.getByRole('button', { name: '运行', exact: true }).click()
      await page.locator('[data-status="COMPILATION_ERROR"]').waitFor()
      await shot('compile-error')
      await page.getByRole('button', { name: '标记复习' }).click()
      await open('review')
      await page.locator('.bank-row').first().waitFor()
      await shot('review')
      await open('settings')
      await page.getByRole('button', { name: '导出记录' }).waitFor()
      await shot('settings')
      await open('practice/orig-hello-world')
    }
    await page.locator('.problem').waitFor({ state: 'attached' })
    await page.getByRole('button', { name: '切换主题' }).click()
    await page.locator('html[data-theme=dark]').waitFor()
    await shot('practice-dark')
    await open('')
    await page.locator('.current').waitFor()
    await shot('home-dark')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
