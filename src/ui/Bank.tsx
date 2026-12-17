import { useEffect, useMemo, useState } from 'react'
import { Star, Search, ArrowRight, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react'
import { archive, chapters, formal, questions, practiceLink, type Entry } from '../data'
import { done, stateLabel, toggle } from '../lib/storage'
import { useLearning } from '../lib/learning'

const oldNames: Record<string, string> = {
  '计算机、程序与 C 语言': '第一段输出',
  '变量、运算符和表达式': '变量与表达式',
  条件判断与分支结构: '条件与分支',
  循环结构: '循环与模拟',
  循环控制与函数基础: '函数与递归',
  数据类型与字符处理: '字符与类型',
  数组: '一维数组',
  数组与数字处理: '一维数组',
  二维数组与综合练习: '矩阵与查找',
  结构体与自定义类型: '结构体与枚举',
}
const size = 20
const indexText = new Map(
  questions.map((q) => [
    q.id,
    [q.id, q.title, q.chapter, ...q.topics, ...(chapters.find((c) => c.title === q.chapter)?.topics || [])]
      .join(' ')
      .toLowerCase(),
  ]),
)
function Row({ q }: { q: Entry }) {
  const { progress: p, update } = useLearning()
  const fav = p.favorites.includes(q.id)
  return (
    <div className="bank-row">
      <button
        className="open-question"
        aria-label={'打开 ' + q.title}
        onClick={() => (location.hash = practiceLink(q.id))}
      >
        <div className="row-title">
          <strong>{q.title}</strong>
          <small>{q.topics.join(' · ')}</small>
        </div>
        <span className="chapter-label">{q.chapter}</span>
        <span className={'level l' + q.difficulty}>{q.difficulty}</span>
        <span className={done(p, q.id) ? 'state passed' : 'state'}>
          {done(p, q.id) && <CheckCircle2 />}
          {stateLabel(p.states[q.id])}
        </span>
      </button>
      <button
        className="icon"
        aria-label={(fav ? '取消收藏 ' : '收藏 ') + q.title}
        aria-pressed={fav}
        onClick={() => update((old) => ({ ...old, favorites: toggle(old.favorites, q.id) }))}
      >
        <Star fill={fav ? 'currentColor' : 'none'} />
      </button>
    </div>
  )
}

export default function Bank({ query, review }: { query: URLSearchParams; review: boolean }) {
  const { progress: p } = useLearning()
  const archived = !review && query.get('archive') === '1'
  const starred = review && query.get('tab') === 'star'
  const list = review
    ? questions.filter((q) => (starred ? p.favorites : p.review).includes(q.id))
    : archived
      ? archive
      : formal
  const names = archived || review ? [...new Set(list.map((q) => q.chapter))] : chapters.map((c) => c.title)
  const initial = query.get('chapter') || ''
  const [chapter, setChapter] = useState(names.includes(initial) ? initial : (oldNames[initial] ?? ''))
  const [search, setSearch] = useState(query.get('q') || '')
  const [level, setLevel] = useState(query.get('level') || '')
  const [state, setState] = useState(query.get('state') || '')
  const [page, setPage] = useState(Math.max(0, Number.parseInt(query.get('page') || '0', 10) || 0))
  function filter(fn: (v: string) => void, v: string) {
    fn(v)
    setPage(0)
  }
  const terms = useMemo(() => search.toLowerCase().trim().split(/\s+/), [search])
  const matches = useMemo(
    () =>
      list.filter((q) => {
        const text = indexText.get(q.id)!
        return (
          (!chapter || q.chapter === chapter) &&
          (!level || q.difficulty === level) &&
          terms.every((s) => text.includes(s)) &&
          (!state ||
            (state === 'done'
              ? done(p, q.id)
              : state === 'todo'
                ? !done(p, q.id)
                : p.favorites.includes(q.id)))
        )
      }),
    [list, chapter, terms, state, level, p],
  )
  const pages = Math.ceil(matches.length / size)
  const index = Math.max(0, Math.min(page, pages - 1))
  useEffect(() => {
    const params = new URLSearchParams()
    if (archived) params.set('archive', '1')
    if (starred) params.set('tab', 'star')
    for (const [k, v] of Object.entries({
      chapter,
      q: search,
      state,
      level,
      page: index ? String(index) : '',
    }))
      if (v) params.set(k, v)
    const hash = '#/' + (review ? 'review' : 'bank') + (params.size ? '?' + params : '')
    if (location.hash.split('?')[0] === hash.split('?')[0] && location.hash !== hash)
      history.replaceState(null, '', hash)
  }, [archived, starred, chapter, search, state, level, index, review])
  function flip(n: number) {
    setPage(n)
    window.scrollTo(0, 0)
  }
  return (
    <div className="page">
      <div className="page-head">
        <h1>
          {review ? '复习' : archived ? '来源资料档案' : '题库'}
          <small>{list.length} 道</small>
        </h1>
        {!review && (
          <a className="muted" href={archived ? '#/bank' : '#/bank?archive=1'}>
            {archived ? '返回正式练习' : '查看来源档案'}
            <ArrowRight />
          </a>
        )}
      </div>
      {archived && (
        <p className="notice">
          这些条目仅保留 C_PAT 的标题和来源信息，没有经核验的题面与测试，不计入正式练习。
        </p>
      )}
      {review && (
        <div className="tabs">
          <a aria-current={!starred ? 'page' : undefined} href="#/review">
            待复习
          </a>
          <a aria-current={starred ? 'page' : undefined} href="#/review?tab=star">
            收藏
          </a>
        </div>
      )}
      <div className="filters">
        <label className="search">
          <Search />
          <input
            type="search"
            value={search}
            aria-label="搜索题号、标题或知识点"
            placeholder="搜索题号、标题或知识点"
            onChange={(e) => filter(setSearch, e.target.value)}
          />
        </label>
        <select aria-label="章节" value={chapter} onChange={(e) => filter(setChapter, e.target.value)}>
          <option value="">全部章节</option>
          {names.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        {!archived && (
          <select aria-label="难度" value={level} onChange={(e) => filter(setLevel, e.target.value)}>
            <option value="">全部难度</option>
            {['入门', '基础', '进阶', '挑战'].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        )}
        <select aria-label="状态" value={state} onChange={(e) => filter(setState, e.target.value)}>
          <option value="">全部状态</option>
          <option value="todo">未完成</option>
          <option value="done">已完成</option>
          <option value="star">已收藏</option>
        </select>
      </div>
      <section className="panel results">
        <div className="table-head">
          <span aria-live="polite">题目 · {matches.length}</span>
          <span className="chapter-label">章节</span>
          <span>难度</span>
          <span>学习状态</span>
        </div>
        {matches.slice(index * size, index * size + size).map((q) => (
          <Row q={q} key={q.id} />
        ))}
        {!matches.length && (
          <div className="empty">
            {review && !list.length ? (
              <>
                {starred ? '点击题目旁的星标即可收藏。' : '在练习中标记想再做一次的题目，它们会出现在这里。'}
                <a href="#/bank">
                  去题库选题
                  <ArrowRight />
                </a>
              </>
            ) : (
              <>
                没有匹配的题目
                <button
                  onClick={() => {
                    setChapter('')
                    setLevel('')
                    setSearch('')
                    setState('')
                    setPage(0)
                  }}
                >
                  清空筛选
                </button>
              </>
            )}
          </div>
        )}
      </section>
      {pages > 1 && (
        <div className="pager">
          <button disabled={!index} onClick={() => flip(index - 1)}>
            <ChevronLeft />
            上一页
          </button>
          {index + 1} / {pages}
          <button disabled={index === pages - 1} onClick={() => flip(index + 1)}>
            下一页
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  )
}
