import { useLayoutEffect, useState, useRef, useCallback } from 'react'
import { useLearning } from '../lib/learning'
import { recordLearningEvent } from '../lib/storage'
import { t } from '../i18n'

export function useDraft(id: string, language: string, starter: string) {
  const { progress, update, warning } = useLearning()
  const [initial] = useState(() => progress.code[id] ?? starter)
  const code = useRef(initial)
  const [saved, setSaved] = useState(progress.code[id] !== undefined ? t('草稿已恢复', 'Draft restored') : '')
  const timer = useRef<number | undefined>(undefined)

  const flush = useCallback(() => {
    if (timer.current === undefined) return
    clearTimeout(timer.current)
    timer.current = undefined
    const source = code.current
    update((p) => recordLearningEvent({ ...p, code: { ...p.code, [id]: source } }, id, 'draft-saved'))
    setSaved(t('草稿已保存', 'Draft saved'))
  }, [id, update])
  useLayoutEffect(() => {
    update((p) =>
      recordLearningEvent(id.startsWith('dsa-') ? { ...p, algorithmLanguage: language } : p, id, 'opened'),
    )
    window.addEventListener('pagehide', flush)
    const hide = () => {
      if (document.hidden) flush()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', hide)
      flush()
    }
  }, [id, language, flush, update])
  function edit(source: string) {
    code.current = source
    setSaved(t('正在保存…', 'Saving…'))
    clearTimeout(timer.current)
    timer.current = window.setTimeout(flush, 350)
  }
  return { initial, code, flush, edit, save: warning ? t('未保存到本机', 'Not saved') : saved }
}
