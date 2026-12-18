// Exercise the same classic Worker, compiler and C library used by the site.
import { readFileSync, readdirSync } from 'node:fs'
import { Worker } from 'node:worker_threads'
import { once } from 'node:events'
import { strict as assert } from 'node:assert'
import { algorithms } from '../curriculum/algorithms.mjs'
import { algorithmSolutions, cStarter } from '../curriculum/solutions.mjs'

const extra = process.argv.includes('--extra')
  ? JSON.parse(readFileSync('.qa-artifact/algorithm-cases.json', 'utf8'))
  : {}
const src = (file) => readFileSync('src/lib/runtime/' + file, 'utf8')
const worker = new Worker(
  [
    '"use strict";',
    'const {parentPort}=require("node:worker_threads");',
    'const self={postMessage:value=>value.type!=="running"&&parentPort.postMessage(value)};',
    src('vendor/headers.mjs').replace('export default', 'const headers ='),
    src('vendor/runtime-map.mjs').replace('export default', 'const runtimeMap ='),
    src('vendor/wasi.mjs').replaceAll('export class', 'class'),
    src('worker.js'),
    'parentPort.on("message",data=>self.onmessage({data}));',
  ].join('\n'),
  { eval: true },
)
async function request(data) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)
  try {
    const received = once(worker, 'message', { signal: controller.signal })
    worker.postMessage(data)
    const [reply] = await received
    assert.notEqual(reply.type, 'failed', reply.detail)
    return reply
  } finally {
    clearTimeout(timeout)
  }
}
async function check(list, title) {
  let count = 0
  const failures = []
  for (const { id, testCases, referenceSolution: source } of list) {
    for (const { input, expectedOutput } of testCases) {
      try {
        const { result: r } = await request({ type: 'execute', source, input, limit: 64000 })
        assert.equal(r.status, 'OK', [r.compileDiagnostics, r.detail, r.stderr].filter(Boolean).join('\n'))
        assert.equal(
          r.stdout.replace(/\r\n/g, '\n').replace(/\n$/, ''),
          expectedOutput.replace(/\r\n/g, '\n').replace(/\n$/, ''),
        )
        count++
      } catch (error) {
        failures.push(id + ' input ' + JSON.stringify(input) + ' ' + error.message)
        break
      }
    }
  }
  if (failures.length) throw Error(failures.join('\n'))
  console.log(title, 'PASS', list.length, 'programs,', count, 'cases')
}
try {
  const read = (name) => new Uint8Array(readFileSync('public/sandrun/' + name + '.wasm')).buffer
  const ready = await request({ type: 'init', cc: read('cc'), runtime: read('runtime') })
  assert.equal(ready.type, 'ready')
  if (!process.argv.includes('--dsa')) {
    const records = readdirSync('src/data')
      .filter((f) => /^originals(-[a-z0-9-]+)?\.json$/.test(f))
      .flatMap((file) => JSON.parse(readFileSync('src/data/' + file, 'utf8')))
    await check(records, 'C')
  }
  if (!process.argv.includes('--originals')) {
    const answers = algorithmSolutions({ id: 'c', starter: cStarter }, process.argv.includes('--partial'))
    await check(
      algorithms.problems
        .filter((q) => answers[q.id])
        .map((q) => ({
          ...q,
          testCases: q.testCases.concat(extra[q.id] ?? []),
          referenceSolution: answers[q.id],
        })),
      'DSA C',
    )
  }
} finally {
  await worker.terminate()
}
