import { prepare } from './wasi'
import type { ExecutionResult } from './types'

async function load(file: string) {
  const res = await fetch(import.meta.env.BASE_URL + 'engines/0.10.3-v2/' + file)
  if (!res.ok || res.status === 204) throw Error(file + ' (HTTP ' + res.status + ' ' + res.statusText + ')')
  const bytes = await res.arrayBuffer()
  if (new DataView(bytes).getUint16(0) !== 0x1f8b) throw Error(file + ' · Invalid gzip data')
  return bytes
}
let execute: Awaited<ReturnType<typeof prepare>>
self.onmessage = async ({ data }) => {
  let phase: string = 'loading'
  const start = performance.now()
  const send = (result: Partial<ExecutionResult>) =>
    self.postMessage({
      result: {
        stdout: '',
        stderr: '',
        exitCode: null,
        compileDiagnostics: '',
        durationMs: performance.now() - start,
        ...result,
      },
    })
  try {
    if (data.source !== undefined)
      execute = await prepare(data.language, data.source, load, (p) => {
        phase = p
        self.postMessage({ phase: p })
      })
    phase = 'running'
    self.postMessage({ phase })
    const output = execute(data.input)
    // QuickJS may signal uncaught exceptions exclusively via stderr.
    const failed =
      output.exitCode !== 0 || (['javascript', 'typescript'].includes(data.language) && !!output.stderr)
    send({
      ...output,
      status: !failed
        ? 'OK'
        : /SyntaxError|syntax error|Parse error/i.test(output.stderr + output.stdout)
          ? 'COMPILATION_ERROR'
          : 'RUNTIME_ERROR',
    })
  } catch (e) {
    const detail = String(e).slice(0, 64000)
    send({
      status:
        e instanceof RangeError && e.message === 'Output limit'
          ? 'OUTPUT_LIMIT_EXCEEDED'
          : phase === 'running'
            ? 'RUNTIME_ERROR'
            : phase === 'compiling'
              ? 'COMPILATION_ERROR'
              : 'UNAVAILABLE',
      detail,
    })
  }
}
