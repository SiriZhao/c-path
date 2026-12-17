import { useLayoutEffect, useState, useRef, useCallback } from 'react'
import type { Question, TestCase } from '../types'
import { executeLocalTests } from '../lib/comparator'
import { runCCode, type JudgeResult, type RuntimePhase } from '../lib/judge'
import { useLearning } from '../lib/learning'
import { recordLearningEvent } from '../lib/storage'

export type Mode = 'run' | 'samples' | 'local'
export type Attempt = {
  mode: Mode
  result: JudgeResult
  cases: TestCase[]
  batch?: Awaited<ReturnType<typeof executeLocalTests>>
}
const phaseText: Record<RuntimePhase, string> = {
  loading: '加载编译工具…',
  compiling: '编译中…',
  running: '运行中…',
}
export function usePractice(q: Question) {
  const { progress, update, warning } = useLearning()
  const [initial] = useState(() => progress.code[q.id] ?? q.starterCode)
  const code = useRef(initial)
  const [input, setInput] = useState(q.examples[0]?.input ?? '')
  const [saved, setSaved] = useState(progress.code[q.id] !== undefined ? '草稿已恢复' : '')
  const [phase, setPhase] = useState('')
  const [attempt, setAttempt] = useState<Attempt>()
  const [stale, setStale] = useState(false)
  const job = useRef<AbortController | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const flush = useCallback(() => {
    if (timer.current === undefined) return
    clearTimeout(timer.current)
    timer.current = undefined
    const source = code.current
    update((p) => recordLearningEvent({ ...p, code: { ...p.code, [q.id]: source } }, q.id, 'draft-saved'))
    setSaved('草稿已保存')
  }, [q.id, update])
  useLayoutEffect(() => {
    update((p) => recordLearningEvent(p, q.id, 'opened'))
    window.addEventListener('pagehide', flush)
    const hide = () => {
      if (document.hidden) flush()
    }
    document.addEventListener('visibilitychange', hide)
    return () => {
      job.current?.abort()
      job.current = null
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', hide)
      flush()
    }
  }, [q.id, flush, update])
  function edit(source: string) {
    code.current = source
    setStale(true)
    setSaved('正在保存…')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(flush, 350)
  }
  function changeInput(s: string) {
    setInput(s)
    if (attempt?.mode === 'run' || job.current) setStale(true)
  }
  async function run(mode: Mode) {
    if (job.current) return
    flush()
    const task = new AbortController()
    job.current = task
    const source = code.current
    const cases: TestCase[] =
      mode === 'samples'
        ? q.examples.map((s, i) => ({ id: 'sample-' + i, input: s.input, expectedOutput: s.output }))
        : mode === 'local'
          ? q.testCases
          : []
    setAttempt(undefined)
    setStale(false)
    setPhase('准备运行…')
    update((p) => recordLearningEvent(p, q.id, 'run-attempted', mode))
    let result: JudgeResult | undefined
    async function execute(stdin: string, index = 0) {
      const current = await runCCode(source, stdin, undefined, task.signal, (phase) => {
        if (job.current === task)
          setPhase((cases.length ? index + 1 + ' / ' + cases.length + ' · ' : '') + phaseText[phase])
      })
      result = current
      return current
    }
    try {
      const batch = mode !== 'run' ? await executeLocalTests(cases, execute) : undefined
      if (mode === 'run') await execute(input)
      if (job.current !== task || !result) return
      setAttempt({ mode, batch, result, cases })
      if (batch) {
        update((p) =>
          recordLearningEvent(
            p,
            q.id,
            batch.passed ? (mode === 'local' ? 'local-tests-passed' : 'sample-passed') : 'test-executed',
            mode,
          ),
        )
      }
    } catch (error) {
      if (job.current === task)
        setAttempt({
          mode,
          cases,
          result: {
            status: 'UNAVAILABLE',
            message: '运行器中断，请重试。',
            detail: String(error),
            durationMs: 0,
            exitCode: null,
            stderr: '',
            stdout: '',
            compileDiagnostics: '',
          },
        })
    } finally {
      if (job.current === task) {
        setPhase('')
        job.current = null
      }
    }
  }
  return {
    initial,
    edit,
    save: warning ? '未保存到本机' : saved,
    phase,
    attempt,
    run,
    cancel: () => job.current?.abort(),
    input,
    changeInput,
    stale,
  }
}
