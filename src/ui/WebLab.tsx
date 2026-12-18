import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Bookmark, CheckCheck, ChevronRight, Star } from 'lucide-react'
import { practiceLink } from '../data'
import { inPlan, nextPractice } from '../data/plans'
import { courseLink, local, nameOf, type Item } from '../data/library'
import { labs, type Check } from '../data/web'
import { useLearning } from '../lib/learning'
import { recordLearningEvent, toggle } from '../lib/storage'
import { t, difficulty } from '../i18n'
import { useDraft } from './useDraft'
import Editor from './Editor'
import WebPreview, { evaluate } from './WebPreview'
import './practice.css'

function Target({ rule }: { rule: Check }) {
  const { selector, test, expected } = rule
  const field =
    (
      {
        count: t('元素数量', 'count'),
        text: t('文字', 'text'),
        contains: t('文字包含', 'contains'),
      } as Record<string, string>
    )[test] ?? test
  return (
    <>
      <code>{selector}</code> · {field} → <code>{expected}</code>
    </>
  )
}

export default function WebLab({ item }: { item: Item }) {
  const q = labs.get(item.id)!
  const { progress, update } = useLearning()
  const draft = useDraft(q.id, item.language, q.starter)
  const [source, edit] = useState(draft.initial)
  const frame = useRef<HTMLIFrameElement>(null)
  const [ready, setReady] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  const [checking, setChecking] = useState(false)
  const [results, setResults] = useState<ReturnType<typeof evaluate>[]>()
  const [tab, setTab] = useState(0)
  const plan = inPlan(progress, item)
  const next = nextPractice(progress, item)
  const starred = progress.favorites.includes(q.id)
  const review = progress.review.includes(q.id)
  const failures = results?.filter((r) => !r.pass)
  const check = () => {
    draft.flush()
    setTab(2)
    setChecking(true)
  }
  // The preview needs a layout box before reading computed sizes on mobile.
  useLayoutEffect(() => {
    if (!checking || !ready) return
    const doc = frame.current!.contentDocument!
    const checks = q.checks.map((rule) => evaluate(doc, !!q.markup, rule))
    setResults(checks)
    setChecking(false)
    update((p) =>
      recordLearningEvent(
        recordLearningEvent(p, q.id, 'run-attempted', 'web'),
        q.id,
        checks.every((r) => r.pass) ? 'local-tests-passed' : 'test-executed',
        'web',
      ),
    )
  }, [checking, ready, q, update])
  return (
    <div className={'workspace web-lab tab-' + tab}>
      <div className="crumbs">
        <a href={plan?.url ?? courseLink(item.unit)}>
          <ArrowLeft />
          {plan ? t('计划 · 第 ' + (plan.index + 1) + ' 天', 'Plan · Day ' + (plan.index + 1)) : item.chapter}
        </a>
        <div className="actions">
          <button
            className="plain"
            aria-pressed={starred}
            onClick={() => update((p) => ({ ...p, favorites: toggle(p.favorites, q.id) }))}
          >
            <Star fill={starred ? 'currentColor' : 'none'} />
            {starred ? t('取消收藏', 'Unsave') : t('收藏', 'Save')}
          </button>
          <button
            className="plain"
            aria-pressed={review}
            onClick={() => update((p) => ({ ...p, review: toggle(p.review, q.id) }))}
          >
            <Bookmark fill={review ? 'currentColor' : 'none'} />
            {review ? t('移出复习', 'Remove') : t('标记复习', 'Review')}
          </button>
          {next && (
            <a className="next" href={practiceLink(next.id)}>
              {t('下一题', 'Next')}
              <ChevronRight />
            </a>
          )}
        </div>
      </div>
      <div className="mobile-tabs">
        {[t('题目', 'Problem'), t('代码', 'Code'), t('预览', 'Preview')].map((s, i) => (
          <button key={s} aria-pressed={tab === i} onClick={() => setTab(i)}>
            {s}
          </button>
        ))}
      </div>
      <div className="panes">
        <article className="problem panel">
          <span className="muted">
            CodeTrail · {nameOf(item.track)} · {t('网页实作', 'Web lab')}
          </span>
          <h1>{item.title}</h1>
          <div className="meta">
            <span className={'level l' + item.difficulty}>{difficulty(item.difficulty)}</span>
            <a href={courseLink(item.unit)}>{item.chapter}</a>
          </div>
          <p className="statement">{local(q.statement)}</p>
          {q.markup && (
            <>
              <h3>{t('页面结构', 'HTML')}</h3>
              <pre>{q.markup}</pre>
            </>
          )}
          <h3>{t('检查清单', 'Checklist')}</h3>
          <ul className="tasks">
            {q.checks.map((rule, i) => (
              <li key={i}>
                <Target rule={rule} />
              </li>
            ))}
          </ul>
          <details>
            <summary>{t('查看提示', 'Show hint')}</summary>
            <p>{local(q.hint)}</p>
          </details>
          <details>
            <summary>{t('查看题解', 'Show solution')}</summary>
            <p>{local(q.explanation)}</p>
            <pre className="reference-code">{q.solution}</pre>
          </details>
          <p className="engine-note">
            {t(
              '预览只在本页运行，支持常见 HTML 元素和 CSS。外部资源、脚本和表单提交已停用。',
              'The preview runs here in your browser. It supports common HTML elements and CSS, with external resources, scripts and form submission disabled.',
            )}
          </p>
        </article>
        <section className="work panel">
          <Editor
            language={item.language}
            variants={[]}
            initial={draft.initial}
            starter={q.starter}
            save={draft.save}
            run={check}
            onChange={(s) => {
              draft.edit(s)
              edit(s)
              setResults(undefined)
            }}
            download={async (s) => (await import('../lib/practicePack')).downloadLab(q, s)}
          />
          <div className="runbar">
            <button className="primary" disabled={!ready || checking} onClick={check}>
              <CheckCheck />
              {t('检查页面', 'Check page')}
            </button>
            <span role="status">
              {results && failures && (
                <strong className={failures.length ? 'failed' : 'passed'}>
                  {failures.length
                    ? t('还差 ' + failures.length + ' 项', failures.length + ' to fix')
                    : t('全部通过', 'All checks passed')}{' '}
                  · {results.length - failures.length}/{results.length}
                </strong>
              )}
            </span>
            <kbd>Ctrl ↵</kbd>
          </div>
          <div className="out">
            <h3>{t('实时预览', 'Live preview')}</h3>
            <WebPreview markup={q.markup} code={source} frame={frame} onReady={onReady} />
            {failures && (
              <div className="web-result">
                {failures.length ? (
                  <ul className="tasks">
                    {failures.map(({ actual, check }, i) => (
                      <li key={i}>
                        <Target rule={check} />
                        <span className="failed">
                          {t('当前值', 'Current')} ·{' '}
                          {actual ?? t('没有匹配的元素或属性', 'No matching element or attribute')}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  next && (
                    <a href={practiceLink(next.id)}>
                      {t('继续练习', 'Continue')} · {next.title}
                      <ArrowRight />
                    </a>
                  )
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
