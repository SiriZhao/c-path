// Classic Worker in an opaque-origin sandbox. The bridge prepends the local
// xcc headers, linker map and WASI shim. No imports, network or page access.
const encoder = new TextEncoder()
const decoder = new TextDecoder()
const MiB = 1024 * 1024
const builtins = `#line 1 "<xcc>"
void *__repl_check_ptr(const void *p, const char *where);
long long __repl_check_index(long long index, long long length, const char *where);
#line 1 "main.c"
`

let compiler, libc, lastBuild

// xcc-wasm 0.1.0 declares an unbounded memory in each module. Append a
// 2-byte unsigned LEB128 maximum to section 5 before compilation. These
// offsets are tied to the two integrity-pinned binaries, never student code.
function cappedModule(buffer, offset, initial, pages) {
  const bytes = new Uint8Array(buffer)
  if (![5, 3, 1, 0, initial].every((value, i) => bytes[offset + i] === value)) {
    throw new Error('Unexpected xcc memory descriptor')
  }
  const capped = new Uint8Array(bytes.length + 2)
  capped.set(bytes.subarray(0, offset))
  capped.set([5, 5, 1, 1, initial, 128 | (pages & 127), pages >> 7], offset)
  capped.set(bytes.subarray(offset + 5), offset + 7)
  return WebAssembly.compile(capped)
}

// Neither compiler intermediates nor user streams may create an unbounded
// sparse file or a large set of file descriptors in JavaScript memory.
class Scratch extends MemFS {
  constructor(limit) {
    super()
    this.remaining = limit
  }
  reserve(path, bytes) {
    if (
      this.files.size >= 512 ||
      path.length > 4096 ||
      !Number.isSafeInteger(bytes) ||
      bytes < 0 ||
      bytes > this.remaining
    )
      throw new Error('Scratch file limit exceeded')
    this.remaining -= bytes
  }
  writeFile(path, data) {
    const bytes = typeof data === 'string' ? encoder.encode(data) : data
    this.reserve(path, bytes.length)
    super.writeFile(path, bytes)
  }
  write(path, position, data) {
    if (position < 0 || !Number.isSafeInteger(position)) throw new Error('Invalid file offset')
    this.reserve(path, Math.max(0, position + data.length - this.size(path)))
    super.write(path, position, data)
  }
}

class BoundedWASI extends WASI {
  resolvePath(dir, ptr, length) {
    if (this.fds.size >= 512 || length > 4096) throw new Error('File limit exceeded')
    return super.resolvePath(dir, ptr, length)
  }
  iovecs(ptr, count) {
    if (count > 1024) throw new Error('Too many I/O vectors')
    const entries = super.iovecs(ptr, count)
    let bytes = 0
    for (const [offset, length] of entries) {
      bytes += length
      if (offset + length > this.memory.buffer.byteLength || bytes > 16 * MiB) {
        throw new Error('Invalid I/O size')
      }
    }
    return entries
  }
}

class OutputLimit extends Error {}

// Charge original UTF-8 bytes from both streams before crossing postMessage.
// Decoding in one pass preserves characters split across stdio writes.
function outputBuffer(limit) {
  const data = new Uint8Array(limit)
  let used = 0
  return {
    append(bytes) {
      const chunk = bytes.subarray(0, limit - used)
      data.set(chunk, used)
      used += chunk.length
      if (chunk.length < bytes.length) throw new OutputLimit()
    },
    read: () => decoder.decode(data.subarray(0, used)),
  }
}

function compile(source, dataBase, tableBase) {
  // Compiler, flags, linker layout and runtime version are immutable for
  // this Worker. Never cache a libc instance, filesystem or user memory.
  if (source === lastBuild?.source) return lastBuild
  const fs = new Scratch(16 * MiB)
  for (const [path, content] of Object.entries(headers)) fs.writeFile('/usr/include/' + path, content)
  fs.writeFile('/runtime.map', runtimeMap)
  fs.writeFile('/main.c', builtins + source + '\n')
  const diagnostics = outputBuffer(64_000)
  const wasi = new BoundedWASI({
    args: [
      'cc',
      '--repl-cell=main.c',
      '-nostdlib',
      '--entry-point=',
      '-Wl,--side-module',
      '-Wl,--allow-undefined',
      '-Wl,--export-all',
      '-Wl,--data-base=' + dataBase,
      '-Wl,--table-base=' + tableBase,
      '-Wl,--map-in=/runtime.map',
      '-Wl,--map-out=/program.map',
      '-o',
      '/program.wasm',
      '/main.c',
    ],
    fs,
    stdout: diagnostics.append,
    stderr: diagnostics.append,
  })
  const cc = new WebAssembly.Instance(compiler, { wasi_snapshot_preview1: wasi.imports })
  wasi.setMemory(cc.exports.memory)
  try {
    cc.exports._start()
  } catch (error) {
    if (error instanceof OutputLimit) return { diagnostics: diagnostics.read() + '\nDiagnostics truncated' }
    if (!(error instanceof WASIExit)) throw error
    if (error.code !== 0) return { diagnostics: diagnostics.read() }
  }
  const map = fs.readText('/program.map')
  const dataEnd = Number(/^DATA_END (\d+)$/m.exec(map)?.[1])
  const tableEnd = Number(/^TABLE_END (\d+)$/m.exec(map)?.[1])
  if (!dataEnd || !tableEnd || dataEnd > 32 * MiB || tableEnd > 65536) {
    return { diagnostics: 'main.c: invalid or excessive static storage' }
  }
  // Keep per-program compilation in the same Worker task, avoiding another
  // async handoff during a warm run. The host still enforces the deadline.
  const module = new WebAssembly.Module(fs.readFile('/program.wasm'))
  lastBuild = { source, module, dataEnd, tableEnd, diagnostics: diagnostics.read() }
  return lastBuild
}

// xcc-wasm 0.1.0's vfscanf returns 0 for %c, even with input available.
// Implement narrow characters at the libc ABI boundary, without rewriting
// source. Non-character formats stay on the original libc fast path.
const stdinAddress = Number(/^D stdin (\d+)$/m.exec(runtimeMap)[1])

function inputImports(runtime) {
  const view = () => new DataView(runtime.memory.buffer)
  function scan(file, format, args, fallback) {
    // Read literal bytes, including non-ASCII literals, without UTF-8 decoding.
    const bytes = new Uint8Array(runtime.memory.buffer, format).subarray(0, 4096)
    const end = bytes.indexOf(0)
    if (end < 0 || !bytes.subarray(0, end).includes(99)) return fallback()
    const fmt = String.fromCharCode(...bytes.subarray(0, end))
    const parts = fmt.match(/%%|%\*?\d{0,9}c|%\d{0,9}(?:hh|ll|h|l)?[diuoxXfFeEgGs]|[^%]/g)
    if (parts.join('') !== fmt || !parts.some((part) => /^%\*?\d*c$/.test(part))) return fallback()

    const spec = runtime.malloc(16)
    if (!spec) throw new Error('Not enough memory for input conversion')
    let count = 0
    const eof = () => count || -1
    const skipSpace = () => {
      let byte
      do {
        byte = runtime.fgetc(file)
      } while (byte >= 0 && runtime.isspace(byte))
      if (byte >= 0) runtime.ungetc(byte, file)
      return byte < 0
    }
    try {
      for (const part of parts) {
        if (part.length === 1 || part === '%%') {
          const literal = part.charCodeAt(0)
          if (runtime.isspace(literal)) {
            skipSpace()
            continue
          }
          const byte = runtime.fgetc(file)
          if (byte < 0) return eof()
          if (byte !== literal) {
            runtime.ungetc(byte, file)
            return count
          }
          continue
        } else if (part.endsWith('c')) {
          const ignore = part[1] === '*'
          const width = Number(part.slice(ignore ? 2 : 1, -1)) || 1
          const dest = ignore ? 0 : view().getUint32(args, true)
          if (!ignore && !dest) throw new Error('NULL pointer in scanf')
          for (let i = 0; i < width; i++) {
            const byte = runtime.fgetc(file)
            if (byte < 0) return i === 0 ? eof() : count + Number(!ignore)
            if (!ignore) view().setUint8(dest + i, byte)
          }
          if (ignore) continue
        } else {
          if (skipSpace()) return eof()
          new Uint8Array(runtime.memory.buffer, spec, 16).set(encoder.encode(part + '\0'))
          if (runtime.vfscanf(file, spec, args) !== 1) return count
        }
        count++
        args += 4 // xcc wasm32 va_list contains one 32-bit pointer per destination
      }
      return count
    } finally {
      runtime.free(spec)
    }
  }
  const scanf = (fmt, args) =>
    scan(view().getUint32(stdinAddress, true), fmt, args, () => runtime.scanf(fmt, args))
  const fscanf = (fp, fmt, args) => scan(fp, fmt, args, () => runtime.fscanf(fp, fmt, args))
  return { ...runtime, scanf, fscanf }
}

function execute({ source, input, limit }) {
  const out = outputBuffer(limit)
  const err = outputBuffer(limit)
  let remaining = limit
  const write = (target) => (bytes) => {
    target.append(bytes.subarray(0, remaining))
    remaining -= bytes.length
    if (remaining < 0) throw new OutputLimit()
  }
  const wasi = new BoundedWASI({
    fs: new Scratch(4 * MiB),
    stdin: () => {
      const data = input
      input = null
      return data
    },
    stdout: write(out),
    stderr: write(err),
  })
  const runtime = new WebAssembly.Instance(libc, {
    wasi_snapshot_preview1: wasi.imports,
    env: {
      __repl_result() {},
      __repl_runtime_error(ptr) {
        const message = new Uint8Array(runtime.memory.buffer, ptr).subarray(0, 1024)
        const end = message.indexOf(0)
        throw new Error(decoder.decode(end < 0 ? message : message.subarray(0, end)))
      },
    },
  }).exports
  wasi.setMemory(runtime.memory)
  runtime.__repl_init()

  const brk = runtime.sbrk(0)
  const table = runtime.__indirect_function_table
  const build = compile(source, (brk + 15) & ~15, table.length)
  const fail = (diagnostic) => ({
    status: 'COMPILATION_ERROR',
    exitCode: null,
    stdout: '',
    stderr: '',
    compileDiagnostics: diagnostic,
  })
  if (!build.module) return fail(build.diagnostics)
  if (build.dataEnd > brk && runtime.sbrk(build.dataEnd - brk) === -1) {
    return fail('main.c: excessive static storage')
  }
  if (build.tableEnd > table.length) table.grow(build.tableEnd - table.length)
  for (const dep of WebAssembly.Module.imports(build.module)) {
    if (dep.module !== 'env' || !Object.hasOwn(runtime, dep.name)) {
      return fail('main.c: undefined reference to ' + dep.name)
    }
  }
  const program = new WebAssembly.Instance(build.module, { env: inputImports(runtime) }).exports
  if (typeof program.main !== 'function') return fail('main.c: missing main function')
  self.postMessage({ type: 'running' })
  const result = (status, exitCode, detail) => ({
    status,
    exitCode,
    detail,
    stdout: out.read(),
    stderr: err.read(),
    compileDiagnostics: build.diagnostics,
  })
  try {
    program.__repl_cell?.() // global initializers
    const exitCode = program.main()
    if (!Number.isInteger(exitCode)) return fail('main.c: main must return int')
    runtime.exit(exitCode)
    return result(exitCode === 0 ? 'OK' : 'RUNTIME_ERROR', exitCode)
  } catch (error) {
    if (error instanceof OutputLimit) return result('OUTPUT_LIMIT_EXCEEDED', null)
    if (error instanceof WASIExit) return result(error.code === 0 ? 'OK' : 'RUNTIME_ERROR', error.code)
    return result('RUNTIME_ERROR', null, error.message)
  }
}

self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'init') {
      ;[compiler, libc] = await Promise.all([
        cappedModule(data.cc, 1776, 1, 1024), // 64 MiB
        cappedModule(data.runtime, 1307, 17, 512), // 32 MiB
      ])
      self.postMessage({ type: 'ready' })
    } else if (data.type === 'execute') {
      self.postMessage({ type: 'done', result: execute(data) })
    }
  } catch (error) {
    self.postMessage({ type: 'failed', detail: String(error) })
  }
}
