import { test, expect } from '@playwright/test'
import { originals, button, write } from './helpers'

test.use({ trace: 'off' })
test('execute every original reference and all local tests using the production workspace', async ({
  page,
}, info) => {
  test.setTimeout(600000)
  await page.goto('./')
  let count = 0
  for (const q of originals) {
    await test.step(q.id, async () => {
      await page.evaluate((id) => (location.hash = '#/practice/' + id), q.id)
      await expect(page.locator('.problem h1')).toHaveText(q.title)
      await write(page, q.referenceSolution)
      await button(page, '提交本地测试').click()
      await page.locator('.result-status').waitFor()
      expect(
        await page.locator('.result-status').textContent(),
        q.id + ' ' + (await page.locator('.out').innerText()).slice(0, 1000),
      ).toBe('本地测试通过')
      const n = q.testCases.length
      await expect(page.getByText('测试结果 ' + n + '/' + n)).toBeVisible()
      await expect(page.locator('.out details')).toHaveCount(n)
      count += n
    })
  }
  await page.screenshot({ path: info.outputPath('all-original-references.png'), fullPage: true })
  console.log(info.project.name, originals.length, 'references,', count, 'cases')
  await page.goto('./')
  await expect(page.locator('.total b')).toHaveText(String(originals.length))
})

test('reject compiling programs with off-by-one, negative, rounding and precision bugs', async ({ page }) => {
  for (const [id, before, after] of [
    ['orig-sum-to-n', 'i <= n', 'i < n'],
    ['orig-max-of-three', 'int max = a;', 'int max = 0;'],
    ['orig-average', '(double)total / n', '(double)(total / n)'],
    ['orig-average', '%.2f', '%.1f'],
  ]) {
    const q = originals.find((q) => q.id === id)!
    expect(q.referenceSolution).toContain(before)
    await page.goto('./#/practice/' + id)
    await expect(page.locator('.problem h1')).toHaveText(q.title)
    await write(page, q.referenceSolution.replace(before, after))
    await button(page, '提交本地测试').click()
    await expect(page.locator('.result-status')).toHaveText('答案不匹配')
    await expect(page.locator('details[open] .failed')).toContainText('期望')
  }
  await page.goto('./')
  await expect(page.locator('.total b')).toHaveText('0')
})
