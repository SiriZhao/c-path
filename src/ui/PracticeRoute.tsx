import { reloadPage } from '../lib/reload'
import { useEffect, useState, type ReactElement } from 'react'
import { loadItem, type Item } from '../data/library'
import { t } from '../i18n'

// Start both independent downloads at navigation time. The route is keyed
// by question ID, so pending imports cannot replace a newer workspace.
export default function Practice({ entry }: { entry: Item }) {
  const [content, setContent] = useState<ReactElement>()
  useEffect(() => {
    let active = true
    Promise.all([import('./Practice'), loadItem(entry)]).then(
      ([{ default: Workspace }, question]) => {
        if (active) setContent(<Workspace q={question} item={entry} />)
      },
      () => {
        if (active)
          setContent(
            <section role="alert" className="page">
              <h1>{t('练习暂时无法打开', 'Could not open this exercise')}</h1>
              <p>{t('请检查网络连接，再重新加载本题。', 'Check your connection and reload the exercise.')}</p>
              <button onClick={reloadPage}>{t('重新加载', 'Reload')}</button>
            </section>,
          )
      },
    )
    return () => {
      active = false
    }
  }, [entry])
  return (
    content ?? (
      <div className="page" role="status">
        {t('正在打开练习…', 'Opening exercise…')}
      </div>
    )
  )
}
