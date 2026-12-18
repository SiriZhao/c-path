// Prepare immutable browser assets from npm's integrity-checked Runno distribution.
import { readFileSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { list } from 'tar'

const from = 'node_modules/@runno/sandbox/dist/langs/'
const target = 'public/engines/0.10.3-v2/'
const formatTime = statSync(new URL(import.meta.url)).mtimeMs
mkdirSync(target, { recursive: true })
function fresh(source, out) {
  return existsSync(out) && statSync(out).mtimeMs >= Math.max(formatTime, statSync(source).mtimeMs)
}
function compress(bytes) {
  const data = gzipSync(bytes, { level: 6 })
  // The engines are portable. Use gzip's "unknown OS" value on every builder.
  data[9] = 255
  return data
}
for (const name of [
  'clang',
  'wasm-ld',
  'python-3.11.3',
  'ruby-3.2.0',
  'wasmedge_quickjs',
  'sqlite',
  'php-cgi-8.2.0',
]) {
  const file = name + '.wasm'
  if (!fresh(from + file, target + file + '.data'))
    writeFileSync(target + file + '.data', compress(readFileSync(from + file)))
}
// Strip tar headers at build time. Offsets index the uncompressed byte stream.
for (const name of ['clang-fs', 'python-3.11.3', 'ruby-3.2.0']) {
  const file = from + name + '.tar.gz'
  const out = target + name + '.pack.data'
  if (fresh(file, out)) continue
  const table = [],
    chunks = []
  await list({
    file,
    onReadEntry(entry) {
      if (entry.type !== 'File') return
      const path = '/' + entry.path.replace(/^\.\//, '').replace(/^\//, '')
      if (path.split('/').includes('..')) throw Error(path)
      table.push([path, entry.size])
      entry.on('data', (data) => chunks.push(data))
    },
  })
  const index = Buffer.from(JSON.stringify(table) + '\n')
  writeFileSync(out, compress(Buffer.concat([index, ...chunks])))
}
