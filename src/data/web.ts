import html from './generated/labs-html.json'
import css from './generated/labs-css.json'
export type Lab = (typeof html)[number]
export type Check = Lab['checks'][number]
export const labs = new Map([...html, ...css].map((q) => [q.id, q]))
