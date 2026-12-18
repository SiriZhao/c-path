import { WASI, type WASIFS } from '@runno/wasi'
import type { RuntimePhase } from './types'

const clock = new Date(0)
const timestamps = { access: clock, modification: clock, change: clock }
const enc = new TextEncoder()
export const programs: Record<string, string> = {
  cpp: 'clang',
  python: 'python-3.11.3',
  javascript: 'wasmedge_quickjs',
  typescript: 'wasmedge_quickjs',
  sql: 'sqlite',
  ruby: 'ruby-3.2.0',
  php: 'php-cgi-8.2.0',
}
export type AssetLoader = (file: string) => Promise<ArrayBuffer>
const modules = new Map<string, Promise<WebAssembly.Module>>()
const files = new Map<string, Promise<WASIFS>>()

function system(load: AssetLoader, name: string) {
  if (!files.has(name))
    files.set(
      name,
      (async () => {
        const buf = new Uint8Array(await unpack(load, name + '.pack.data'))
        let pos = buf.indexOf(10) + 1
        const entries: [string, number][] = JSON.parse(new TextDecoder().decode(buf.subarray(0, pos)))
        const fs: WASIFS = {}
        for (const [path, size] of entries) {
          fs[path] = { path, mode: 'binary', timestamps, content: buf.slice(pos, pos + size) }
          pos += size
        }
        if (pos !== buf.length) throw Error('Bad filesystem image')
        return fs
      })(),
    )
  return files.get(name)!
}
async function unpack(load: AssetLoader, file: string) {
  const stream = new Response(await load(file)).body!.pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}
function binary(load: AssetLoader, name: string) {
  if (!modules.has(name))
    modules.set(
      name,
      unpack(load, name + '.wasm.data').then((bytes) => WebAssembly.compile(bytes)),
    )
  return modules.get(name)!
}
export async function prepare(
  language: string,
  source: string,
  load: AssetLoader,
  phase: (name: RuntimePhase) => void,
) {
  phase('loading')
  const name = programs[language]
  const [engine, base, linker] = await Promise.all([
    binary(load, name),
    ['cpp', 'python', 'ruby'].includes(language) ? system(load, language === 'cpp' ? 'clang-fs' : name) : {},
    language === 'cpp' ? binary(load, 'wasm-ld') : null,
  ])
  if (language === 'typescript') {
    const { transform } = await import('sucrase')
    phase('compiling')
    source = transform(source, { transforms: ['typescript'] }).code
  }
  let program = engine
  let diagnostics = ''
  if (linker) {
    phase('compiling')
    const compiled = invoke(
      engine,
      [
        'clang',
        '-cc1',
        '-emit-obj',
        '-disable-free',
        '-isysroot',
        '/sys',
        '-internal-isystem',
        '/sys/include/c++/v1',
        '-internal-isystem',
        '/sys/include',
        '-internal-isystem',
        '/sys/lib/clang/8.0.1/include',
        '-ferror-limit',
        '4',
        '-O0',
        '-std=c++17',
        '-o',
        '/a.o',
        '-x',
        'c++',
        '/main.cpp',
      ],
      { ...base, ...file('/main.cpp', source) },
      '',
    )
    diagnostics = compiled.stderr
    if (compiled.exitCode !== 0 || !compiled.fs['/a.o']) throw Error(diagnostics || 'clang failed')
    const linked = invoke(
      linker,
      [
        'wasm-ld',
        '--no-threads',
        '-z',
        'stack-size=1048576',
        '-L/sys/lib/wasm32-wasi',
        '/sys/lib/wasm32-wasi/crt1.o',
        '/a.o',
        '-lc',
        '-lc++',
        '-lc++abi',
        '/sys/lib/clang/8.0.1/lib/wasi/libclang_rt.builtins-wasm32.a',
        '-o',
        '/a.wasm',
      ],
      compiled.fs,
      '',
    )
    diagnostics += linked.stderr
    const wasm = linked.fs['/a.wasm']
    if (linked.exitCode !== 0 || wasm?.mode !== 'binary') throw Error(diagnostics || 'Link failed')
    program = await WebAssembly.compile(wasm.content.slice())
  }
  return (input: string) => {
    phase('running')
    const fs: WASIFS = language === 'cpp' ? {} : structuredClone(base)
    let body = source
    let args = [language, '/main']
    switch (language) {
      case 'cpp':
        args = ['a.out']
        break
      case 'python':
        args = ['python', '-B', '/main']
        break
      case 'ruby':
        args = ['ruby', '-r', '/ruby-3.2.0/.rubyopts.rb', '/main']
        break
      case 'php':
        args = ['php', '-q', '-d', 'display_errors=stderr', '-d', 'html_errors=0', '/main']
        Object.assign(fs, file('/input.txt', input))
        break
      case 'sql':
        args = ['sqlite3', '-batch', '-bail', ':memory:']
        input = input + '\n' + source + '\n'
        break
      case 'javascript':
      case 'typescript':
        args = ['quickjs', '/main.js']
        body = 'const input = ' + JSON.stringify(input) + ';\n' + source
        break
    }
    if (!['cpp', 'sql'].includes(language)) Object.assign(fs, file(args.at(-1)!, body))
    const { stdout, stderr, exitCode } = invoke(program, args, fs, input)
    return { stdout, stderr, exitCode, compileDiagnostics: diagnostics }
  }
}
function file(path: string, content: string): WASIFS {
  return { [path]: { path, content, mode: 'string', timestamps } }
}
function invoke(module: WebAssembly.Module, args: string[], fs: WASIFS, input: string) {
  let stdout = '',
    stderr = '',
    size = 0
  const account = (s: string) => {
    size += enc.encode(s).length
    if (size > 64000) throw new RangeError('Output limit')
    return s
  }
  const wasi = new WASI({
    fs,
    args,
    isTTY: false,
    stdout: (s) => {
      stdout += account(s)
    },
    stderr: (s) => {
      stderr += account(s)
    },
    stdin: (max) => {
      if (!input.length) return null
      const { read } = enc.encodeInto(input, new Uint8Array(Math.min(max, 65536)))
      const chunk = input.slice(0, read)
      input = input.slice(read)
      return chunk || null
    },
  })
  const instance = new WebAssembly.Instance(module, wasi.getImportObject())
  return { ...wasi.start({ instance, module }), stdout, stderr }
}
