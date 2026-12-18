import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bug,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Circle,
  Code2,
  Database,
  Flag,
  Map as MapIcon,
  Network,
  Waypoints,
  PanelsTopLeft,
  Hammer,
} from 'lucide-react'
import { useLearning } from '../lib/learning'
import { practiceLink, twoDigits } from '../data'
import { complete, courseLink, nameOf } from '../data/library'
import { getPlan, planLink, plans } from '../data/plans'
import { countText, t } from '../i18n'
import './plans.css'

const icons = [Flag, Code2, Bug, Database, Hammer, PanelsTopLeft, Waypoints, Network]
const dayText = (n: number) => t('第 ' + n + ' 天', 'Day ' + n)
const lengthText = (n: number) => t(n + ' 天', n + ' days')
const doneText = (n: number, total: number) =>
  t('已完成 ' + n + ' / ' + total, n + ' of ' + total + ' solved')

export function PinnedPlan() {
  const { progress: p } = useLearning()
  const active = getPlan(p)
  if (!active) return null
  const { url, plan, rows, next, remaining, name } = active
  return (
    <section className="panel pinned">
      <a href={url}>
        <CalendarDays />
        <strong>{plan.title}</strong>
        <ChevronRight />
      </a>
      <span>
        {name} · {doneText(rows.length - remaining, rows.length)}
      </span>
      {next ? (
        <a className="pin-next" href={practiceLink(next.id)}>
          {t('继续计划', 'Continue plan')}
          <ArrowRight />
        </a>
      ) : (
        <b className="passed">
          <CheckCircle2 />
          {t('已完成', 'Completed')}
        </b>
      )}
    </section>
  )
}

function Catalog() {
  const { progress: p } = useLearning()
  return (
    <div className="page plans">
      <div className="page-head">
        <h1>{t('学习计划', 'Study plans')}</h1>
        <a href="#/courses">
          <BookOpen />
          {t('全部路径', 'All paths')}
        </a>
      </div>
      <p className="plans-intro">
        {t(
          '选一个目标，按自己的节奏练习。以前做过的题会自动记入进度。',
          'Pick a goal and set your own pace. Exercises you have already solved count toward each plan.',
        )}
      </p>
      <div className="plan-grid">
        {plans.map((plan, i) => {
          const active = p.plan?.id === plan.id
          const { rows, days, remaining, url, name } = getPlan(
            p,
            plan.id,
            active ? p.plan?.language : (p.algorithmLanguage ?? 'python'),
          )!
          const Icon = icons[i]
          return (
            <article key={plan.id} className={'panel plan-tile' + (active ? ' selected' : '')}>
              <div className="heading">
                <span className="plan-icon">
                  <Icon />
                </span>
                <span className="plan-level">{active ? t('当前计划', 'Current plan') : plan.level}</span>
              </div>
              <h2>
                <a href={url}>
                  {plan.title}
                  <ArrowRight />
                </a>
              </h2>
              <p>{plan.intro}</p>
              <div className="plan-counts">
                <span>
                  {lengthText(days.length)} · {countText(rows.length)}
                </span>
                <span>
                  {active || plan.languages.length === 1
                    ? name
                    : plan.id === 'web'
                      ? 'HTML / CSS'
                      : t(plan.languages.length + ' 门语言可选', plan.languages.length + ' languages')}
                </span>
              </div>
              {remaining < rows.length && (
                <div className="track-progress">
                  <progress value={rows.length - remaining} max={rows.length} aria-label={plan.title} />
                  {rows.length - remaining}/{rows.length}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default function Plans({ id, language }: { id?: string; language: string | null }) {
  const { progress: p, update } = useLearning()
  if (!id || id === '') return <Catalog />
  const data = getPlan(
    p,
    id,
    language ?? (p.plan?.id === id ? p.plan.language : (p.algorithmLanguage ?? 'python')),
  )
  if (!data) return <Catalog />
  const { plan, lang, days, rows, next, remaining, name } = data
  const active = p.plan?.id === id && p.plan.language === lang
  const day = days.findIndex((d) => d.rows.includes(next))
  function start() {
    update((old) => ({
      ...old,
      plan: { id: plan.id, language: lang },
      ...(['interview', 'deep-dive'].includes(plan.id) ? { algorithmLanguage: lang } : {}),
    }))
    if (next) location.hash = practiceLink(next.id)
  }
  return (
    <div className="page plans">
      <div className="page-head">
        <a href="#/plans">
          <ArrowLeft />
          {t('所有计划', 'All plans')}
        </a>
        {active && (
          <button className="plain" onClick={() => update((old) => ({ ...old, plan: undefined }))}>
            {t('从学习台移除', 'Unpin from dashboard')}
          </button>
        )}
      </div>
      <div className="plan-layout">
        <section className="panel plan-info">
          <div className="chapter-caption">
            <MapIcon /> {plan.level} · {lengthText(days.length)} · {countText(rows.length)}
          </div>
          <h1>{plan.title}</h1>
          <p>{plan.intro}</p>
          {plan.languages.length > 1 ? (
            <label>
              {t('练习语言', 'Practice language')}
              <select
                value={lang}
                onChange={(e) => {
                  location.hash = planLink(id, e.target.value)
                }}
              >
                {plan.languages.map((l) => (
                  <option key={l} value={l}>
                    {nameOf(l)}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <b>{name}</b>
          )}
          <progress
            aria-label={t('计划进度', 'Plan progress')}
            value={rows.length - remaining}
            max={rows.length}
          />
          <small>{doneText(rows.length - remaining, rows.length)}</small>
          {next ? (
            <button className="primary" onClick={start}>
              {active ? t('继续计划', 'Continue plan') : t('开始计划', 'Start plan')}
              <ArrowRight />
            </button>
          ) : (
            <strong className="passed">
              <CheckCircle2 />
              {t('计划已完成', 'Plan complete')}
            </strong>
          )}
          {next && (
            <small>
              {active
                ? dayText(day + 1) + ' · ' + next.title
                : t(
                    '开始后，学习台会显示这个计划。切换计划会保留做题记录。',
                    'Starting pins this plan to your dashboard. Switching plans keeps your previous work.',
                  )}
            </small>
          )}
        </section>
        <div className="days">
          {days.map(({ goal, rows: items }, i) => {
            const finished = items.every((q) => complete(p, q))
            const lessons = [...new Map(items.map((q) => [q.unit, q.chapter])).entries()]
            return (
              <section className={'panel plan-day' + (i === day ? ' today' : '')} key={i}>
                <div className="day-title">
                  <span>{t('第 ' + twoDigits(i + 1) + ' 天', 'Day ' + twoDigits(i + 1))}</span>
                  <h2>{goal}</h2>
                  {finished && <CheckCircle2 className="passed" aria-label={t('已完成', 'Completed')} />}
                </div>
                <div className="reading-list">
                  {lessons.map(([unit, title]) => (
                    <a href={courseLink(unit)} key={unit}>
                      <BookOpen />
                      {title}
                    </a>
                  ))}
                </div>
                {items.map((q) => (
                  <a
                    key={q.id}
                    className="day-task"
                    href={practiceLink(q.id)}
                    onClick={() => update((old) => ({ ...old, plan: { id: plan.id, language: lang } }))}
                  >
                    {complete(p, q) ? (
                      <CheckCircle2 className="passed" aria-label={t('已完成', 'Solved')} />
                    ) : (
                      <Circle />
                    )}
                    <span>{q.title}</span>
                    <small>
                      {q.kind === 'read'
                        ? t('补全', 'Fill in')
                        : q.kind === 'project'
                          ? t('实战', 'Project')
                          : q.kind === 'web'
                            ? t('网页', 'Web lab')
                            : q.kind === 'repair'
                              ? t('修复', 'Debug')
                              : t('编程', 'Code')}
                    </small>
                    <ChevronRight />
                  </a>
                ))}
              </section>
            )
          })}
        </div>
      </div>
    </div>
  )
}
