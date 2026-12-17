import { describe, expect, it } from 'vitest'
import { explainResult, runCCode } from './judge'
import type { ExecutionResult } from './runtime/types'

const compiled: ExecutionResult = {
  status: 'OK',
  durationMs: 0,
  exitCode: 0,
  stdout: '',
  stderr: '',
  compileDiagnostics: '',
}

describe('judge boundary', () => {
  it('fails closed when no trusted compiler is configured', async () => {
    const result = await runCCode('int main(void) { return 0; }', '')
    expect(result.status).toBe('UNAVAILABLE')
    expect(result.message).toContain('不可用')
    expect(result.exitCode).toBeNull()
  })

  it('returns cancellation without even starting initialization for a stopped run', async () => {
    const stopped = new AbortController()
    stopped.abort()
    const result = await runCCode('int main(void) { for (;;) {} }', '', undefined, stopped.signal)
    expect(result).toMatchObject({ status: 'CANCELLED', exitCode: null, durationMs: 0 })
  })

  it('keeps the original compiler output and locates the first error past warnings', () => {
    const diagnostic = "main.c(4): warning: divide by 0\nmain.c(7): `;' expected\n"
    const result = explainResult({ ...compiled, status: 'COMPILATION_ERROR', compileDiagnostics: diagnostic })
    expect(result.line).toBe(7)
    expect(result.message).toContain('分号')
    expect(result.compileDiagnostics).toBe(diagnostic)
  })

  it('does not invent an error from program stderr', () => {
    const result = explainResult({ ...compiled, stderr: "main.c(99): `;' expected" })
    expect(result.status).toBe('OK')
    expect(result.line).toBeUndefined()
    expect(result.message).toContain('正常')
  })

  it('locates the runtime failure independently of compilation warnings', () => {
    const result = explainResult({
      ...compiled,
      status: 'RUNTIME_ERROR',
      exitCode: null,
      compileDiagnostics: 'main.c(2): warning: uninitialized',
      detail: 'array index out of bounds: index 8, size 8 (main.c, line 9)',
    })
    expect(result.line).toBe(9)
    expect(result.message).toContain('n - 1')
  })
})
