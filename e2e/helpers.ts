import { replaceProgram } from './replaceProgram'
import { expect, type Page } from '@playwright/test'
import { readdirSync, readFileSync } from 'node:fs'
import type { Question } from '../src/types'
const folder = new URL('../src/data/', import.meta.url)
const read = (file: string): Question[] => JSON.parse(readFileSync(new URL(file, folder), 'utf8'))
export const originals = readdirSync(folder)
  .filter((f) => /^originals(-[a-z0-9-]+)?\.json$/.test(f))
  .flatMap(read)
export const library = JSON.parse(readFileSync(new URL('generated/library.json', folder), 'utf8')) as {
  tracks: { id: string; name: string; chapters: { id: string; title: string[]; drill?: { id: string } }[] }[]
  problems: { id: string; title: string[] }[]
}
export const distinctCount =
  originals.length +
  library.problems.length +
  library.tracks.flatMap((c) => c.chapters.filter((u) => u.drill)).length
export const archive = read('questions.json')
export const sum = 'orig-sum-two-integers'
export const source = originals.find((q) => q.id === sum)!.referenceSolution
export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
export const editor = (page: Page) => page.getByRole('textbox', { name: 'C 代码编辑器' })
export const mobile = (page: Page) => page.viewportSize()!.width <= 850
export async function tab(page: Page, name: string) {
  if (mobile(page)) await button(page, name).click()
}
export async function write(page: Page, source: string) {
  await tab(page, '代码')
  const box = editor(page)
  await replaceProgram(page, box, source)
}
export async function open(page: Page, id = sum) {
  await page.goto('./#/practice/' + id)
  await page.locator('.problem').waitFor({ state: 'attached' })
}
export async function run(page: Page, status = 'OK') {
  await button(page, '运行').click()
  await expect(page.locator('.result-status')).toHaveAttribute('data-status', status)
}
