import { Component, type ReactNode, lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Moon, Sun, CircleHelp, Settings, Menu, X } from 'lucide-react'
import { LearningProvider, useLearning } from './lib/learning'
import { byId } from './data'
import Home from './ui/Home'
import Practice from './ui/PracticeRoute'
import './styles.css'

const Bank = lazy(() => import('./ui/Bank'))
const Course = lazy(() => import('./ui/Course'))
const Info = lazy(() => import('./ui/Info'))
const links = [
  ['', '学习台'],
  ['courses', '学习路径'],
  ['bank', '题库'],
  ['review', '复习'],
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
        <h1>页面暂时无法打开</h1>
        <p>请检查网络连接，重新加载后会回到当前地址。</p>
        <div className="actions">
          <button onClick={() => location.reload()}>重新加载</button>
          <a href="#/">回到学习台</a>
        </div>
      </section>
    )
  }
}
function Missing() {
  return (
    <section className="page">
      <h1>没有找到这个页面</h1>
      <p>链接可能已失效，你的学习记录仍然保留。</p>
      <a className="primary" href="#/bank">
        在题库中查找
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
  const entry = byId.get(id)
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
      'C·Path · ' +
      (links.find(([key]) => key === route)?.[1] ??
        (route === 'settings' ? '设置' : route === 'help' ? '使用帮助' : (entry?.title ?? '未找到')))
  }, [hash, route, entry])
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
            C·Path
          </a>
          <nav aria-label="主导航" className={open ? 'open' : ''}>
            {links.map(([name, title]) => (
              <a
                key={name}
                href={'#/' + name}
                onClick={() => setOpen(false)}
                aria-current={route === name ? 'page' : undefined}
              >
                {title}
              </a>
            ))}
          </nav>
          <div className="utilities">
            <button
              aria-label="切换主题"
              title={dark ? '浅色模式' : '深色模式'}
              onClick={() => update((p) => ({ ...p, theme: dark ? 'light' : 'dark' }))}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            <a aria-label="使用帮助" title="使用帮助" href="#/help">
              <CircleHelp />
            </a>
            <a aria-label="设置" title="设置" href="#/settings">
              <Settings />
            </a>
            <button
              className="menu"
              aria-label={open ? '关闭导航' : '打开导航'}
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
          {warning} <a href="#/settings">打开设置</a>
        </div>
      )}
      <main tabIndex={-1}>
        <PageBoundary key={route}>
          <Suspense
            fallback={
              <p className="page" role="status">
                正在加载…
              </p>
            }
          >
            {route === '' || route === 'dashboard' ? (
              <Home />
            ) : route === 'practice' && entry ? (
              <Practice key={entry.id} entry={entry} />
            ) : route === 'courses' ? (
              <Course key={id} id={id} />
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
    </>
  )
}
createRoot(document.getElementById('root')!).render(
  <LearningProvider>
    <App />
  </LearningProvider>,
)
