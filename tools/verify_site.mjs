import { preview } from 'vite'
import { webkit, chromium, devices } from 'playwright'
import { records } from './catalog.mjs'
import { strict as assert } from 'node:assert'
const server = await preview({
  build: { outDir: process.argv[2] || 'dist' },
  preview: { host: '127.0.0.1', port: 4370, strictPort: true },
})
const url = 'http://127.0.0.1:4370/c-path/'
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch()
    try {
      const mobile = engine === webkit
      const page = await browser.newPage(
        mobile ? devices['iPhone 13'] : { viewport: { width: 1366, height: 768 } },
      )
      page.setDefaultTimeout(15000)
      const external = new Set()
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('request', (r) => {
        if (/^https?:/.test(r.url()) && !r.url().startsWith(url)) external.add(r.url())
      })
      const button = (name) => page.getByRole('button', { name, exact: true })
      const entry = records.find((q) => q.id === 'orig-pack-color')
      await page.goto(url + '#/practice/' + entry.id)
      await page.locator('.problem h1').waitFor()
      await page.reload()
      await page.locator('.problem h1').waitFor()
      assert.equal(await page.locator('.problem h1').textContent(), entry.title)
      if (mobile) await button('代码').click()
      const box = page.getByRole('textbox', { name: 'C 代码编辑器' })
      await box.click()
      await box.selectText()
      await page.keyboard.insertText(entry.referenceSolution)
      for (let i = 0; i < 10; i++) {
        if (i > 0) {
          if (mobile) await button('代码').click()
          await box.click()
          await box.selectText()
          await page.keyboard.insertText(entry.referenceSolution + '\n/* ' + i + ' */\n')
        }
        await button('提交本地测试').click()
        await page.locator('.result-status').waitFor()
        assert.equal(await page.locator('.result-status').textContent(), '本地测试通过')
        assert.equal(await page.locator('.console-output details').count(), entry.testCases.length)
      }
      assert.deepEqual([...external], [])
      assert.deepEqual(errors, [])
      console.log(
        engine.name(),
        browser.version(),
        'archive deep reload and 10 distinct real compilations x',
        entry.testCases.length,
        'cases PASS. No off-site requests.',
      )
    } finally {
      await browser.close()
    }
  }
} finally {
  await server.close()
}
