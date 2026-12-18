import { expect, test } from '@playwright/test'
import { open, write, button, sum } from './helpers'

test('navigation during the first render opens the requested exercise', async ({ page }) => {
  await page.addInitScript(() => {
    if (window !== window.top || location.hash) return
    const observer = new MutationObserver(() => {
      const first = document.querySelector<HTMLAnchorElement>('main a[href^="#/practice/"]')
      if (!first) return
      observer.disconnect()
      first.click()
    })
    observer.observe(document, { subtree: true, childList: true })
  })
  await page.goto('./')
  await expect(page).toHaveURL(/#\/practice\/orig-hello-world$/)
  await expect(page.locator('.problem h1')).toHaveText('Hello, C·Path!')
})

test('all runnable lessons agree with worked results and traces', async ({ page }) => {
  test.setTimeout(120000)
  const expected = [
    'Hello!\nWelcome!',
    '21',
    'weekday',
    '10',
    '6 3',
    '9',
    '10',
    '6\n15',
    'bat 3',
    '3 9 6',
    '7',
    '8.00',
  ]
  for (const [i, answer] of expected.entries()) {
    await page.goto('./#/courses/chapter-' + (i + 1))
    await expect(page.locator('.chapter-caption')).toHaveText(
      new RegExp('第 ' + String(i + 1).padStart(2, '0') + ' 章'),
    )
    await button(page, '运行示例').click()
    await expect(page.locator('.lesson pre')).toHaveText(answer)
    if (i === 9) {
      for (let j = 0; j < 3; j++) await button(page, '下一步').click()
      await expect(page.locator('.cells b')).toHaveText(['3', '9', '6'])
      await page.locator('.demo').fill('int main(void){return 1;}')
      await expect(page.locator('.trace')).toHaveCount(0)
      await button(page, '还原示例').click()
      await expect(page.locator('.trace')).toBeVisible()
    }
  }
})

test('previously open tab cannot silently overwrite a newer draft', async ({ page, context }) => {
  await page.goto('./')
  const second = await context.newPage()
  await second.goto('./')
  await open(page)
  await write(page, 'int main(void){return 3;}')
  await expect(page.getByText('草稿已保存')).toBeVisible()
  await button(second, '切换主题').click()
  await expect(second.getByRole('alert')).toContainText('已暂停写入')
  await expect
    .poll(() => page.evaluate((id) => JSON.parse(localStorage.getItem('c-path.progress.v1')!).code[id], sum))
    .toBe('int main(void){return 3;}')
})

test('return to search and recover an interrupted module download', async ({ page }) => {
  await page.goto('./')
  await page.getByLabel('搜索题目或知识点').fill('整数')
  await page.getByLabel('搜索题目或知识点').press('Enter')
  await page.getByLabel('章节', { exact: true }).selectOption({ label: '变量与表达式' })
  await page.getByRole('button', { name: '打开 两个整数求和' }).click()
  await expect(page.locator('.problem')).toBeVisible()
  await page.goBack()
  await expect(page.getByLabel('章节', { exact: true })).toHaveValue('chapter-2')
  await expect(page.getByPlaceholder('搜索题号、标题或知识点')).toHaveValue('整数')
  await page.route(/\/assets\/Info-.*\.js$/, (route) => route.abort(), { times: 1 })
  await page.goto('./#/settings')
  await expect(page.getByRole('alert')).toContainText('页面暂时无法打开')
  await button(page, '重新加载').click()
  await expect(page.getByRole('heading', { name: '设置' })).toBeVisible()
})
