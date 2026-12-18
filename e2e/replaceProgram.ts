import type { Locator, Page } from '@playwright/test'

// CodeMirror owns the selection. A temporary DOM-only selection can collapse
// when a language mode finishes loading, especially in WebKit.
export async function replaceProgram(page: Page, box: Locator, source: string) {
  await box.click()
  const apple = await page.evaluate(
    () =>
      /Mac/.test(navigator.platform) ||
      (/Apple Computer/.test(navigator.vendor) &&
        (/Mobile\//.test(navigator.userAgent) || navigator.maxTouchPoints > 2)),
  )
  await box.press(apple ? 'Meta+a' : 'Control+a')
  await page.keyboard.insertText(source)
}
