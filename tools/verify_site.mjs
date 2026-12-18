import { replaceProgram } from '../e2e/replaceProgram.ts'
import { preview } from 'vite'
import { webkit, chromium, devices } from 'playwright'
import { records } from './catalog.mjs'
import { strict as assert } from 'node:assert'
const production = process.argv.includes('--live')
  ? JSON.parse((await import('node:fs')).readFileSync('package.json', 'utf8')).homepage
  : null
const server = production
  ? null
  : await preview({
      build: { outDir: process.argv[2] || 'dist' },
      preview: { host: '127.0.0.1', port: 4370, strictPort: true },
    })
const url = production || 'http://127.0.0.1:4370/code-trail/'
try {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch()
    try {
      const mobile = engine === webkit
      const page = await browser.newPage(
        mobile ? devices['iPhone 13'] : { viewport: { width: 1366, height: 768 } },
      )
      page.setDefaultTimeout(production ? 60000 : 30000)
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
      await replaceProgram(page, box, entry.referenceSolution)
      for (let i = 0; i < 10; i++) {
        if (i > 0) {
          if (mobile) await button('代码').click()
          await replaceProgram(page, box, entry.referenceSolution + '\n/* ' + i + ' */\n')
        }
        await button('提交本地测试').click()
        await page.locator('.result-status').waitFor()
        assert.equal(await page.locator('.result-status').textContent(), '本地测试通过')
        assert.equal(await page.locator('.out details').count(), entry.testCases.length)
      }
      const examples = [
        'cpp-join',
        'javascript-join',
        'typescript-join',
        'project-python-badge',
        'ruby-join',
        'php-join',
        'sql-roster',
      ]
      for (const id of examples) {
        await page.goto(url + '?lang=en#/practice/' + id)
        await page.locator('.problem h1').waitFor()
        await button('Show solution').click()
        const code = await page.locator('.reference-code').textContent()
        assert(code?.trim(), id)
        if (mobile) await button('Code').click()
        await replaceProgram(page, page.locator('.cm-content'), code)
        await button('Submit tests').click()
        const status = page.locator('.result-status')
        await status.waitFor({ timeout: 105000 })
        assert.equal(
          await status.innerText(),
          'Local tests passed',
          id + ' ' + (await page.locator('.out').innerText()).slice(0, 280),
        )
        assert.equal(await page.locator('.out details').count(), id === 'sql-roster' ? 8 : 6, id)
      }
      await page.goto(url + '?lang=en#/courses/dsa-17')
      await button('Change inputs').click()
      await button('Run trace').click()
      await page.locator('.trace-network').waitFor({ timeout: 90000 })
      assert.equal(await page.locator('.trace-network circle').count(), 3)
      await page.goto(url + '?lang=zh#/practice/css-lab-tint')
      await page.locator('.problem h1').waitFor()
      const css = await page.locator('.reference-code').textContent()
      if (mobile) await button('代码').click()
      await replaceProgram(page, page.locator('.cm-content'), css)
      await button('检查页面').click()
      await page.locator('.runbar .passed').waitFor()
      assert.deepEqual([...external], [])
      assert.deepEqual(errors, [])
      console.log(
        engine.name(),
        browser.version(),
        url,
        '8 local engines, Chinese CSS lab, English Dijkstra trace, deep reload and 10 C builds x',
        entry.testCases.length,
        'cases PASS. No off-site requests.',
      )
    } finally {
      await browser.close()
    }
  }
} finally {
  await server?.close()
}
