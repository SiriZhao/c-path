import { useEffect, useRef } from 'react'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Search,
  Star,
  Bookmark,
  SquareTerminal,
  Variable,
  Split,
  Repeat2,
  Braces,
  CaseSensitive,
  Columns3,
  Grid2x2,
  TextCursor,
  MousePointer2,
  Boxes,
  FolderKanban,
  History,
} from 'lucide-react'
import {
  formal,
  chapters,
  inChapter,
  byId,
  twoDigits,
  chapterOf,
  lessonLink,
  practiceLink,
  bankLink,
  type Entry,
} from '../data'
import { useLearning } from '../lib/learning'
import { done, stateLabel } from '../lib/storage'
const chapterIcons = [
  SquareTerminal,
  Variable,
  Split,
  Repeat2,
  Braces,
  CaseSensitive,
  Columns3,
  Grid2x2,
  TextCursor,
  MousePointer2,
  Boxes,
  FolderKanban,
]
function TopicSearch() {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement !== input.current) {
        e.preventDefault()
        input.current?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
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
      <input aria-label="搜索题目或知识点" ref={input} type="search" placeholder="搜索题目或知识点" />
      <kbd>/</kbd>
    </form>
  )
}
export default function Home() {
  const { progress: p } = useLearning()
  const completed = formal.filter((q) => done(p, q.id)).length
  const prev = byId.get(p.lastQuestion || '')
  const resume = prev && prev.id.startsWith('orig-') && !done(p, prev.id)
  const start = prev ? formal.indexOf(prev) + 1 : 0
  const active = resume
    ? prev
    : ([...formal.slice(start), ...formal.slice(0, start)].find((q) => !done(p, q.id)) ?? formal[0])
  const chapter = chapterOf(active)!
  const recent = [...new Set(p.recent.map((a) => a.questionId))]
    .map((id) => byId.get(id))
    .filter((q): q is Entry => !!q)
    .slice(0, 4)
  const finished = completed === formal.length
  const ratio = completed / formal.length
  return (
    <div className="page">
      <div className="page-head">
        <h1>学习台</h1>
        <TopicSearch />
      </div>
      <div className="dashboard">
        <div>
          <section className="current">
            <div className="chapter-caption">
              <BookOpen />第 {twoDigits(chapter.number)} 章 <span>/</span> {chapter.title}
            </div>
            <h2>{active.title}</h2>
            <p>
              {active.id === 'orig-hello-world'
                ? '运行第一段 C 程序，试着改写屏幕上的问候语。'
                : active.topics.join(' · ')}
            </p>
            <div className="actions">
              <a className="primary" href={practiceLink(active.id)}>
                {resume ? '继续练习' : finished ? '重新练习' : completed ? '练习下一题' : '开始练习'}
                <ArrowRight />
              </a>
              <a className="plain" href={lessonLink(active)}>
                查看本章讲解
              </a>
            </div>
          </section>
          <section className="panel chapters">
            <div className="heading">
              <h2>章节练习</h2>
              <a href="#/bank">
                全部题目
                <ChevronRight />
              </a>
            </div>
            {chapters.map((c, i) => {
              const group = inChapter(c.title)
              const n = group.filter((q) => done(p, q.id)).length
              const Icon = chapterIcons[i] ?? BookOpen
              return (
                <a className="chapter-row" key={c.id} href={bankLink(c.title)}>
                  <span className={'chapter-icon tone-' + (i % 4)}>
                    <Icon />
                  </span>
                  <div className="row-title">
                    <strong>
                      {twoDigits(c.number)}　{c.title}
                    </strong>
                    <small>{c.topics.join(' · ')}</small>
                  </div>
                  <progress aria-label={c.title + '完成进度'} max={group.length} value={n} />
                  <span className="count">
                    {n} / {group.length}
                  </span>
                  <ChevronRight />
                </a>
              )
            })}
          </section>
        </div>
        <aside>
          <section className="panel">
            <h2>学习进度</h2>
            <div className="overview">
              <div className="ring">
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="44" />
                  <circle cx="50" cy="50" r="44" pathLength="100" strokeDasharray={ratio * 100 + ' 100'} />
                </svg>
                <b>{Math.floor(100 * ratio)}%</b>
              </div>
              <div>
                <span>已完成练习</span>
                <div className="total">
                  <b>{completed}</b> / {formal.length} 题
                </div>
              </div>
            </div>
            <div className="shortcuts">
              <a href="#/review">
                <Bookmark />
                待复习 <b>{p.review.filter((id) => byId.has(id)).length}</b>
              </a>
              <a href="#/review?tab=star">
                <Star />
                收藏 <b>{p.favorites.filter((id) => byId.has(id)).length}</b>
              </a>
            </div>
          </section>
          <section className="panel">
            <h2>按知识点练习</h2>
            <div className="topics">
              {[
                '输入输出',
                '条件',
                '循环',
                '函数',
                '数组',
                '字符串',
                '指针',
                '结构体',
                '递归',
                '排序',
                '动态内存',
                '查找',
              ].map((t) => (
                <a key={t} href={'#/bank?q=' + encodeURIComponent(t)}>
                  {t}
                </a>
              ))}
            </div>
          </section>
          <section className="panel">
            <h2>最近练习</h2>
            {recent.length ? (
              recent.map((q) => (
                <a className="recent" href={practiceLink(q.id)} key={q.id}>
                  <span>{q.title}</span>
                  <small>{stateLabel(p.states[q.id])}</small>
                </a>
              ))
            ) : (
              <div className="empty">
                <History />
                开始练习后，这里会显示最近打开的题目。
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
