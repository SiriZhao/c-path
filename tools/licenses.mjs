/** Generate a static distribution notice from the exact packages installed by npm ci. */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8').replaceAll('\r\n', '\n')
const { packages } = JSON.parse(read('package-lock.json'))

// @basthon/xcc-wasm@0.1.0. Keep vendor files identical to the npm tarball,
// allowing only platform line endings when Git checks out text files.
const assets = {
  'public/sandrun/cc.wasm': '3787c5af21eed995371b8aa1dc367bfd0e9f2eaab897bd27aa304d20349e127d',
  'public/sandrun/runtime.wasm': '3e42a68203df973c6559c6f0ef5e8164ff734fdfb5a571fb09fda842ee319264',
  'public/sandrun/XCC-LICENSE': '74d22e9b998e725c232da1dd4639a62cf9a79a53c388d36b329cee69af871255',
  'src/lib/runtime/vendor/headers.mjs': '661ebdf677f34a664c3b68299a2554d74cf4d294100d6be229cf317ddf37e52b',
  'src/lib/runtime/vendor/runtime-map.mjs':
    'acd39324afe02e72cbe413fb6015fe213ecd1d591fbb1010705864e87ea410cc',
  'src/lib/runtime/vendor/wasi.mjs': 'aed161703dc39bf865772c05392678fa7e6eb6246e093ce46ece5d7b2115cfc3',
}
for (const [path, expected] of Object.entries(assets)) {
  const content = path.endsWith('.wasm') ? readFileSync(new URL(path, root)) : read(path)
  if (createHash('sha256').update(content).digest('hex') !== expected) {
    throw new Error('Unexpected xcc asset SHA-256 for ' + path)
  }
}

const notices = new Map()
const seen = new Map()
function add(name, notice, license = 'MIT') {
  const body = notice.trim()
  const valid = {
    MIT: /copyright/i.test(body) && /permission/i.test(body),
    ISC: /copyright/i.test(body) && /permission/i.test(body),
    'Apache-2.0': /Apache License\s+Version 2\.0/.test(body) && body.includes('END OF TERMS AND CONDITIONS'),
    'CC0-1.0': body.includes('CC0 1.0 Universal') && body.includes('Waiver'),
    engine: body.length > 700 && /license|copyright|permission|free software/i.test(body),
  }
  if (!valid[license]) {
    throw new Error('Review license text for ' + name)
  }
  if (seen.has(name) && seen.get(name) !== body) throw new Error('Conflicting notices for ' + name)
  seen.set(name, body)
  if (!notices.has(body)) notices.set(body, new Set())
  notices.get(body).add(name)
}

add('CodeTrail 码途', read('LICENSE'))
add('@basthon/xcc-wasm@0.1.0 (including xcc and musl portions)', read('public/sandrun/XCC-LICENSE'))

// npm lockfile v3 marks dev-only packages, including optional development
// peers such as @types/react. Include the two generated JS helper licenses.
const helpers = new Set(['node_modules/vite', 'node_modules/rolldown'])
const assetsOnly = new Set(['node_modules/@runno/sandbox', 'node_modules/simple-icons'])
for (const path of Object.keys(packages).sort()) {
  const meta = packages[path]
  if (!path || ((meta.dev || meta.devOptional) && !helpers.has(path) && !assetsOnly.has(path))) continue
  if (!/^node_modules\/(?:[a-zA-Z0-9@_.-]+\/)*[a-zA-Z0-9_.-]+$/.test(path) || path.includes('..')) {
    throw new Error('Unexpected dependency path')
  }
  const pkg = JSON.parse(read(path + '/package.json'))
  if (pkg.version !== meta.version || !['MIT', 'ISC', 'Apache-2.0', 'CC0-1.0'].includes(pkg.license)) {
    throw new Error('Review dependency version and license for ' + path)
  }
  const text =
    path === 'node_modules/vite'
      ? read(path + '/LICENSE.md').split('# Licenses of bundled dependencies')[0]
      : read(
          path +
            (pkg.name === 'simple-icons'
              ? '/LICENSE.md'
              : pkg.name === 'object-assign'
                ? '/license'
                : '/LICENSE'),
        )
  add(pkg.name + '@' + pkg.version + (helpers.has(path) ? ' (generated helpers)' : ''), text, pkg.license)
}

const engines = JSON.parse(read('third_party/engines/assets.json'))
for (const [filename, expected] of Object.entries(engines)) {
  const bytes = readFileSync(new URL('node_modules/@runno/sandbox/dist/langs/' + filename, root))
  if (createHash('sha256').update(bytes).digest('hex') !== expected)
    throw Error('Unexpected Runno asset ' + filename)
}
for (const { id, name, url, blob } of JSON.parse(read('third_party/engines/sources.json'))) {
  add(
    name + '\n' + url + ' (upstream blob ' + blob + ')',
    read('third_party/engines/' + id + '.txt'),
    'engine',
  )
}
const sections = [
  'CodeTrail 码途 — distribution licenses\n\nRuntime binaries and file systems from @runno/sandbox. Files are compressed for delivery. Runtime components keep their respective terms. Icons are used to identify languages. Brand names and logos belong to their owners.',
]
for (const [notice, names] of notices) sections.push([...names].join('\n') + '\n\n' + notice)
const content = sections.join('\n\n' + '='.repeat(72) + '\n\n') + '\n'
if (/file:\/\/|\b[A-Za-z]:[\\/]|\/(?:home|Users|mnt)\//i.test(content)) {
  throw new Error('Unexpected absolute path in generated attribution')
}
const destination = 'public/THIRD_PARTY.txt'
if (process.argv.includes('--check')) {
  if (read(destination) !== content) throw new Error('Stale notices. Run node tools/licenses.mjs')
} else {
  writeFileSync(new URL(destination, root), content)
}
console.log(
  'Verified %d Runno assets, %d xcc assets, %d credited components, %d unique notices.',
  Object.keys(engines).length,
  Object.keys(assets).length,
  seen.size,
  notices.size,
)
