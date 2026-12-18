import { readFileSync } from 'node:fs'
import { transform } from 'sucrase'
import { algorithms } from './algorithms.mjs'

export const cStarter = `#include <stdio.h>

int solve(int a[], int n) {
    return 0;
}

int main(void) {
    int a[1000], n = 0;
    while (n < 1000 && scanf("%d", &a[n]) == 1) ++n;
    if (n) printf("%d\\n", solve(a, n));
    return 0;
}
`
export const editions = ['c', 'cpp', 'java', 'go', 'rust', 'javascript', 'typescript', 'ruby', 'php']
export function algorithmSolutions(course, partial = false) {
  const { id, starter } = course
  const result = {}
  if (!editions.includes(id) && !partial) throw Error('Missing algorithm edition ' + id)
  const name = id === 'javascript' ? 'typescript' : id
  const text = readFileSync('curriculum/solutions/' + name + '.txt', 'utf8').replaceAll('\r', '')
  const problems = new Set(algorithms.problems.map((q) => q.id))
  for (const chunk of text.trim().split(/^@@ /m).slice(1)) {
    const [key, ...lines] = chunk.trim().split('\n')
    const task = 'dsa-' + key
    if (!problems.delete(task)) throw Error(id + ' invalid or duplicate algorithm ' + task)
    let body = lines.join('\n')
    body = body.replace(/^\[\[([\w.-]+)\]\]$/gm, (_, file) =>
      readFileSync('curriculum/solutions/' + file + '.txt', 'utf8')
        .replaceAll('\r', '')
        .trim(),
    )
    let frame = starter.replace(/^( +)(?:return )?0;?$/m, '$1§')
    if (id === 'javascript') body = transform(body, { transforms: ['typescript'] }).code
    if (id === 'cpp') {
      frame = frame.replace('solve(vector<int> a)', 'solve(vector<int>& a)')
    }
    if (id === 'go') {
      const parts = body.split('\n--\n')
      body = parts.pop()
      if (parts.length) frame = frame.replace('func solve(', () => parts.join('\n\n') + '\n\nfunc solve(')
      for (const lib of ['sort', 'math', 'math/bits', 'container/heap', 'container/list', 'slices']) {
        const prefix = lib.split('/').at(-1) + '.'
        if ((frame + body).includes(prefix)) frame = frame.replace('import (', 'import (\n    "' + lib + '"')
      }
    }
    if (id === 'java') {
      const parts = body.split('\n--\n')
      body = parts.pop()
      if (parts.length)
        frame = frame.replace(
          'class Main {',
          () => 'class Main {\n    ' + parts.join('\n\n').replaceAll('\n', '\n    ') + '\n',
        )
    }
    if (id === 'c') {
      const parts = body.split('\n--\n')
      body = parts.pop()
      const helpers = parts.join('\n\n')
      if (helpers) frame = frame.replace('int solve(', () => helpers + '\n\nint solve(')
      if (/qsort|calloc|malloc|free|abs\(/.test(frame + body)) frame = '#include <stdlib.h>\n' + frame
    }
    const source = frame.replace(/^( +)§$/m, (_, space) =>
      body
        .split('\n')
        .map((line) => (line ? space + line : ''))
        .join('\n'),
    )
    if (!body.trim() || source === frame) throw Error(id + ' invalid source ' + task)
    result[task] = id === 'cpp' ? course.fixtures.finalize(source) : source
  }
  if (!partial && problems.size) throw Error(name + ' missing ' + [...problems])
  return result
}
