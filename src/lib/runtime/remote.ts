import type { ExecutionResult, ExecutionStatus } from './types'

// These maps also define which editors require an explicit one-run opt-in.
const judge0: Record<string, number> = {
  java: 91,
  go: 107,
  rust: 108,
  csharp: 51,
  swift: 83,
  bash: 46,
  lua: 64,
  r: 99,
  scala: 112,
  haskell: 61,
  perl: 85,
  elixir: 57,
  ocaml: 65,
  groovy: 88,
  kotlin: 111,
  dart: 90,
  objc: 79,
  fsharp: 87,
  octave: 66,
  clojure: 86,
  fortran: 59,
  vb: 84,
  pascal: 67,
  d: 56,
  erlang: 58,
  lisp: 55,
  cobol: 77,
}
const wandbox: Record<string, string> = {
  pascal: 'Pascal',
  d: 'D',
  erlang: 'Erlang',
  lisp: 'Lisp',
  zig: 'Zig',
  nim: 'Nim',
  java: 'Java',
  go: 'Go',
  rust: 'Rust',
  csharp: 'C#',
  swift: 'Swift',
  bash: 'Bash script',
  lua: 'Lua',
  r: 'R',
  scala: 'Scala',
  julia: 'Julia',
  haskell: 'Haskell',
  perl: 'Perl',
  elixir: 'Elixir',
  ocaml: 'OCaml',
  groovy: 'Groovy',
}
export const availableProviders = (language: string) => [
  ...(Object.hasOwn(judge0, language) ? ['ce.judge0.com'] : []),
  ...(Object.hasOwn(wandbox, language) ? ['wandbox.org'] : []),
]
export function preference(): string {
  try {
    const stored = typeof localStorage === 'undefined' ? null : localStorage.getItem('codetrail.compiler')
    if (stored === 'ce.judge0.com' || stored === 'wandbox.org') return stored
  } catch {
    /* Storage is optional. */
  }
  return 'default'
}
export function provider(language: string) {
  const options = availableProviders(language)
  if (!options.length) return null
  const preferred = preference()
  if (options.includes(preferred)) return preferred
  return language === 'r' ? 'wandbox.org' : options[0]
}
type Compiler = { language: string; name: string }
let compilers: Compiler[] | undefined
export async function runRemote(
  language: string,
  source: string,
  input: string,
  signal: AbortSignal,
  service = provider(language),
): Promise<ExecutionResult> {
  const start = performance.now()
  signal.throwIfAborted()
  if (!service || !availableProviders(language).includes(service)) throw Error('Unknown language')
  const controller = new AbortController()
  const stop = () => controller.abort()
  const timer = setTimeout(stop, 45000)
  signal.addEventListener('abort', stop, { once: true })
  async function request(path: string, data?: object) {
    const res = await fetch('https://' + service + path, {
      signal: controller.signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
      ...(data
        ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }
        : {}),
    })
    if (!res.ok) throw Error('HTTP ' + res.status)
    return await res.json()
  }
  try {
    let status: ExecutionStatus,
      stdout = '',
      stderr = '',
      compileDiagnostics = '',
      exitCode: number | null = null,
      detail: string | undefined
    if (service === 'wandbox.org') {
      compilers ??= (await request('/api/list.json')) as Compiler[]
      const matches = compilers.filter((c) => c.language === wandbox[language])
      const pinned: Record<string, string> = { zig: 'zig-0.13.0', lisp: 'sbcl-2.4.9', nim: 'nim-2.2.12' }
      const compiler = pinned[language]
        ? matches.find((c) => c.name === pinned[language])
        : (matches.find((c) => !c.name.includes('head')) ?? matches[0])
      if (!compiler) throw Error('Compiler offline')
      const r = await request('/api/compile.json', {
        compiler: compiler.name,
        code: source,
        stdin: input,
        save: false,
      })
      stdout = r.program_output ?? ''
      stderr = r.program_error ?? ''
      compileDiagnostics = r.compiler_error ?? ''
      detail = r.signal
      exitCode = r.status == null ? null : Number(r.status)
      status = /OCI runtime error|Resource temporarily unavailable|Failed to start container/i.test(
        compileDiagnostics + stderr,
      )
        ? 'UNAVAILABLE'
        : detail
          ? 'RUNTIME_ERROR'
          : exitCode === 0
            ? 'OK'
            : compileDiagnostics
              ? 'COMPILATION_ERROR'
              : 'RUNTIME_ERROR'
    } else {
      const { token } = await request('/submissions?wait=false', {
        language_id: judge0[language],
        source_code: source,
        stdin: input,
      })
      if (typeof token !== 'string' || !/^[0-9a-f-]+$/i.test(token)) throw Error('Invalid submission ID')
      let r
      do {
        await new Promise((resolve) => setTimeout(resolve, 1200))
        r = await request('/submissions/' + token)
      } while (r.status?.id === 1 || r.status?.id === 2)
      status =
        (
          { 3: 'OK', 5: 'TIME_LIMIT_EXCEEDED', 6: 'COMPILATION_ERROR', 13: 'UNAVAILABLE' } as Record<
            number,
            ExecutionStatus
          >
        )[r.status?.id] ?? 'RUNTIME_ERROR'
      stdout = r.stdout ?? ''
      stderr = r.stderr ?? ''
      compileDiagnostics = r.compile_output ?? ''
      detail = r.message ?? (status === 'OK' ? undefined : r.status?.description)
      exitCode = r.exit_code ?? null
    }
    if (new TextEncoder().encode(stdout + stderr + compileDiagnostics).length > 64000) {
      status = 'OUTPUT_LIMIT_EXCEEDED'
      stdout = stderr = compileDiagnostics = ''
    }
    return {
      status,
      exitCode,
      stdout,
      stderr,
      compileDiagnostics,
      detail,
      durationMs: performance.now() - start,
    }
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort', stop)
  }
}
