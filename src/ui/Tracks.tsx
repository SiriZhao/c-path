import { useState } from 'react'
import { ArrowUpRight, Network, CheckCircle2, BookOpen, ArrowRight, Search } from 'lucide-react'
import { useLearning } from '../lib/learning'
import {
  nameOf,
  courseLink,
  paths,
  languages,
  isWeb,
  local,
  series,
  complete,
  trackById,
  all,
  type Track,
} from '../data/library'
import { countText, t } from '../i18n'
import { provider } from '../lib/runtime/remote'
import icons from '../data/generated/logos.json'
const sets = [
  ['', t('全部', 'All')],
  ['systems', t('系统与后端', 'Systems & backend')],
  ['web', t('Web 与移动', 'Web & mobile')],
  ['data', t('数据与脚本', 'Data & scripting')],
  ['functional', t('函数式', 'Functional')],
]
const monograms: Record<string, string> = { vb: 'VB', pascal: 'Pa', cobol: 'CO', lisp: 'CL' }
export function Logo({ id }: { id: string }) {
  const logo = (icons as Record<string, { path: string; color: string }>)[id]
  return (
    <span className="language-logo" style={{ color: logo?.color ?? '#086556' }}>
      {logo ? (
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d={logo.path} fill="currentColor" />
        </svg>
      ) : id === 'dsa' ? (
        <Network />
      ) : (
        (monograms[id] ?? nameOf(id).slice(0, 2))
      )}
    </span>
  )
}
function Card({ track }: { track: Track }) {
  const { progress } = useLearning()
  const rows = series(track.id)
  const n = rows.filter((q) => complete(progress, q)).length
  const unit = track.chapters.find((c) => c.id === progress.currentChapter) ?? track.chapters[0]
  return (
    <article className="track-card panel">
      <div className="heading">
        <Logo id={track.id} />
        <h3>
          <a href={courseLink(unit.id)}>{track.name}</a>
        </h3>
        <ArrowUpRight />
      </div>
      <p>{local(track.summary)}</p>
      <div className="track-stats">
        <span>
          {track.chapters.length}
          {t(' 章', ' chapters')} · {countText(rows.length)}
        </span>
        <span className={provider(track.id) ? '' : 'in-browser'}>
          {provider(track.id)
            ? t('在线运行', 'Online')
            : isWeb(track.id)
              ? t('实时预览', 'Live preview')
              : t('浏览器运行', 'In browser')}
        </span>
      </div>
      {n > 0 && (
        <div className="track-progress">
          <progress value={n} max={rows.length} />
          {n === rows.length ? <CheckCircle2 /> : n + '/' + rows.length}
        </div>
      )}
    </article>
  )
}
export function AlgorithmLink() {
  const track = trackById.get('dsa')
  if (!track) return null
  return (
    <a className="algorithm-link" href={courseLink(track.chapters[0].id)}>
      <Network />
      <div>
        <b>{nameOf('dsa')}</b>
        <small>{local(track.summary)}</small>
      </div>
      <span>{countText(series('dsa').length)}</span>
      <ArrowRight />
    </a>
  )
}
export function Tracks({ page = false }: { page?: boolean }) {
  const [group, filter] = useState('')
  const [term, search] = useState('')
  const list = paths.filter(
    (c) =>
      (!group || c.group === group) &&
      [c.name, c.id, ...c.summary, ...c.chapters.flatMap((ch) => ch.title)]
        .join(' ')
        .toLowerCase()
        .includes(term.toLowerCase().trim()),
  )
  const Title = page ? 'h1' : 'h2'
  return (
    <section className={page ? 'page tracks' : 'tracks'}>
      <div className="heading">
        <Title>
          {page ? t('学习路径', 'Learning paths') : t('选择学习路径', 'Explore paths')}{' '}
          <small>
            {languages.length}
            {t(' 门语言', ' languages')} · HTML / CSS ·{' '}
            {t(all.length + ' 道独立练习', all.length + ' unique exercises')}
          </small>
        </Title>
        {page ? (
          <label className="search">
            <Search />
            <input
              type="search"
              aria-label={t('搜索语言或课程', 'Find a language or lesson')}
              placeholder={t('搜索语言或课程', 'Find a language or lesson')}
              value={term}
              onChange={(e) => search(e.target.value)}
            />
          </label>
        ) : (
          <a href="#/courses">
            <BookOpen />
            {t('全部路径', 'All paths')}
          </a>
        )}
      </div>
      {page && <AlgorithmLink />}
      <div className="chips">
        {sets
          .filter(([id]) => !id || paths.some((c) => c.group === id))
          .map(([id, name]) => (
            <button key={id} aria-pressed={group === id} onClick={() => filter(id)}>
              {name}
            </button>
          ))}
      </div>
      <div className="track-grid">
        {list.map((c) => (
          <Card key={c.id} track={c} />
        ))}
      </div>
      {!list.length && (
        <p className="empty">
          {t('没有匹配的路线。', 'No matching paths.')}
          <button
            onClick={() => {
              filter('')
              search('')
            }}
          >
            {t('清空筛选', 'Clear filters')}
          </button>
        </p>
      )}
    </section>
  )
}
