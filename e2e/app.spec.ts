import { test, expect } from '@playwright/test'
import {
  open,
  tab,
  write,
  run,
  button,
  mobile,
  editor,
  sum,
  source,
  originals,
  archive,
  distinctCount,
} from './helpers'

test('learner can search and open a practice workspace', async ({ page }, info) => {
  await page.goto('./')
  await expect(page).toHaveTitle(/CodeTrail/)
  if (mobile(page)) await button(page, '打开导航').click()
  await page.getByRole('link', { name: '题库', exact: true }).click()
  await page.getByRole('link', { name: '查看来源档案' }).click()
  await expect(page.getByRole('heading', { name: /来源资料档案/ })).toBeVisible()
  await page.getByPlaceholder('搜索题号、标题或知识点').fill('整数')
  await expect(page.getByText('整数四则运算')).toBeVisible()
  await page.getByRole('button', { name: /打开 整数四则运算/ }).click()
  await expect(page.getByText('来源档案', { exact: true })).toBeVisible()
  await tab(page, '代码')
  await expect(editor(page)).toBeVisible()
  await expect(button(page, '提交本地测试')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('practice-workspace.png'), fullPage: true })
})

test('practice draft survives immediate reload, navigation and closing a tab', async ({ page }, info) => {
  await open(page, 'pat-2_0')
  const draft = 'int main(void) { return 7; }'
  await write(page, draft)
  await page.reload()
  await tab(page, '代码')
  await expect(editor(page)).toHaveText(draft)
  await page.screenshot({ path: info.outputPath('practice-reload.png'), fullPage: true })
  await open(page)
  await write(page, 'int main(void){return 3;}')
  await page.getByRole('link', { name: '下一题', exact: true }).click()
  await page.goBack()
  await tab(page, '代码')
  await expect(editor(page)).toHaveText('int main(void){return 3;}')
  const reopened = await page.context().newPage()
  await page.close()
  await open(reopened, 'pat-2_0')
  await tab(reopened, '代码')
  await expect(editor(reopened)).toHaveText(draft)
})

test('formal practice, filters and archive inventories stay separated', async ({ page }) => {
  await page.goto('./#/bank')
  await expect(page.locator('h1 small')).toHaveText(distinctCount + ' 道')
  await expect(page.locator('.table-head [aria-live]')).toHaveText('题目 · ' + distinctCount)
  await page.getByLabel('学习路线', { exact: true }).selectOption('c')
  await expect(page.locator('h1 small')).toHaveText(originals.length + ' 道')
  await page.getByLabel('章节', { exact: true }).selectOption({ label: '变量与表达式' })
  await page.getByLabel('难度', { exact: true }).selectOption({ label: '入门' })
  await page.getByPlaceholder('搜索题号、标题或知识点').fill('两个整数求和')
  await page.getByRole('button', { name: /打开 两个整数求和/ }).click()
  await expect(page.getByText('CodeTrail · C 原创')).toBeVisible()
  await expect(page.getByText('本题配置 5 组本地测试')).toHaveCount(1)
  await expect(page.getByText('当前静态站点未配置 C 编译器')).toHaveCount(0)
  await tab(page, '结果')
  await expect(page.getByText('本题配置 5 组本地测试')).toBeVisible()
  await page.goto('./#/bank')
  await page.getByRole('link', { name: '查看来源档案' }).click()
  await expect(page.locator('h1 small')).toHaveText(archive.length + ' 道')
  await expect(page.getByRole('link', { name: '返回正式练习' })).toBeVisible()
})

test('help and unknown deep links are recoverable', async ({ page }) => {
  await page.goto('./#/help')
  await expect(page.getByRole('heading', { name: '第一次使用 CodeTrail？' })).toBeVisible()
  await expect(page.getByText(/编译报错先看第一条提示/)).toBeVisible()
  await page.goto('./#/practice/orig-unknown')
  await expect(page.getByText('没有找到这个页面')).toBeVisible()
  await page.getByRole('link', { name: '在题库中查找' }).click()
  await expect(page.locator('.results')).toBeVisible()
})

test('first lesson to correction, hints, review, reference, next question and progress', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: '学习台' })).toBeVisible()
  await expect(page.getByRole('link', { name: '开始练习' })).toHaveAttribute(
    'href',
    '#/practice/orig-hello-world',
  )
  await page.getByRole('link', { name: '查看本章讲解' }).click()
  await button(page, '运行示例').click()
  await expect(page.locator('.lesson pre')).toHaveText('Hello!\nWelcome!')
  await page.locator('.lesson-end a.primary').click()
  await button(page, '收藏').click()
  await expect(button(page, '取消收藏')).toBeVisible()
  await button(page, '标记复习').click()
  await expect(page.locator('.reference-code')).toHaveCount(0)
  await tab(page, '代码')
  await run(page)
  await expect(page.locator('.console-output pre')).toHaveText('Hello, C!')
  await button(page, '提交本地测试').click()
  await expect(page.locator('.result-status')).toHaveText('答案不匹配')
  await expect(page.locator('details[open]')).toContainText('第 1 行')
  await tab(page, '题目')
  await page.getByRole('button', { name: /查看提示/ }).click()
  await expect(page.getByText(/提示 1/).first()).toBeVisible()
  await button(page, '查看参考解法').click()
  await expect(page.locator('.reference-code')).toContainText('printf')
  await write(page, originals.find((q) => q.id === 'orig-hello-world')!.referenceSolution)
  await button(page, '提交本地测试').click()
  await expect(page.locator('.result-status')).toHaveText('本地测试通过')
  await page.locator('.success a').click()
  await expect(page).not.toHaveURL(/orig-hello-world/)
  // A hash change precedes the async workspace mount. Resume is recorded
  // only after the learner has actually reached the next exercise.
  await expect(page).toHaveURL(/#\/practice\/orig-escape-path$/)
  await expect(page.locator('.problem h1')).toHaveText('把路径写进字符串')
  await page.goto('./#/review')
  await expect(page.getByRole('button', { name: '打开 Hello, C·Path!' })).toBeVisible()
  await page.goto('./')
  await expect(page.locator('.total b')).toHaveText('1')
  const resume = page.getByRole('link', { name: '继续练习' })
  await expect(resume).toBeVisible()
  await expect(resume).toHaveAttribute('href', '#/practice/orig-escape-path')
})

test('real stdin, samples, local cases and meaningful whitespace', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: '填入输入' }).last().click()
  await expect(page.locator('.input-label textarea')).toHaveValue(
    originals.find((q) => q.id === sum)!.examples.at(-1)!.input,
  )
  await write(page, source)
  await page.locator('.input-label textarea').fill('3 5')
  await run(page)
  await expect(page.locator('.console-output pre').first()).toHaveText('8')
  await button(page, '运行样例').click()
  await expect(page.getByText('测试结果 2/2')).toBeVisible()
  await button(page, '提交本地测试').click()
  await expect(page.getByText('测试结果 5/5')).toBeVisible()
  await expect(page.locator('.console-output details')).toHaveCount(5)
  await write(page, source.replace('printf("', 'printf(" '))
  await button(page, '提交本地测试').click()
  await expect(page.getByText('测试结果 0/5')).toBeVisible()
  await expect(page.locator('details[open]')).toContainText('空格')
})

test('compiler, runtime, timeout, output and input limits with retry', async ({ page }, info) => {
  await open(page)
  await write(page, 'int main(void) {')
  await run(page, 'COMPILATION_ERROR')
  await expect(page.locator('.console-output')).toContainText('main.c')
  await write(page, 'int main(void) { while (1) {} }')
  await run(page, 'TIME_LIMIT_EXCEEDED')
  await page.screenshot({ path: info.outputPath('runtime-failure-states.png'), fullPage: true })
  await write(page, 'int main(void){return 7;}')
  await run(page, 'RUNTIME_ERROR')
  await expect(page.locator('.console-output')).toContainText('7')
  await write(page, '#include <stdio.h>\nint main(void){for(;;) puts("123456789123456789");}')
  await run(page, 'OUTPUT_LIMIT_EXCEEDED')
  await write(page, source)
  await page.locator('.input-label textarea').fill('a'.repeat(16385))
  await run(page, 'RUNTIME_ERROR')
  await expect(page.locator('.console-output')).toContainText('输入超过限制')
  await tab(page, '代码')
  await page.locator('.input-label textarea').fill('3 12')
  await run(page)
  await expect(page.locator('.console-output pre').first()).toHaveText('15')
})

test('network failure, cancellation during slow startup and during execution, switching tasks', async ({
  page,
}) => {
  await open(page)
  await write(page, 'int main(void) { while (1) {} }')
  await page.route('**/sandrun/cc.wasm', (r) => r.abort('internetdisconnected'), { times: 1 })
  await run(page, 'UNAVAILABLE')
  await page.route(
    '**/sandrun/cc.wasm',
    async (r) => {
      await new Promise((resolve) => setTimeout(resolve, 800))
      await r.continue()
    },
    { times: 1 },
  )
  await button(page, '运行').click()
  await button(page, '停止').click()
  await expect(page.locator('.result-status')).toHaveAttribute('data-status', 'CANCELLED')
  await button(page, '运行').click()
  await expect(page.getByText('运行中…', { exact: true })).toBeVisible()
  await button(page, '停止').click()
  await expect(page.locator('.result-status')).toHaveAttribute('data-status', 'CANCELLED')
  await expect(page.locator('iframe')).toHaveCount(0)
  await button(page, '运行').click()
  await expect(page.getByText('运行中…', { exact: true })).toBeVisible()
  await page.getByRole('link', { name: '下一题', exact: true }).click()
  await expect(page).not.toHaveURL(new RegExp(sum))
  await expect(page.locator('iframe')).toHaveCount(0)
  await write(page, source)
  await page.locator('.input-label textarea').fill('19 4')
  await run(page)
  await expect(page.locator('.console-output pre')).toHaveText('23')
})

test('old records, invalid imports, backup, dark theme and recovery', async ({ page }) => {
  await page.goto('./')
  const key = 'c-path.progress.v1'
  await page.evaluate((k) => localStorage.setItem(k, '{bad'), key)
  await page.reload()
  await page.getByText('打开设置').click()
  await expect(button(page, '备份原始数据')).toBeVisible()
  const file = page.getByLabel('导入记录')
  const upload = (data: object) =>
    file.setInputFiles({
      name: 'test.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(data)),
    })
  await upload({ version: 2 })
  await expect(page.getByText(/导入失败/)).toBeVisible()
  await expect.poll(() => page.evaluate((k) => localStorage.getItem(k), key)).toBe('{bad')
  page.on('dialog', (d) => d.accept())
  await upload({ version: 1, theme: 'dark', completed: [sum], code: { [sum]: 'int main(void){return 0;}' } })
  await expect(page.getByText('学习记录已导入。')).toBeVisible()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  const download = page.waitForEvent('download')
  await button(page, '导出记录').click()
  const path = await (await download).path()
  const { readFile } = await import('node:fs/promises')
  const exported = JSON.parse(await readFile(path, 'utf8'))
  expect(exported.code[sum]).toContain('return 0')
  expect(exported.version).toBe(2)
  await button(page, '切换主题').click()
  await upload(exported)
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('editor indentation, undo, shortcut and zoomed navigation', async ({ page }) => {
  await open(page)
  await write(page, 'int main(void){return 0;}')
  await page.keyboard.press('End')
  await page.keyboard.press('Tab')
  await expect(page.locator('.statusline')).toContainText(
    '列 ' + ('int main(void){return 0;}'.length + 4 + 1),
  )
  await button(page, '撤销').click()
  await expect(editor(page)).toHaveText('int main(void){return 0;}')
  await page.keyboard.press(
    (await page.evaluate(() => /iPhone|iPad/.test(navigator.userAgent))) ? 'Meta+Enter' : 'Control+Enter',
  )
  await expect(page.locator('.result-status')).toHaveAttribute('data-status', 'OK')
  await tab(page, '代码')
  await editor(page).click()
  await page.keyboard.press('Control+Enter')
  await tab(page, '结果')
  await expect(page.locator('.result-status')).toHaveAttribute('data-status', 'OK')
  await page.evaluate(() => (document.documentElement.style.fontSize = '125%'))
  for (const width of [390, 768, 1366]) {
    await page.setViewportSize({ width, height: 800 })
    for (const [path, heading] of [
      ['', '学习台'],
      ['bank', '题库'],
      ['courses', '学习路径'],
      ['practice/' + sum, '两个整数求和'],
      ['review', '复习'],
      ['settings', '设置'],
    ]) {
      await page.goto('./#/' + path)
      await expect(page.locator('h1').first()).toContainText(heading)
      await expect
        .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
        .toBe(true)
    }
  }
})
