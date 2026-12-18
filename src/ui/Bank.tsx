import { useEffect, useMemo, useState } from 'react'
import { Star, Search, ArrowRight, ChevronRight, ChevronLeft, CheckCircle2 } from 'lucide-react'
import { practiceLink } from '../data'
import {
  searchTerms,
  all,
  preferred,
  archived as archive,
  byKey,
  choices,
  series,
  tracks,
  local,
  nameOf,
  trackFor,
  trackById,
  type Item,
} from '../data/library'
import { t, levels, difficulty, countText } from '../i18n'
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
function Row({ q }: { q: Item }) {
  const { progress: p, update } = useLearning()
  const fav = p.favorites.includes(q.id)
  return (
    <div className="bank-row">
      <button
        className="open-question"
        aria-label={t('打开 ', 'Open ') + q.title}
        onClick={() => (location.hash = practiceLink(q.id))}
      >
        <div className="row-title">
          <strong>{q.title}</strong>
          <small>
            {q.kind === 'archive' || q.track === 'c'
              ? q.topics.join(' · ')
              : nameOf(q.language) +
                ' · ' +
                (q.kind === 'read'
                  ? t('代码补全', 'Complete the code')
                  : q.kind === 'project'
                    ? t('项目实战', 'Mini project')
                    : q.kind === 'web'
                      ? t('网页实作', 'Web lab')
                      : q.kind === 'repair'
                        ? t('修复代码', 'Debugging')
                        : t('编程', 'Coding'))}
          </small>
        </div>
        <span className="chapter-label">
          {q.track === 'c' ? q.chapter : nameOf(q.track) + ' · ' + q.chapter}
        </span>
        <span className={'level l' + q.difficulty}>{difficulty(q.difficulty)}</span>
        <span className={done(p, q.id) ? 'state passed' : 'state'}>
          {done(p, q.id) && <CheckCircle2 />}
          {stateLabel(p.states[q.id])}
        </span>
      </button>
      <button
        className="icon"
        aria-label={(fav ? t('取消收藏 ', 'Unsave ') : t('收藏 ', 'Save ')) + q.title}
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
  const initial = query.get('chapter') ?? ''
  const oldUnit = tracks[0].chapters.find((c) => c.title.includes(oldNames[initial] ?? initial))
  const firstUnit = query.get('unit') ?? oldUnit?.id ?? ''
  const firstTrack = trackFor(firstUnit)?.id ?? query.get('track') ?? ''
  const [track, setTrack] = useState(!archived && trackById.has(firstTrack) ? firstTrack : '')
  const [chapter, setChapter] = useState(archived ? initial : firstUnit)
  const units = track ? trackById.get(track)!.chapters : tracks.flatMap((c) => c.chapters)
  const [kind, setKind] = useState(query.get('kind') ?? '')
  const reviewList = (starred ? p.favorites : p.review)
    .map((id) => byKey.get(id))
    .filter((item): item is Item => !!item)
  const list = review ? reviewList : archived ? archive : track ? series(track) : all
  const names = [...new Set(archive.map((q) => q.chapter))]
  const [search, setSearch] = useState(query.get('q') || '')
  const [level, setLevel] = useState(query.get('level') || '')
  const [state, setState] = useState(query.get('state') || '')
  const [page, setPage] = useState(Math.max(0, Number.parseInt(query.get('page') || '0', 10) || 0))
  function filter(fn: (v: string) => void, v: string) {
    fn(v)
    setPage(0)
  }
  const terms = useMemo(() => searchTerms(search), [search])
  const matches = useMemo(
    () =>
      list.flatMap((row) => {
        const match = (q: Item) =>
          (!track || q.track === track) &&
          (!chapter || (archived ? q.chapter : q.unit) === chapter) &&
          (!level || q.difficulty === level) &&
          (!kind || q.kind === kind) &&
          terms(q) &&
          (!state ||
            (state === 'done'
              ? done(p, q.id)
              : state === 'todo'
                ? !done(p, q.id)
                : p.favorites.includes(q.id)))
        if (archived || review || (track && track !== 'dsa')) return match(row) ? [row] : []
        const variants = choices(row)
        if (state === 'todo' && variants.some((q) => done(p, q.id))) return []
        const target = preferred(row, p.algorithmLanguage)
        const item =
          variants.find((q) => done(p, q.id) && match(q)) ?? (match(target) ? target : variants.find(match))
        return item ? [item] : []
      }),
    [chapter, review, track, kind, terms, state, level, p, archived, list],
  )
  const pages = Math.ceil(matches.length / size)
  const index = Math.max(0, Math.min(page, pages - 1))
  useEffect(() => {
    const params = new URLSearchParams()
    if (archived) params.set('archive', '1')
    if (starred) params.set('tab', 'star')
    for (const [k, v] of Object.entries({
      track,
      kind,
      unit: archived ? '' : chapter,
      chapter: archived ? chapter : '',
      q: search,
      state,
      level,
      page: index ? String(index) : '',
    }))
      if (v) params.set(k, v)
    const hash = '#/' + (review ? 'review' : 'bank') + (params.size ? '?' + params : '')
    if (location.hash.split('?')[0] === hash.split('?')[0] && location.hash !== hash)
      history.replaceState(null, '', hash)
  }, [archived, starred, track, kind, chapter, search, state, level, index, review])
  function flip(n: number) {
    setPage(n)
    window.scrollTo(0, 0)
  }
  return (
    <div className="page">
      <div className="page-head">
        <h1>
          {review
            ? t('复习', 'Review')
            : archived
              ? t('来源资料档案', 'Source archive')
              : t('题库', 'Practice')}
          <small>{countText(list.length)}</small>
        </h1>
        {!review && (
          <a className="muted" href={archived ? '#/bank' : '#/bank?archive=1'}>
            {archived ? t('返回正式练习', 'Back to exercises') : t('查看来源档案', 'Source archive')}
            <ArrowRight />
          </a>
        )}
      </div>
      {archived && (
        <p className="notice">
          {t(
            '这些条目仅保留 C_PAT 的标题和来源信息，没有经核验的题面与测试，不计入正式练习。',
            'These C_PAT entries preserve original titles and sources. They have no verified statements or tests and do not count toward progress.',
          )}
        </p>
      )}
      {review && (
        <div className="tabs">
          <a aria-current={!starred ? 'page' : undefined} href="#/review">
            {t('待复习', 'To review')}
          </a>
          <a aria-current={starred ? 'page' : undefined} href="#/review?tab=star">
            {t('收藏', 'Saved')}
          </a>
        </div>
      )}
      <div className="filters">
        <label className="search">
          <Search />
          <input
            type="search"
            value={search}
            aria-label={t('搜索题号、标题或知识点', 'Search by ID, title or topic')}
            placeholder={t('搜索题号、标题或知识点', 'Search by ID, title or topic')}
            onChange={(e) => filter(setSearch, e.target.value)}
          />
        </label>
        {!archived && (
          <select
            aria-label={t('学习路线', 'Path')}
            value={track}
            onChange={(e) => {
              filter(setTrack, e.target.value)
              setChapter('')
            }}
          >
            <option value="">{t('全部路线', 'All paths')}</option>
            {tracks.map((c) => (
              <option key={c.id} value={c.id}>
                {nameOf(c.id)}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label={t('章节', 'Chapter')}
          value={chapter}
          onChange={(e) => filter(setChapter, e.target.value)}
        >
          <option value="">{t('全部章节', 'All chapters')}</option>
          {archived
            ? names.map((name) => <option key={name}>{name}</option>)
            : units.map((c) => (
                <option key={c.id} value={c.id}>
                  {!track && trackFor(c.id)?.id !== 'c' ? nameOf(trackFor(c.id)!.id) + ' · ' : ''}
                  {local(c.title)}
                </option>
              ))}
        </select>
        {!archived && (
          <select
            aria-label={t('题型', 'Format')}
            value={kind}
            onChange={(e) => filter(setKind, e.target.value)}
          >
            <option value="">{t('全部题型', 'All formats')}</option>
            <option value="code">{t('编程', 'Coding')}</option>
            <option value="project">{t('项目实战', 'Mini project')}</option>
            <option value="web">{t('网页实作', 'Web lab')}</option>
            <option value="repair">{t('修复代码', 'Debugging')}</option>
            <option value="read">{t('代码补全', 'Code completion')}</option>
          </select>
        )}
        {!archived && (
          <select
            aria-label={t('难度', 'Difficulty')}
            value={level}
            onChange={(e) => filter(setLevel, e.target.value)}
          >
            <option value="">{t('全部难度', 'All levels')}</option>
            {levels.map((d) => (
              <option key={d} value={d}>
                {difficulty(d)}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label={t('状态', 'Status')}
          value={state}
          onChange={(e) => filter(setState, e.target.value)}
        >
          <option value="">{t('全部状态', 'All statuses')}</option>
          <option value="todo">{t('未完成', 'Unsolved')}</option>
          <option value="done">{t('已完成', 'Solved')}</option>
          <option value="star">{t('已收藏', 'Saved')}</option>
        </select>
      </div>
      <section className="panel results">
        <div className="table-head">
          <span aria-live="polite">
            {t('题目', 'Exercise')} · {matches.length}
          </span>
          <span className="chapter-label">{t('章节', 'Chapter')}</span>
          <span>{t('难度', 'Difficulty')}</span>
          <span>{t('学习状态', 'Progress')}</span>
        </div>
        {matches.slice(index * size, index * size + size).map((q) => (
          <Row q={q} key={q.id} />
        ))}
        {!matches.length && (
          <div className="empty">
            {review && !reviewList.length ? (
              <>
                {starred
                  ? t('点击题目旁的星标即可收藏。', 'Click a star to save an exercise.')
                  : t(
                      '在练习中标记想再做一次的题目，它们会出现在这里。',
                      'Mark exercises for review and they will appear here.',
                    )}
                <a href="#/bank">
                  {t('去题库选题', 'Browse exercises')}
                  <ArrowRight />
                </a>
              </>
            ) : (
              <>
                {t('没有匹配的题目', 'No matching exercises')}
                <button
                  onClick={() => {
                    setChapter('')
                    setKind('')
                    setTrack('')
                    setLevel('')
                    setSearch('')
                    setState('')
                    setPage(0)
                  }}
                >
                  {t('清空筛选', 'Clear filters')}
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
            {t('上一页', 'Previous')}
          </button>
          {index + 1} / {pages}
          <button disabled={index === pages - 1} onClick={() => flip(index + 1)}>
            {t('下一页', 'Next')}
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  )
}
