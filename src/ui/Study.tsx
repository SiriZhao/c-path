import { reloadPage } from '../lib/reload'
import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Play,
  Star,
  Undo,
} from 'lucide-react'
import {
  pack,
  isWeb,
  groupFor,
  coding,
  preferred,
  trackFor,
  courseLink,
  local,
  complete,
  nameOf,
  bankFor,
  type Lesson,
  type Item,
} from '../data/library'
import { nextPractice, inPlan } from '../data/plans'
import { practiceLink, twoDigits } from '../data'
import { useLearning } from '../lib/learning'
import { recordLearningEvent, toggle } from '../lib/storage'
import { provider } from '../lib/runtime/remote'
import { session } from '../lib/runtime/session'
import { chapterNumber, t, countText } from '../i18n'
import { Logo } from './Tracks'
import WebPreview from './WebPreview'
import TraceLab, { type Trial } from './TraceLab'

function Drill({ q, lesson }: { q: Item; lesson: Lesson }) {
  const { progress: p, update } = useLearning()
  const drill = lesson.drill!
  const next = nextPractice(p, q)
  const plan = inPlan(p, q)
  const [choice, setChoice] = useState('')
  const [hint, showHint] = useState(false)
  const [reveal, showAnswer] = useState(false)
  const [feedback, setFeedback] = useState('')
  const correct = feedback === drill.answer
  const starred = p.favorites.includes(q.id)
  const review = p.review.includes(q.id)
  const options = [...drill.options]
  const offset = [...q.id].reduce((v, c) => (v * 31 + c.charCodeAt(0)) % 3, 0)
  options.push(...options.splice(0, offset))
  useEffect(() => {
    update((old) => recordLearningEvent(old, q.id, 'opened'))
  }, [update, q.id])
  function check() {
    setFeedback(choice)
    update((old) =>
      recordLearningEvent(
        recordLearningEvent(old, q.id, 'run-attempted', 'drill'),
        q.id,
        choice === drill.answer ? 'drill-passed' : 'test-executed',
      ),
    )
  }
  return (
    <div className="page narrow">
      <div className="drill-actions actions">
        <a href={courseLink(q.unit)}>
          <ArrowLeft />
          {q.topics[0]} · {t('本章讲解', 'Lesson')}
        </a>
        <button
          aria-pressed={starred}
          onClick={() => update((old) => ({ ...old, favorites: toggle(old.favorites, q.id) }))}
        >
          <Star fill={starred ? 'currentColor' : 'none'} />
          {t('收藏', 'Save')}
        </button>
        <button
          aria-pressed={review}
          onClick={() => update((old) => ({ ...old, review: toggle(old.review, q.id) }))}
        >
          <Bookmark />
          {review ? t('移出复习', 'Remove') : t('标记复习', 'Review')}
        </button>
      </div>
      {plan && (
        <a className="plan-return" href={plan.url}>
          <ArrowLeft />
          {plan.plan.title} · {t('第 ' + (plan.index + 1) + ' 天', 'Day ' + (plan.index + 1))}
        </a>
      )}
      <article className="panel drill">
        <span className="chapter-caption">
          {t('代码补全', 'Code completion')} · {chapterNumber(lesson.number)}
        </span>
        <h1>{q.title}</h1>
        {isWeb(q.track) ? (
          <>
            <p>{local(lesson.intro)}</p>
            {lesson.markup && <pre>{lesson.markup}</pre>}
          </>
        ) : (
          <p>
            {t('选择缺失的代码片段，使程序输出', 'Choose the missing code so the program prints')}{' '}
            <code>{lesson.expected}</code>
          </p>
        )}
        <pre>
          {drill.starter.split('___')[0]}
          <mark>{choice || '___'}</mark>
          {drill.starter.split('___')[1]}
        </pre>
        <div className="options">
          {options.map((s) => (
            <button
              aria-pressed={choice === s}
              key={s}
              onClick={() => {
                setChoice(s)
                setFeedback('')
              }}
            >
              <code>{s}</code>
            </button>
          ))}
        </div>
        <div className="actions">
          <button className="primary" disabled={!choice || correct} onClick={check}>
            {t('检查答案', 'Check answer')}
          </button>
          <button onClick={() => showHint(!hint)}>
            {hint ? t('收起提示', 'Hide hint') : t('查看提示', 'Show hint')}
          </button>
          <button className="plain" onClick={() => showAnswer(!reveal)}>
            {reveal ? t('收起题解', 'Hide solution') : t('查看题解', 'Show solution')}
          </button>
        </div>
        <div role="status">
          {feedback && (
            <strong className={correct ? 'passed' : 'failed'}>
              {correct ? t('补全正确', 'Correct') : t('再试一次', 'Try again')}
            </strong>
          )}
          {(hint || (feedback && !correct)) && <p>{local(isWeb(q.track) ? lesson.learn : lesson.intro)}</p>}
          {(correct || reveal) && (
            <>
              <p>
                <code>{drill.answer}</code> · {local(lesson.learn)}
              </p>
              <a href={courseLink(q.unit)}>
                <Play />
                {t('回到课程改写示例', 'Edit the example in the lesson')}
              </a>
            </>
          )}
        </div>
        {next && (
          <a className="primary" href={practiceLink(next.id)}>
            {t('下一题', 'Next')} · {next.title}
            <ArrowRight />
          </a>
        )}
      </article>
    </div>
  )
}

function Lab({ lesson }: { lesson: Lesson }) {
  const track = trackFor(lesson.id)!
  const lang = track.id === 'dsa' ? 'python' : track.id
  const { progress: p, update } = useLearning()
  const group = groupFor(lesson.id).map((q) => preferred(q, p.algorithmLanguage))
  const next = group.find((q) => !complete(p, q)) ?? group[0]
  const [trial, changeTrial] = useState<Trial>()
  const [code, edit] = useState(lesson.example)
  const [input, setInput] = useState(lesson.input ?? '')
  const [result, report] = useState('')
  const [busy, setBusy] = useState(false)
  const ref = useRef<AbortController | null>(null)
  useEffect(() => () => ref.current?.abort(), [])
  async function run() {
    if (busy) {
      ref.current?.abort()
      return
    }
    const task = new AbortController()
    ref.current = task
    setBusy(true)
    const runner = session(lang, code, task.signal, (phase) =>
      report(phase === 'loading' ? t('加载运行工具…', 'Loading runtime…') : t('正在运行…', 'Running…')),
    )
    try {
      const r = await runner.execute(input)
      report(
        r.status === 'OK'
          ? r.stdout || t('运行成功，无输出', 'Finished without output')
          : [r.message, r.detail, r.compileDiagnostics, r.stderr, r.stdout].filter(Boolean).join('\n'),
      )
    } catch (e) {
      report(String(e))
    } finally {
      runner.close()
      setBusy(false)
    }
  }
  return (
    <article className="panel lesson trail-lesson">
      <div className="chapter-caption">
        {chapterNumber(lesson.number)} · {nameOf(lang)} · {provider(lang) ?? t('浏览器运行', 'In browser')}
      </div>
      <h2>{local(lesson.title)}</h2>
      {trial ? (
        <p>
          {t(
            '拖动滑块观察这组数据的变化，或直接运行下方代码核对输出。',
            'Drag the slider to follow your data or run the code below to check the output.',
          )}
        </p>
      ) : (
        <p>{local(lesson.intro)}</p>
      )}
      {lesson.steps && code === (trial?.source ?? lesson.example) && (
        <TraceLab
          key={trial ? 'custom' : 'default'}
          steps={lesson.steps}
          number={lesson.number}
          example={lesson.example}
          trial={trial}
          busy={busy}
          onTrial={(next) => {
            edit(next.source)
            changeTrial(next)
            report('')
          }}
        />
      )}
      {lesson.markup && (
        <>
          <h3>HTML</h3>
          <pre>{lesson.markup}</pre>
          <h3>CSS</h3>
        </>
      )}
      <textarea
        className="demo"
        rows={Math.min(18, code.split('\n').length + 1)}
        value={code}
        spellCheck={false}
        aria-label={t('修改示例代码', 'Edit the example')}
        onChange={(e) => {
          edit(e.target.value)
          report('')
        }}
      />
      {lesson.input !== undefined && (
        <label>
          {t('输入', 'Input')}
          <input
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              report('')
            }}
          />
        </label>
      )}
      {isWeb(lang) && <WebPreview markup={lesson.markup ?? ''} code={code} />}
      <div className="actions">
        {!isWeb(lang) && (
          <button className="primary" onClick={run}>
            <Play />
            {busy ? t('停止', 'Stop') : t('运行示例', 'Run example')}
          </button>
        )}
        <button
          disabled={busy}
          onClick={() => {
            changeTrial(undefined)
            edit(lesson.example)
            setInput(lesson.input ?? '')
            report('')
          }}
        >
          <Undo />
          {t('还原示例', 'Reset example')}
        </button>
      </div>
      <div role="status">{result && <pre>{result}</pre>}</div>
      <h3>{trial ? t('回看原始示例', 'About the original example') : t('读懂这段代码', 'How it works')}</h3>
      {trial && <p>{local(lesson.intro)}</p>}
      <p>{local(lesson.learn)}</p>
      <div className="heading">
        <h3>{t('本章练习', 'Chapter exercises')}</h3>
        <a href={bankFor(next)}>
          {countText(group.length)}
          <ChevronRight />
        </a>
      </div>
      {track.id === 'dsa' && (
        <label className="dsa-language">
          {t('解题语言', 'Solution language')}
          <select
            value={group[0].language}
            onChange={(e) => {
              const language = e.target.value
              update((old) => ({ ...old, algorithmLanguage: language }))
            }}
          >
            {coding.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      )}
      {group.some((q) => q.key.startsWith('core-')) && (
        <p className="muted">
          {t(
            '通用题按编程基础的学习顺序编排，可以切换语言重做。补全、修复和实战题围绕当前语言设计。',
            'Shared problems build programming fundamentals. Try them in multiple languages. Completions, debugging exercises and mini projects are specific to this language.',
          )}
        </p>
      )}
      {group.map((q) => (
        <a className="lesson-item" key={q.id} href={practiceLink(q.id)}>
          <small>
            {q.kind === 'read'
              ? t('补全', 'Fill in')
              : q.kind === 'project'
                ? t('实战', 'Project')
                : q.kind === 'web'
                  ? t('网页', 'Web lab')
                  : q.kind === 'repair'
                    ? t('修复', 'Debug')
                    : q.key.startsWith('core-')
                      ? t('通用', 'Shared')
                      : t('编程', 'Code')}
          </small>
          {q.title}
          {complete(p, q) ? <CheckCircle2 /> : <ChevronRight />}
        </a>
      ))}
      <div className="actions lesson-end">
        <a className="primary" href={practiceLink(next.id)}>
          {t('练习', 'Practice')} · {next.title}
          <ArrowRight />
        </a>
        {track.chapters[lesson.number] && (
          <a href={courseLink(track.chapters[lesson.number].id)}>
            {t('下一章', 'Next chapter')}
            <ChevronRight />
          </a>
        )}
      </div>
    </article>
  )
}
export default function Study({ id, drill }: { id: string; drill?: Item }) {
  const track = trackFor(id)!
  const { update } = useLearning()
  const [lesson, set] = useState<Lesson>()
  const [error, fail] = useState(false)
  useEffect(() => {
    let active = true
    update((p) => (p.currentChapter === id ? p : { ...p, currentChapter: id }))
    pack(track.id).then(
      (data) => {
        const unit = data.chapters.find((ch) => ch.id === id)
        if (active) {
          if (unit) set(unit)
          else fail(true)
        }
      },
      () => {
        if (active) fail(true)
      },
    )
    return () => {
      active = false
    }
  }, [id, track.id, update])
  if (error)
    return (
      <p className="page" role="alert">
        {t('课程未能加载。', 'Lesson unavailable.')}{' '}
        <button onClick={reloadPage}>{t('重新加载', 'Reload')}</button>
      </p>
    )
  if (!lesson)
    return (
      <p className="page" role="status">
        {t('正在打开课程…', 'Opening lesson…')}
      </p>
    )
  if (drill) return <Drill q={drill} lesson={lesson} />
  return (
    <div className="page">
      <div className="page-head">
        <h1 className="course-title">
          <Logo id={track.id} />
          {nameOf(track.id)}
        </h1>
        <a href="#/courses">
          <BookOpen />
          {t('全部路径', 'All paths')}
        </a>
      </div>
      <div className="lesson-layout">
        <nav className="panel lesson-nav" aria-label={t('选择章节', 'Select chapter')}>
          {track.chapters.map((c) => (
            <a href={courseLink(c.id)} key={c.id} aria-current={id === c.id ? 'page' : undefined}>
              {twoDigits(c.number)}　{local(c.title)}
              <ChevronRight />
            </a>
          ))}
        </nav>
        <select
          className="lesson-select"
          aria-label={t('选择章节', 'Select chapter')}
          value={id}
          onChange={(e) => (location.hash = courseLink(e.target.value))}
        >
          {track.chapters.map((c) => (
            <option key={c.id} value={c.id}>
              {twoDigits(c.number)}　{local(c.title)}
            </option>
          ))}
        </select>
        <Lab lesson={lesson} />
      </div>
    </div>
  )
}
