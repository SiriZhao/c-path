import type { LearningEvent, LearningEventKind, LearningState, Progress, RecentActivity } from '../types'
import { t } from '../i18n'
import { EMPTY_PROGRESS } from '../types'

export const KEY = 'c-path.progress.v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function validEvent(value: Record<string, unknown>) {
  return (
    typeof value.at === 'string' &&
    !Number.isNaN(Date.parse(value.at)) &&
    typeof value.kind === 'string' &&
    [
      'opened',
      'draft-saved',
      'run-attempted',
      'test-executed',
      'sample-passed',
      'local-tests-passed',
      'online-tests-passed',
      'drill-passed',
      'self-completed',
      'needs-review',
    ].includes(value.kind) &&
    (value.detail === undefined || typeof value.detail === 'string')
  )
}
function migrateProgress(value: Record<string, unknown>): Record<string, unknown> {
  if (value.version === 2) return value
  if (value.version === 1) {
    const completed = Array.isArray(value.completed) ? value.completed : []
    return {
      ...value,
      version: 2,
      events: {},
      states: Object.fromEntries(
        completed.filter((item) => typeof item === 'string').map((item) => [item, 'self-completed']),
      ),
      recent: [],
      favorites: [],
      review: [],
    }
  }
  throw new Error(t('只支持版本 1 或 2 的学习记录', 'Only version 1 and 2 progress files are supported.'))
}

function normalizeProgress(input: unknown): Progress {
  if (!isRecord(input)) throw new Error(t('学习记录必须是对象', 'Expected an object containing progress.'))
  if (
    input.version === 1 &&
    (!Array.isArray(input.completed) ||
      !isRecord(input.code) ||
      (input.completed.length > 0 && !input.completed.some((v) => typeof v === 'string')) ||
      (Object.keys(input.code).length > 0 && !Object.values(input.code).some((v) => typeof v === 'string')))
  )
    throw Error(t('旧版记录中缺少有效数据', 'Invalid legacy progress file.'))
  const value = migrateProgress(input)
  if (!Array.isArray(value.completed) || !isRecord(value.code))
    throw Error(t('缺少完成记录或草稿', 'Missing drafts or completion data.'))
  if (input.version === 2) {
    const ids = (v: unknown) => Array.isArray(v) && v.every((id) => typeof id === 'string' && id.length > 0)
    if (
      !ids(value.completed) ||
      !ids(value.favorites) ||
      !ids(value.review) ||
      !Object.values(value.code).every((v) => typeof v === 'string') ||
      !isRecord(value.states) ||
      !isRecord(value.events) ||
      !isRecord(value.attempts) ||
      !Array.isArray(value.recent) ||
      !['dark', 'light'].includes(String(value.theme))
    )
      throw Error(t('学习记录的字段类型有误', 'Invalid progress fields.'))
  }
  const completed = Array.isArray(value.completed)
    ? value.completed.filter((item): item is string => typeof item === 'string')
    : []
  const code = isRecord(value.code)
    ? (Object.fromEntries(
        Object.entries(value.code).filter(([, item]) => typeof item === 'string'),
      ) as Record<string, string>)
    : {}
  const attempts = isRecord(value.attempts)
    ? (Object.fromEntries(
        Object.entries(value.attempts)
          .filter(([, item]) => typeof item === 'number' && Number.isFinite(item) && item >= 0)
          .map(([key, item]) => [key, Math.floor(item as number)]),
      ) as Record<string, number>)
    : {}
  const events = isRecord(value.events)
    ? (Object.fromEntries(
        Object.entries(value.events).map(([key, item]) => [
          key,
          Array.isArray(item)
            ? (item
                .slice(-100)
                .filter(isRecord)
                .filter((event) => validEvent(event)) as unknown as LearningEvent[])
            : [],
        ]),
      ) as Record<string, LearningEvent[]>)
    : {}
  const stateValues: LearningState[] = [
    'not-started',
    'in-progress',
    'self-completed',
    'sample-passed',
    'local-tests-passed',
    'online-tests-passed',
    'drill-passed',
    'needs-review',
  ]
  const states = isRecord(value.states)
    ? (Object.fromEntries(
        Object.entries(value.states).filter(([, item]) => stateValues.includes(item as LearningState)),
      ) as Record<string, LearningState>)
    : {}
  const recent = Array.isArray(value.recent)
    ? (value.recent
        .filter(isRecord)
        .filter((item) => typeof item.questionId === 'string' && validEvent(item))
        .slice(0, 30) as unknown as RecentActivity[])
    : []
  const favorites = Array.isArray(value.favorites)
    ? value.favorites.filter((item): item is string => typeof item === 'string')
    : []
  const review = Array.isArray(value.review)
    ? value.review.filter((item): item is string => typeof item === 'string')
    : []
  const theme = value.theme === 'dark' ? 'dark' : 'light'
  const lastQuestion = typeof value.lastQuestion === 'string' ? value.lastQuestion : null
  const oldChapter =
    typeof value.currentChapter === 'string' ? value.currentChapter : EMPTY_PROGRESS.currentChapter
  const currentChapter = value.curriculum !== 1 && oldChapter === 'chapter-10' ? 'chapter-9' : oldChapter
  return {
    ...EMPTY_PROGRESS,
    completed: [...new Set(completed)],
    code,
    attempts,
    events,
    states,
    recent,
    favorites: [...new Set(favorites)],
    review: [...new Set(review)],
    lastQuestion,
    currentChapter,
    ...(isRecord(value.plan) && typeof value.plan.id === 'string' && typeof value.plan.language === 'string'
      ? { plan: { id: value.plan.id, language: value.plan.language } }
      : {}),
    ...(typeof value.algorithmLanguage === 'string' ? { algorithmLanguage: value.algorithmLanguage } : {}),
    theme,
  }
}

export function readProgress() {
  let raw: string | null = null
  try {
    raw = localStorage.getItem(KEY)
    return {
      progress: raw === null ? { ...EMPTY_PROGRESS } : importProgress(raw),
      blocked: false,
      raw: null,
      snapshot: raw,
    }
  } catch {
    return { progress: { ...EMPTY_PROGRESS }, blocked: true, raw, snapshot: raw }
  }
}
export function loadProgress() {
  return readProgress().progress
}
export function saveProgress(progress: Progress) {
  const snapshot = JSON.stringify(progress)
  localStorage.setItem(KEY, snapshot)
  return snapshot
}

export function exportProgress(progress: Progress): string {
  return JSON.stringify({ ...progress, exportedAt: new Date().toISOString() }, null, 2)
}

export function importProgress(raw: string): Progress {
  return normalizeProgress(JSON.parse(raw))
}

export function recordLearningEvent(
  progress: Progress,
  questionId: string,
  kind: LearningEventKind,
  detail?: string,
  at = new Date().toISOString(),
): Progress {
  const event: LearningEvent = { kind, at, ...(detail ? { detail } : {}) }
  const previous = progress.events[questionId] ?? []
  const currentState = progress.states[questionId] ?? 'not-started'
  const nextState: LearningState =
    kind === 'local-tests-passed' || kind === 'online-tests-passed' || kind === 'drill-passed'
      ? kind
      : currentState === 'local-tests-passed' ||
          currentState === 'online-tests-passed' ||
          currentState === 'drill-passed'
        ? currentState
        : kind === 'self-completed' || currentState === 'self-completed'
          ? 'self-completed'
          : kind === 'sample-passed' || currentState === 'sample-passed'
            ? 'sample-passed'
            : kind === 'needs-review'
              ? 'needs-review'
              : 'in-progress'
  const completed =
    kind === 'local-tests-passed' ||
    kind === 'online-tests-passed' ||
    kind === 'drill-passed' ||
    kind === 'self-completed'
      ? [...new Set([...progress.completed, questionId])]
      : progress.completed
  const recent = [
    { questionId, kind, at },
    ...progress.recent.filter((item) => item.questionId !== questionId || item.kind !== kind),
  ].slice(0, 30)
  const attempts =
    kind === 'run-attempted'
      ? { ...progress.attempts, [questionId]: (progress.attempts[questionId] ?? 0) + 1 }
      : progress.attempts
  return {
    ...progress,
    completed,
    events: { ...progress.events, [questionId]: [...previous, event].slice(-100) },
    states: { ...progress.states, [questionId]: nextState },
    recent,
    attempts,
    lastQuestion: questionId,
  }
}

export function toggle(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id]
}
export function done(p: Progress, id: string) {
  return (
    p.completed.includes(id) ||
    p.states[id] === 'local-tests-passed' ||
    p.states[id] === 'online-tests-passed' ||
    p.states[id] === 'drill-passed' ||
    p.states[id] === 'self-completed'
  )
}

export function stateLabel(state: LearningState | undefined): string {
  return (
    {
      'not-started': t('未开始', 'New'),
      'in-progress': t('练习中', 'In progress'),
      'self-completed': t('自行完成', 'Self-assessed'),
      'sample-passed': t('样例测试通过', 'Examples passed'),
      'local-tests-passed': t('本地测试通过', 'Local tests passed'),
      'online-tests-passed': t('在线测试通过', 'Online tests passed'),
      'drill-passed': t('补全正确', 'Solved'),
      'needs-review': t('需要复习', 'Needs review'),
    } as Record<LearningState, string>
  )[state ?? 'not-started']
}
