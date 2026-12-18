import { trackAssetErrors, reloadPage } from './lib/reload'
import { Component, type ReactNode, lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Moon, Sun, CircleHelp, Settings, Menu, X } from 'lucide-react'
import { LearningProvider, useLearning } from './lib/learning'
import { byKey, trackFor, trackById, courseLink, local } from './data/library'
import { t, en, switchLanguage, repository } from './i18n'
import { Tracks } from './ui/Tracks'
import { Languages, ExternalLink } from 'lucide-react'
import Home from './ui/Home'
import Practice from './ui/PracticeRoute'
import './styles.css'
import './trail.css'
trackAssetErrors()
document.documentElement.lang = en ? 'en' : 'zh-CN'
const WebLab = lazy(() => import('./ui/WebLab'))
const Study = lazy(() => import('./ui/Study'))

const Plans = lazy(() => import('./ui/Plans'))
const Bank = lazy(() => import('./ui/Bank'))
const Course = lazy(() => import('./ui/Course'))
const Info = lazy(() => import('./ui/Info'))
const links = [
  ['', t('学习台', 'Dashboard')],
  ['courses', t('学习路径', 'Paths')],
  ['plans', t('计划', 'Plans')],
  ['algorithms', t('算法', 'Algorithms')],
  ['bank', t('题库', 'Practice')],
  ['review', t('复习', 'Review')],
]
class PageBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() {
    return { broken: true }
  }
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <section className="page" role="alert">
        <h1>{t('页面暂时无法打开', 'This page could not load')}</h1>
        <p>
          {t(
            '请检查网络连接，重新加载后会回到当前地址。',
            'Check your connection, then reload to return here.',
          )}
        </p>
        <div className="actions">
          <button onClick={reloadPage}>{t('重新加载', 'Reload')}</button>
          <a href="#/">{t('回到学习台', 'Back to dashboard')}</a>
        </div>
      </section>
    )
  }
}
function Missing() {
  return (
    <section className="page">
      <h1>{t('没有找到这个页面', 'Page not found')}</h1>
      <p>
        {t(
          '链接可能已失效，你的学习记录仍然保留。',
          'This link may be outdated. Your progress is still here.',
        )}
      </p>
      <a className="primary" href="#/bank">
        {t('在题库中查找', 'Browse exercises')}
      </a>
    </section>
  )
}

function App() {
  const [hash, setHash] = useState(location.hash)
  const [open, setOpen] = useState(false)
  const { progress, update, warning } = useLearning()
  const [path, search] = hash.replace(/^#\/?/, '').split('?')
  const [route, id] = path.split('/')
  const query = new URLSearchParams(search)
  const entry = byKey.get(id)
  const pathTrack = trackFor(id) ?? trackById.get(id)
  const activeTrack = route === 'algorithms' ? trackById.get('dsa') : pathTrack
  const activeUnit = activeTrack?.chapters.find((c) => c.id === id) ?? activeTrack?.chapters[0]
  const dark = progress.theme === 'dark'
  useLayoutEffect(() => {
    const changed = () => {
      setOpen(false)
      setHash(location.hash)
      window.scrollTo(0, 0)
      document.querySelector('main')?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', changed)
    // Navigation can finish between the initial render and subscription.
    // Reconcile once, leaving the bank's in-page replaceState updates alone.
    setHash(location.hash)
    return () => window.removeEventListener('hashchange', changed)
  }, [])
  useEffect(() => {
    document.title =
      'CodeTrail · ' +
      (activeUnit && route === 'courses'
        ? local(activeUnit.title)
        : (links.find(([key]) => key === route)?.[1] ??
          (route === 'settings'
            ? t('设置', 'Settings')
            : route === 'help'
              ? t('使用帮助', 'Help')
              : (entry?.title ?? t('未找到', 'Not found')))))
  }, [hash, route, entry, activeUnit])
  return (
    <>
      <header
        className="bar"
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false)
        }}
      >
        <div className="bar-inner">
          <a className="brand" href="#/" onClick={() => setOpen(false)}>
            <img src={import.meta.env.BASE_URL + 'icon.svg'} width="30" height="30" alt="" />
            CodeTrail
          </a>
          <nav aria-label={t('主导航', 'Main navigation')} className={open ? 'open' : ''}>
            {links.map(([name, title]) => (
              <a
                key={name}
                href={name === 'algorithms' && trackById.get('dsa') ? courseLink('dsa-1') : '#/' + name}
                onClick={() => setOpen(false)}
                aria-current={
                  (activeTrack?.id === 'dsa' ? 'algorithms' : route) === name ? 'page' : undefined
                }
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="utilities">
            <button className="locale" onClick={switchLanguage} title={t('Switch to English', '切换至中文')}>
              <Languages />
              {en ? '中文' : 'EN'}
            </button>
            <button
              aria-label={t('切换主题', 'Toggle theme')}
              title={dark ? t('浅色模式', 'Light mode') : t('深色模式', 'Dark mode')}
              onClick={() => update((p) => ({ ...p, theme: dark ? 'light' : 'dark' }))}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <a aria-label={t('使用帮助', 'Help')} title={t('使用帮助', 'Help')} href="#/help">
              <CircleHelp />
            </a>
            <a aria-label={t('设置', 'Settings')} title={t('设置', 'Settings')} href="#/settings">
              <Settings />
            </a>
            <button
              className="menu"
              aria-label={open ? t('关闭导航', 'Close navigation') : t('打开导航', 'Open navigation')}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      {warning && (
        <div className="warning" role="alert">
          {warning} <a href="#/settings">{t('打开设置', 'Open settings')}</a>
        </div>
      )}
      <main tabIndex={-1}>
        <PageBoundary key={route}>
          <Suspense
            fallback={
              <p className="page" role="status">
                {t('正在加载…', 'Loading…')}
              </p>
            }
          >
            {route === '' || route === 'dashboard' ? (
              <Home />
            ) : route === 'practice' && entry?.kind === 'web' ? (
              <WebLab key={entry.id} item={entry} />
            ) : route === 'practice' && entry?.kind === 'read' ? (
              <Study key={entry.id} id={entry.unit} drill={entry} />
            ) : route === 'practice' && entry ? (
              <Practice key={entry.id} entry={entry} />
            ) : route === 'courses' && !id ? (
              <Tracks page />
            ) : (route === 'courses' || route === 'algorithms') && activeTrack && activeUnit ? (
              activeTrack.id === 'c' ? (
                <Course key={activeUnit.id} id={activeUnit.id} />
              ) : (
                <Study key={activeUnit.id} id={activeUnit.id} />
              )
            ) : route === 'plans' ? (
              <Plans key={hash} id={id} language={query.get('language')} />
            ) : route === 'bank' || route === 'review' ? (
              <Bank key={hash} query={query} review={route === 'review'} />
            ) : route === 'settings' || route === 'help' ? (
              <Info settings={route === 'settings'} />
            ) : (
              <Missing />
            )}
          </Suspense>
        </PageBoundary>
      </main>
      {route !== 'practice' && (
        <footer className="page site-end">
          <span>CodeTrail · {t('码途', 'Learn by doing')}</span>
          <a href={repository}>
            GitHub <ExternalLink />
          </a>
        </footer>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <LearningProvider>
    <App />
  </LearningProvider>,
)
