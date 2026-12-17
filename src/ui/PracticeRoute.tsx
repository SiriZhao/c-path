import { useEffect, useState, type ReactElement } from 'react'
import { loadQuestion, type Entry } from '../data'

// Start both independent downloads at navigation time. The route is keyed
// by question ID, so pending imports cannot replace a newer workspace.
export default function Practice({ entry }: { entry: Entry }) {
  const [content, setContent] = useState<ReactElement>()
  useEffect(() => {
    let active = true
    Promise.all([import('./Practice'), loadQuestion(entry)]).then(
      ([{ default: Workspace }, question]) => {
        if (active) setContent(<Workspace q={question} />)
      },
      () => {
        if (active)
          setContent(
            <section role="alert" className="page">
              <h1>练习暂时无法打开</h1>
              <p>请检查网络连接，再重新加载本题。</p>
              <button onClick={() => location.reload()}>重新加载</button>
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
        正在打开练习…
      </div>
    )
  )
}
