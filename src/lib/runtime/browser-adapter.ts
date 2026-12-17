import { Sandbox } from './bridge'
import type { CompilerAdapter, ExecutionLimits, ExecutionResult, OnProgress } from './types'

type Pending = {
  source: string
  input: string
  limits: ExecutionLimits
  progress?: OnProgress
  finish: (result: Omit<ExecutionResult, 'durationMs'>) => void
}

function failure(status: ExecutionResult['status'], detail?: string) {
  return { status, detail, stdout: '', stderr: '', exitCode: null, compileDiagnostics: '' }
}

const encoder = new TextEncoder()

// Exactly one request at a time per sandbox. All requests, even queued ones,
// have independently removable abort listeners. A failed sandbox is discarded
// before the next request is dispatched.
export class BrowserCompilerAdapter implements CompilerAdapter {
  readonly id = 'xcc-wasm-0.1.0'
  readonly available =
    typeof Worker !== 'undefined' &&
    typeof document !== 'undefined' &&
    typeof WebAssembly !== 'undefined' &&
    typeof MessageChannel !== 'undefined'
  private sandbox?: Sandbox
  private active?: Pending
  private readonly queue: Pending[] = []
  private timer?: number

  async execute(
    source: string,
    input: string,
    limits: ExecutionLimits,
    signal?: AbortSignal,
    progress?: OnProgress,
  ): Promise<ExecutionResult> {
    if (signal?.aborted) return { ...failure('CANCELLED'), durationMs: 0 }
    if (!this.available)
      return { ...failure('UNAVAILABLE', '浏览器需要支持 WebAssembly、Worker 和沙箱页面。'), durationMs: 0 }
    if (encoder.encode(source).length > 256_000)
      return { ...failure('RUNTIME_ERROR', '源代码超过 256 KB 限制。'), durationMs: 0 }
    if (encoder.encode(input).length > limits.maxInputBytes)
      return { ...failure('RUNTIME_ERROR', '输入超过限制。'), durationMs: 0 }
    if (this.queue.length >= 16)
      return { ...failure('UNAVAILABLE', '运行任务过多，请稍后重试。'), durationMs: 0 }
    const start = performance.now()
    return new Promise((resolve) => {
      const abort = () => {
        if (this.active === job) {
          this.stop()
          job.finish(failure('CANCELLED'))
        } else {
          const index = this.queue.indexOf(job)
          if (index >= 0) {
            this.queue.splice(index, 1)
            job.finish(failure('CANCELLED'))
          }
        }
      }
      const job: Pending = {
        source,
        input,
        limits,
        progress,
        finish: (result) => {
          signal?.removeEventListener('abort', abort)
          resolve({ ...result, durationMs: performance.now() - start })
          if (this.active === job) {
            clearTimeout(this.timer)
            this.active = undefined
            this.dispatch()
          }
        },
      }
      signal?.addEventListener('abort', abort, { once: true })
      this.queue.push(job)
      this.dispatch()
    })
  }

  dispose() {
    this.stop()
    for (const job of this.queue.splice(0)) job.finish(failure('CANCELLED'))
    this.active?.finish(failure('CANCELLED'))
  }

  private stop() {
    clearTimeout(this.timer)
    this.sandbox?.terminate()
    this.sandbox = undefined
  }

  private deadline(ms: number, failureResult: ReturnType<typeof failure>) {
    clearTimeout(this.timer)
    this.timer = window.setTimeout(() => {
      this.stop()
      this.active?.finish(failureResult)
    }, ms)
  }

  private compile(job: Pending) {
    this.deadline(Math.min(10_000, job.limits.compileTimeoutMs), failure('TIME_LIMIT_EXCEEDED', '编译超时。'))
    this.sandbox?.run(job.source, job.input, job.limits.maxOutputBytes)
    job.progress?.('compiling')
  }

  private dispatch() {
    if (this.active) return
    clearTimeout(this.timer)
    const job = this.queue.shift()
    if (!job) {
      if (this.sandbox) this.timer = window.setTimeout(() => this.stop(), 60_000)
      return
    }
    this.active = job
    try {
      if (this.sandbox) return this.compile(job)
      this.deadline(job.limits.compileTimeoutMs, failure('UNAVAILABLE', '加载编译器超时。'))
      const sandbox = new Sandbox((reply) => {
        if (this.sandbox !== sandbox) return
        const current = this.active
        if (reply.type === 'failed') {
          this.stop()
          current?.finish(failure('UNAVAILABLE', reply.detail))
        } else if (current) {
          if (reply.type === 'ready') this.compile(current)
          if (reply.type === 'running') {
            this.deadline(current.limits.timeoutMs, failure('TIME_LIMIT_EXCEEDED'))
            current.progress?.('running')
          }
          if (reply.type === 'done') {
            if (reply.result.status === 'OUTPUT_LIMIT_EXCEEDED') this.stop()
            current.finish(reply.result)
          }
        }
      })
      this.sandbox = sandbox
      job.progress?.('loading')
    } catch (error) {
      this.stop()
      job.finish(failure('UNAVAILABLE', String(error)))
    }
  }
}
