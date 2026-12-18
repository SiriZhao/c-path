import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, Bookmark, Star, Search, History, ChevronRight } from 'lucide-react'
import { useLearning } from '../lib/learning'
import { stateLabel } from '../lib/storage'
import { practiceLink } from '../data'
import {
  tracks,
  preferred,
  trackFor,
  all,
  byKey,
  nameOf,
  complete,
  series,
  courseLink,
  nextItem,
  uniqueDone,
  type Item,
} from '../data/library'
import { chapterNumber, t } from '../i18n'
import { Tracks, AlgorithmLink } from './Tracks'

const PinnedPlan = lazy(() => import('./Plans').then(({ PinnedPlan }) => ({ default: PinnedPlan })))

function TopicSearch() {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== input.current && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  const placeholder = t('搜索题目或知识点', 'Search exercises and topics')
  return (
    <form
      role="search"
      className="search quick"
      onSubmit={(e) => {
        e.preventDefault()
        location.hash = '#/bank?q=' + encodeURIComponent(input.current!.value.trim())
      }}
    >
      <Search />
      <input ref={input} type="search" aria-label={placeholder} placeholder={placeholder} />
      <kbd>/</kbd>
    </form>
  )
}

export default function Home() {
  const { progress: p } = useLearning()
  const last = byKey.get(p.lastQuestion ?? '')
  const [track, setTrack] = useState(
    last && last.kind !== 'archive' ? last.track : (trackFor(p.currentChapter ?? '')?.id ?? 'c'),
  )
  const prev = last?.kind === 'archive' || last?.track !== track ? undefined : last
  const resume = prev && !complete(p, prev)
  const active = preferred(
    prev
      ? resume
        ? prev
        : (nextItem(p, prev) ?? prev)
      : (series(track).find((q) => !complete(p, q)) ?? series(track)[0]),
    p.algorithmLanguage,
  )
  const completed = uniqueDone(p)
  const recent = [...new Set(p.recent.map((event) => event.questionId))]
    .map((id) => byKey.get(id))
    .filter((q): q is Item => !!q)
    .slice(0, 4)
  const ratio = completed / all.length
  return (
    <div className="page desk">
      <div className="page-head">
        <h1>{t('学习台', 'Dashboard')}</h1>
        <TopicSearch />
      </div>
      <div className="desk-top">
        <section className="current">
          <div className="chapter-caption">
            <BookOpen />
            <select
              aria-label={t('切换学习路线', 'Switch path')}
              value={track}
              onChange={(e) => setTrack(e.target.value)}
            >
              {tracks.map((c) => (
                <option value={c.id} key={c.id}>
                  {nameOf(c.id)}
                </option>
              ))}
            </select>{' '}
            <span>/</span> {chapterNumber(Number(active.unit.split('-').at(-1)))}
          </div>
          <h2>
            {active.id === 'orig-hello-world' ? t('写下第一段 C 程序', 'Your first C program') : active.title}
          </h2>
          <p>
            {active.id === 'orig-hello-world'
              ? t(
                  '先运行示例，再改写问候语，看看输出有什么变化。',
                  'Run the example, then change the greeting and see what happens.',
                )
              : active.kind === 'read'
                ? t('补全代码，再读一读背后的原理。', 'Fill in the missing code, then see why it works.')
                : active.topics.join(' · ')}
          </p>
          <div className="actions">
            <a className="primary" href={practiceLink(active.id)}>
              {resume
                ? t('继续练习', 'Resume')
                : completed
                  ? t('练习下一题', 'Next exercise')
                  : t('开始练习', 'Start practicing')}
              <ArrowRight />
            </a>
            <a className="plain" href={courseLink(active.unit)}>
              {t('查看本章讲解', 'Read the lesson')}
            </a>
          </div>
        </section>
        <section className="panel desk-progress">
          <div className="heading">
            <h2>{t('学习进度', 'Your progress')}</h2>
            <a href="#/bank?state=done">
              {t('已完成', 'Solved')}
              <ChevronRight />
            </a>
          </div>
          <div className="overview">
            <div className="ring">
              <svg viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="44" />
                <circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray={ratio * 100 + ' 100'} />
              </svg>
              <b>{Math.floor(ratio * 100)}%</b>
            </div>
            <div>
              <span>{t('已完成练习', 'Exercises solved')}</span>
              <div className="total">
                <b>{completed}</b> / {all.length}
              </div>
            </div>
          </div>
          <div className="shortcuts">
            <a href="#/review">
              <Bookmark />
              {t('待复习', 'Review')}
              <b>{p.review.filter((id) => byKey.has(id)).length}</b>
            </a>
            <a href="#/review?tab=star">
              <Star />
              {t('收藏', 'Saved')}
              <b>{p.favorites.filter((id) => byKey.has(id)).length}</b>
            </a>
          </div>
        </section>
      </div>
      {p.plan && (
        <Suspense fallback={null}>
          <PinnedPlan />
        </Suspense>
      )}
      <AlgorithmLink />
      {!!recent.length && (
        <section className="recent-strip">
          <History />
          <b>{t('最近练习', 'Recent')}</b>
          {recent.map((q) => (
            <a key={q.id} title={stateLabel(p.states[q.id])} href={practiceLink(q.id)}>
              {nameOf(q.language)} · {q.title}
            </a>
          ))}
        </section>
      )}
      <Tracks />
    </div>
  )
}
