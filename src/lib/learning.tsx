import { createContext, useContext, useState, useRef, useCallback, useEffect, type ReactNode } from 'react'
import type { Progress } from '../types'
import { readProgress, saveProgress, KEY } from './storage'

type Learning = {
  progress: Progress
  update: (fn: (old: Progress) => Progress) => void
  replace: (next: Progress) => void
  backup: string | null
  warning: string
}
const Context = createContext<Learning | null>(null)
export function useLearning() {
  return useContext(Context)!
}

export function LearningProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(readProgress)
  const [progress, setProgress] = useState(initial.progress)
  const current = useRef(progress)
  const snapshot = useRef(initial.snapshot)
  const protectedStorage = useRef(initial.blocked)
  const [warning, setWarning] = useState(
    initial.blocked ? '无法读取原记录，已暂停写入。请在设置中备份或导入记录。' : '',
  )
  const update = useCallback((fn: (old: Progress) => Progress) => {
    const next = fn(current.current)
    if (next === current.current) return
    current.current = next
    setProgress(next)
    if (protectedStorage.current) return
    try {
      if (localStorage.getItem(KEY) !== snapshot.current) {
        protectedStorage.current = true
        setWarning('其他标签页已更新记录，已暂停写入。请先导出本页草稿，再刷新读取新记录。')
        return
      }
      snapshot.current = saveProgress(next)
      setWarning('')
    } catch {
      setWarning('本机存储空间不足或不可用。本次修改仅在当前页面有效，请立即导出。')
    }
  }, [])
  const replace = useCallback((next: Progress) => {
    snapshot.current = saveProgress(next)
    current.current = next
    protectedStorage.current = false
    setProgress(next)
    setWarning('')
  }, [])
  useEffect(() => {
    function external(e: StorageEvent) {
      if ((e.key === KEY || e.key === null) && e.newValue !== snapshot.current) {
        protectedStorage.current = true
        setWarning('其他标签页已更新记录，已暂停写入。请先导出本页草稿，再刷新读取新记录。')
      }
    }
    window.addEventListener('storage', external)
    return () => window.removeEventListener('storage', external)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = progress.theme
  }, [progress.theme])
  return (
    <Context.Provider value={{ progress, update, replace, warning, backup: initial.raw }}>
      {children}
    </Context.Provider>
  )
}
