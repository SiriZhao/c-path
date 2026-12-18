// The in-page TypeScript runner erases types. Check published examples in strict mode as well.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { algorithmSolutions } from '../curriculum/solutions.mjs'
import ts from '../curriculum/languages/typescript.mjs'

const files = Object.entries({
  ...Object.fromEntries(ts.chapters.map((ch) => [ch.id, ch.example])),
  ...ts.references,
  ...algorithmSolutions(ts, process.argv.includes('--partial')),
})
const dir = mkdtempSync(join(tmpdir(), 'codetrail-ts-'))
const paths = []
try {
  for (const [id, code] of files) {
    const path = join(dir, id + '.ts')
    writeFileSync(path, code + '\nexport {}\n')
    paths.push(path)
  }
  const project = join(dir, 'tsconfig.json')
  writeFileSync(
    project,
    JSON.stringify({
      compilerOptions: { strict: true, noEmit: true, target: 'ES2022', types: [] },
      include: ['*.ts'],
    }),
  )
  paths.push(project)
  execFileSync(process.execPath, [resolve('node_modules/typescript/bin/tsc'), '-p', project], {
    stdio: 'inherit',
  })
  console.log('TypeScript strict PASS', files.length, 'programs')
} finally {
  for (const path of paths) unlinkSync(path)
  rmdirSync(dir)
}
