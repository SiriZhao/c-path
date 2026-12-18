import { useDraft } from './useDraft'
import { useLayoutEffect, useState, useRef } from 'react'
import type { PracticeQuestion as Question, TestCase } from '../types'
import { executeLocalTests } from '../lib/comparator'
import { t } from '../i18n'
import { session } from '../lib/runtime/session'
import { provider } from '../lib/runtime/remote'
import type { JudgeResult, RuntimePhase } from '../lib/judge'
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
  loading: t('加载编译工具…', 'Loading runtime…'),
  compiling: t('编译中…', 'Compiling…'),
  running: t('运行中…', 'Running…'),
}
export function usePractice(q: Question, language: string) {
  const { update } = useLearning()
  const { initial, code, flush, edit: saveDraft, save } = useDraft(q.id, language, q.starterCode)
  const [input, setInput] = useState(q.examples[0]?.input ?? '')
  const [phase, setPhase] = useState('')
  const [attempt, setAttempt] = useState<Attempt>()
  const [stale, setStale] = useState(false)
  const job = useRef<AbortController | null>(null)
  useLayoutEffect(
    () => () => {
      job.current?.abort()
      job.current = null
    },
    [],
  )
  function edit(source: string) {
    setStale(true)
    saveDraft(source)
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
    setPhase(t('准备运行…', 'Preparing…'))
    update((p) => recordLearningEvent(p, q.id, 'run-attempted', mode))
    let result: JudgeResult | undefined
    let index = 0
    const runner = session(
      language,
      source,
      task.signal,
      (phase) => {
        if (job.current === task)
          setPhase((cases.length ? index + 1 + ' / ' + cases.length + ' · ' : '') + phaseText[phase])
      },
      cases.length ? cases.map((c) => c.input) : undefined,
    )
    async function execute(stdin: string, i = 0) {
      index = i
      const current = await runner.execute(stdin, index)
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
            batch.passed
              ? mode === 'local'
                ? provider(language)
                  ? 'online-tests-passed'
                  : 'local-tests-passed'
                : 'sample-passed'
              : 'test-executed',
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
            message: t('运行器中断，请重试。', 'The runner stopped. Try again.'),
            detail: String(error),
            durationMs: 0,
            exitCode: null,
            stderr: '',
            stdout: '',
            compileDiagnostics: '',
          },
        })
    } finally {
      runner.close()
      if (job.current === task) {
        setPhase('')
        job.current = null
      }
    }
  }
  return {
    initial,
    edit,
    save,
    phase,
    attempt,
    run,
    cancel: () => job.current?.abort(),
    input,
    changeInput,
    stale,
  }
}
