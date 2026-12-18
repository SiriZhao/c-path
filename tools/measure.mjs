import { chromium } from 'playwright'
import { preview } from 'vite'
import { writeFileSync, mkdirSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
const label = process.argv[2] || 'current'
const outDir = process.argv[3] || 'dist'
const server = await preview({
  build: { outDir },
  preview: { host: '127.0.0.1', port: 4291, strictPort: true },
})
const browser = await chromium.launch()
const records = []
const code =
  '#include <stdio.h>\nint main(void) { int a,b; if (scanf("%d %d",&a,&b)!=2) return 1; printf("%d\\n",a+b); return 0; }'
const url = 'http://127.0.0.1:4291/code-trail/'
const tick = (page) =>
  page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(1)))))
async function time(action) {
  const t = performance.now()
  await action()
  return Math.round(performance.now() - t)
}
mkdirSync('.qa-artifact', { recursive: true })
try {
  for (let i = 0; i < 5; i++) {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
    page.setDefaultTimeout(15000)
    const row = {}
    records.push(row)
    page.on('requestfailed', (r) => console.warn(r.url(), r.failure()))
    const home = await time(async () => {
      await page.goto(url)
      await page.locator('h1').first().waitFor()
      await tick(page)
    })
    Object.assign(
      row,
      await page.evaluate(() => ({
        fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
        js: performance
          .getEntriesByType('resource')
          .filter((r) => r.name.endsWith('.js'))
          .reduce((a, r) => a + r.encodedBodySize, 0),
        css: performance
          .getEntriesByType('resource')
          .filter((r) => r.name.endsWith('.css'))
          .reduce((a, r) => a + r.encodedBodySize, 0),
      })),
      { home },
    )
    if (i === 0) await page.screenshot({ path: '.qa-artifact/' + label + '-home.png' })
    await page.getByRole('link', { name: '题库', exact: true }).first().click()
    const search = page.getByPlaceholder('搜索题号、标题或知识点')
    await search.waitFor()
    row.filter = await time(async () => {
      await search.fill('两个整数求和')
      await page.getByText('两个整数求和', { exact: true }).first().waitFor()
      await tick(page)
    })
    // Timestamp click-to-editor in the page independently of locator polling.
    await page.evaluate(() => {
      document.addEventListener(
        'click',
        () => {
          performance.mark('open-start')
          const observer = new MutationObserver(() => {
            if (document.querySelector('[aria-label="C 代码编辑器"]')) {
              observer.disconnect()
              requestAnimationFrame(() => requestAnimationFrame(() => performance.mark('open-end')))
            }
          })
          observer.observe(document.body, { subtree: true, childList: true, attributes: true })
        },
        { once: true, capture: true },
      )
    })
    row.open = await time(async () => {
      await page.getByRole('button', { name: /打开 两个整数求和/ }).click()
      await page.getByRole('textbox', { name: 'C 代码编辑器' }).waitFor()
      await tick(page)
    })
    row.clickToEditor = await page.evaluate(() =>
      Math.round(performance.measure('editor', 'open-start', 'open-end').duration),
    )
    const editor = page.getByRole('textbox', { name: 'C 代码编辑器' })
    await editor.click()
    await page.keyboard.press('Control+a')
    await page.keyboard.insertText(code)
    if (i === 0) await page.screenshot({ path: '.qa-artifact/' + label + '-practice.png' })
    async function run(n) {
      await page.locator('.input-label textarea').fill(n + ' 5')
      await page.getByRole('button', { name: '运行', exact: true }).click()
      await page
        .locator('.out pre')
        .first()
        .filter({ hasText: new RegExp('^\\s*' + (n + 5) + '\\s*$') })
        .waitFor()
    }
    try {
      row.cold = await time(() => run(3))
      row.hot = await time(() => run(4))
      row.batch = await time(async () => {
        await page.getByRole('button', { name: '提交本地测试' }).click()
        await page.getByText(/测试结果 5\/5/).waitFor()
      })
      if (i === 0) {
        const cdp = await page.context().newCDPSession(page)
        async function heap() {
          await cdp.send('HeapProfiler.collectGarbage')
          return (await cdp.send('Runtime.getHeapUsage')).usedSize
        }
        row.heapBefore = await heap()
        for (let n = 5; n < 35; n++) await run(n)
        row.heapAfter = await heap()
      }
    } catch (e) {
      process.exitCode = 1
      row.failure = String(e).slice(0, 240)
      console.log((await page.locator('body').innerText()).slice(-420))
    }
    console.log(row)
    await page.close()
  }
} finally {
  const summary = {}
  for (const key of Object.keys(records[0] || {})) {
    const vals = records
      .map((r) => r[key])
      .filter(Number.isFinite)
      .sort((a, b) => a - b)
    if (vals.length)
      summary[key] = {
        n: vals.length,
        p50: vals[Math.floor(vals.length / 2)],
        p95: vals[Math.ceil(vals.length * 0.95) - 1],
      }
  }
  writeFileSync(
    '.qa-artifact/' + label + '.json',
    JSON.stringify({ browser: browser.version(), records, summary }, null, 2),
  )
  await browser.close()
  await server.close()
}
