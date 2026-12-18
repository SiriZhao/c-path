import { t } from '../../i18n'
import type { JudgeResult } from '../judge'
import type { ExecutionResult, ExecutionStatus, OnProgress } from './types'
import { runRemote, provider, availableProviders } from './remote'

export type Executor = (input: string, index?: number) => Promise<JudgeResult>
const messages: Record<ExecutionStatus, string> = {
  UNAVAILABLE: t(
    '无法加载运行工具，请检查网络后重试。',
    'Could not load the runner. Check your connection and try again.',
  ),
  OK: t('运行成功', 'Finished'),
  COMPILATION_ERROR: t('请检查第一条编译错误。', 'Start with the first compiler error.'),
  RUNTIME_ERROR: t('程序执行出错。', 'The program stopped with an error.'),
  CANCELLED: t('已停止。', 'Stopped.'),
  TIME_LIMIT_EXCEEDED: t(
    '运行超时。检查循环和递归的结束条件。',
    'Time limit reached. Check where loops and recursive calls stop.',
  ),
  OUTPUT_LIMIT_EXCEEDED: t('输出超过 64,000 字节。', 'Output exceeded 64,000 bytes.'),
}
function judge(result: ExecutionResult): JudgeResult {
  return { ...result, message: messages[result.status] }
}
export function failure(status: ExecutionStatus, detail?: string): JudgeResult {
  return judge({
    status,
    detail,
    exitCode: null,
    durationMs: 0,
    compileDiagnostics: '',
    stdout: '',
    stderr: '',
  })
}

// Each batch shares a compiled module. Every input gets a fresh WASI instance and filesystem.
export function session(
  language: string,
  source: string,
  signal: AbortSignal,
  progress: OnProgress,
  inputs?: string[],
) {
  let worker: Worker | undefined
  let online: Promise<ExecutionResult> | undefined
  const service = provider(language)
  function unavailable(detail?: string): JudgeResult {
    const fallback = availableProviders(language).find((host) => host !== service)
    const message =
      t(
        service + ' 暂时无法完成这次运行。请稍后重试。',
        service + ' could not complete this run. Try again in a moment.',
      ) +
      (fallback
        ? t('也可以在设置中改用 ' + fallback + '。', ' You can also switch to ' + fallback + ' in Settings.')
        : '')
    return { ...failure('UNAVAILABLE', detail), message }
  }
  const close = () => {
    worker?.terminate()
    worker = undefined
  }
  const execute: Executor = async (input, index = 0) => {
    if (signal.aborted) return failure('CANCELLED')
    const bytes = (s: string) => new TextEncoder().encode(s).length
    if (language !== 'c' && (bytes(source) > 262144 || bytes(input) > 16384))
      return failure(
        'RUNTIME_ERROR',
        t('代码上限 256 KiB，输入上限 16 KiB。', 'Limit code to 256 KiB and input to 16 KiB.'),
      )
    if (language === 'c') {
      const { runCCode } = await import('../judge')
      return runCCode(source, input, undefined, signal, progress)
    }
    if (service) {
      if (!online) {
        if (
          !window.confirm(
            t(
              '本次将把代码和输入发送到 ' + service + ' 运行。该服务可能保存提交。继续吗？',
              'Send this code and input to ' + service + ' for this run? The service may retain submissions.',
            ),
          )
        )
          return failure('CANCELLED')
        progress('compiling')
        online = runRemote(
          language,
          source,
          inputs ? inputs.map((s) => s.replace(/\r?\n$/, '')).join('\n') + '\n' : input,
          signal,
          service,
        )
      }
      try {
        const result = await online
        if (result.status === 'UNAVAILABLE')
          return unavailable(result.detail || result.compileDiagnostics || result.stderr)
        if (!inputs || result.status !== 'OK') return judge(result)
        const lines = result.stdout.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n')
        // Extra lines must remain visible to the comparator.
        const out =
          index === inputs.length - 1
            ? lines.slice(index).join('\n') + (lines.length > inputs.length ? '\n' : '')
            : (lines[index] ?? '')
        return judge({ ...result, stdout: out })
      } catch (e) {
        return signal.aborted
          ? failure('CANCELLED')
          : unavailable(
              e instanceof Error && e.name === 'AbortError'
                ? t('等待服务响应超过 45 秒。', 'The service did not respond within 45 seconds.')
                : String(e),
            )
      }
    }
    return new Promise<JudgeResult>((resolve) => {
      const first = !worker
      worker ??= new Worker(new URL('./engine.worker.ts', import.meta.url), { type: 'module' })
      let timer: number
      const finish = (r: JudgeResult) => {
        clearTimeout(timer)
        signal.removeEventListener('abort', cancel)
        if (r.status !== 'OK') close()
        resolve(r)
      }
      const cancel = () => finish(failure('CANCELLED'))
      signal.addEventListener('abort', cancel, { once: true })
      function deadline(ms: number, status: ExecutionStatus) {
        clearTimeout(timer)
        timer = window.setTimeout(() => finish(failure(status)), ms)
      }
      deadline(90000, 'UNAVAILABLE')
      worker.onerror = (e) => finish(failure('UNAVAILABLE', e.message))
      worker.onmessage = ({ data }) => {
        if (data.result) finish(judge(data.result))
        else {
          progress(data.phase)
          if (data.phase === 'running') deadline(4000, 'TIME_LIMIT_EXCEEDED')
          if (data.phase === 'compiling') deadline(45000, 'TIME_LIMIT_EXCEEDED')
        }
      }
      progress(first ? 'loading' : 'running')
      worker.postMessage({ language, source: first ? source : undefined, input })
    })
  }
  return { execute, close }
}
