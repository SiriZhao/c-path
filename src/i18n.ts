export type Locale = 'zh' | 'en'
const key = 'codetrail.locale'
function preference(): Locale {
  if (typeof location === 'undefined') return 'zh'
  const param = new URL(location.href).searchParams.get('lang')
  if (param === 'en' || param === 'zh') return param
  try {
    return localStorage.getItem(key) === 'en' ? 'en' : 'zh'
  } catch {
    return 'zh'
  }
}
export const locale = preference()
export const en = locale === 'en'
export const t = (zh: string, english: string) => (en ? english : zh)
export function switchLanguage() {
  const next = en ? 'zh' : 'en'
  try {
    localStorage.setItem(key, next)
  } catch {
    /* URL persists the selection. */
  }
  const url = new URL(location.href)
  url.searchParams.set('lang', next)
  location.assign(url.href)
}
export const levels = ['入门', '基础', '进阶', '挑战']
export const difficulty = (level: string) =>
  en ? (['Starter', 'Easy', 'Intermediate', 'Advanced'][levels.indexOf(level)] ?? level) : level
export const countText = (n: number) => t(n + ' 道', n === 1 ? '1 exercise' : n + ' exercises')
export const chapterNumber = (n: number) =>
  t('第 ' + String(n).padStart(2, '0') + ' 章', 'Chapter ' + String(n).padStart(2, '0'))
export const repository = 'https://github.com/SiriZhao/code-trail'
