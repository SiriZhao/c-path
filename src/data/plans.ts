import { t } from '../i18n'
import type { Progress } from '../types'
import {
  byKey,
  coding,
  complete,
  groupFor,
  local,
  nameOf,
  nextItem,
  preferred,
  trackById,
  type Item,
} from './library'

type Step = { goal: string; rows: Item[] }
type Program = {
  id: string
  title: string
  level: string
  intro: string
  languages: string[]
  days: (language: string) => Step[]
}
const general = coding.filter((c) => c.id !== 'c').map((c) => c.id)
const algorithms = coding.map((c) => c.id)
const row = (key: string) => {
  const exercise = byKey.get(key)
  if (!exercise) throw new Error('Unknown study plan exercise ' + key)
  return exercise
}
const path = (language: string) => trackById.get(language)!
const selections = (language: string, days: string[]) =>
  days.map((day) => {
    const [keys, zh, en] = day.split('|')
    return { goal: t(zh, en), rows: keys.split(' ').map((key) => preferred(row('dsa-' + key), language)) }
  })

const foundations = [
  [
    'join voucher',
    '把一行输入拆成变量，亲手算一遍总价。',
    'Unpack a line of input and check the total by hand.',
  ],
  [
    'trays dial',
    '对照刚好整除与还差一件的结果。',
    'Compare an exact fit with a case that needs one more tray.',
  ],
  ['middle parcel', '把等于边界的情况单独写成测试。', 'Write a case that lands exactly on a boundary.'],
  [
    'chimes checksum',
    '每轮开始前，说清累计变量代表什么。',
    'Describe what the accumulator holds before each iteration.',
  ],
  [
    'tiles prime',
    '先写出函数应该返回的值，再实现循环。',
    'Specify the return value before implementing the loop.',
  ],
  [
    'range peak',
    '用只有一个数和有两个最大值的输入检查下标。',
    'Check indices with a single reading and then a tied maximum.',
  ],
  [
    'signal relay',
    '从最后一项反向跟踪，再试一次从左到右扫描。',
    'Trace the last item first, then try a left-to-right scan.',
  ],
]
const cPath = [
  'hello-world escape-path repair-print',
  'sum-two-integers arithmetic-expression rectangle-metrics',
  'even-or-odd max-of-three score-level',
  'sum-to-n multiples-of-n descending-clock',
  'function-absolute discount-return gcd',
  'ascii-key two-keys seat-zone',
  'array-sum average array-max-position',
  'transpose-matrix boundary-sum diagonal-sum',
  'string-length string-reverse palindrome',
  'pointer-swap split-measure zero-span',
  'king-moves receipt-total student-average',
  'stream-lines queue-calls borrow-menu',
]
const sql = [
  ['用两列构造一个新值。', 'Compute a new value from two columns.'],
  ['把恰好落在边界的记录留给哪一组？', 'Which group owns the row on the boundary?'],
  ['同分时再选一个能确定顺序的键。', 'Choose a second key to make ties deterministic.'],
  ['对比 COUNT(*) 和 COUNT(列名) 的结果。', 'Compare COUNT(*) with a count of one nullable column.'],
  ['分清参与分组的行和最后保留的组。', 'Separate row filters from filters on whole groups.'],
  ['检查缺失值和零值是否需要区分。', 'Decide whether missing and zero represent different facts.'],
  ['先画出一对多关系，再数输出行。', 'Sketch a one-to-many relationship and count the output rows.'],
  [
    '保留没有匹配项的记录，检查筛选条件放在哪里。',
    'Keep unmatched rows by choosing where to apply a condition.',
  ],
  ['只关心是否存在时，不必复制每条匹配记录。', 'Test for existence without duplicating every match.'],
  ['先约定遇到重复记录时应保留几条。', 'Decide how many copies of each duplicate row should survive.'],
  ['给每一步取名字，单独运行中间查询。', 'Name each stage and run the intermediate query in isolation.'],
  [
    '构造一组三人同分的记录，检查下一名的编号。',
    'Tie three people and check the rank given to the next one.',
  ],
]
export const plans: Program[] = [
  {
    id: 'first-week',
    title: t('编程第一周', 'Your first week of code'),
    level: t('零基础', 'First steps'),
    intro: t(
      '每天先补全一个例子，再独立解决两道小题。学会输入、分支、循环与数组。',
      'Fill in one example and solve two problems per day. Practice input, decisions, loops and arrays.',
    ),
    languages: general,
    days: (lang) =>
      foundations.map(([keys, zh, en], i) => ({
        goal: t(zh, en),
        rows: [row(lang + '-read-' + (i + 1)), ...keys.split(' ').map((key) => row(lang + '-' + key))],
      })),
  },
  {
    id: 'c',
    title: t('C 语言十二讲', 'C in twelve lessons'),
    level: t('从入门到实践', 'Beginner to applied'),
    intro: t(
      '从输出问候语开始，读写数组、处理指针，最后写一个图书借还菜单。',
      'Start with a greeting, work through arrays and pointers, then build a library checkout menu.',
    ),
    languages: ['c'],
    days: () =>
      cPath.map((keys, i) => ({
        goal: local(path('c').chapters[i].title),
        rows: keys.split(' ').map((key) => row('orig-' + key)),
      })),
  },
  {
    id: 'debug',
    title: t('六次故障排查', 'Six debugging sessions'),
    level: t('基础巩固', 'Practice'),
    intro: t(
      '从失败的样例找到出错的那一行，解释原因，再提交修复。不同语言会遇到不同的陷阱。',
      'Use a failing example to pinpoint the bug, explain the cause and test your fix. Each language has its own set of debugging exercises.',
    ),
    languages: general,
    days: (lang) =>
      path(lang)
        .chapters.filter((c) => c.number % 2 === 0)
        .map((c) => ({
          goal: local(c.title),
          rows: groupFor(c.id).filter((q) => q.kind === 'read' || q.kind === 'repair'),
        })),
  },
  {
    id: 'sql',
    title: t('SQL 查询实战', 'SQL from queries to rankings'),
    level: t('数据分析', 'Data analysis'),
    intro: t(
      '在 SQLite 中处理真实查询模式。练习筛选、连接、子查询、公共表表达式和窗口函数。',
      'Query SQLite tables with filters, joins, subqueries, common table expressions and window functions.',
    ),
    languages: ['sql'],
    days: () => path('sql').chapters.map((c, i) => ({ goal: local(sql[i]), rows: groupFor(c.id) })),
  },
  {
    id: 'projects',
    title: t('六个实用小项目', 'Six mini projects'),
    level: t('实践', 'Applied'),
    intro: t(
      '每天用一个语法小练习热身，再根据需求写一个文本处理工具。切换语言可以探索不同项目。',
      'Warm up with a quick syntax exercise before building a text tool. Each language comes with its own set of projects.',
    ),
    languages: general,
    days: (lang) =>
      path(lang)
        .chapters.filter((c) => c.number % 2 !== 0)
        .map((c) => {
          const rows = groupFor(c.id).filter((q) => q.kind === 'read' || q.kind === 'project')
          return { goal: rows[1].title, rows }
        }),
  },
  {
    id: 'web',
    title: t('网页实作十二天', 'Twelve days of web development'),
    level: t('从入门到实践', 'Beginner to applied'),
    intro: t(
      '选 HTML 构建语义清晰的页面，或用 CSS 练习排版与布局。每天补全一个示例，再动手做两个页面练习。',
      'Choose HTML to build semantic pages or CSS to explore layout and typography. Complete one example and two live exercises a day.',
    ),
    languages: ['html', 'css'],
    days: (lang) => path(lang).chapters.map((c) => ({ goal: local(c.title), rows: groupFor(c.id) })),
  },
  {
    id: 'interview',
    title: t('算法面试二十一天', 'Twenty-one days of interview practice'),
    level: t('进阶', 'Intermediate'),
    intro: t(
      '每天两题，先手推一个例子。做完后对照参考实现，说明时间和空间代价。',
      'Trace a small input, solve two problems and compare your approach with a reference. Explain the time and space costs.',
    ),
    languages: algorithms,
    days: (lang) =>
      selections(lang, [
        'slice pivot|前缀和能消掉哪些重复计算？|What repeated work does a prefix sum remove?',
        'two-sum minimum-span|找出每次舍弃端点的依据。|Justify every discarded endpoint.',
        'lower capacity|用一句话定义二分查找的可行区。|State exactly what makes a binary search candidate feasible.',
        'stable intervals|确定排序键，说明同值如何处理。|Choose a sort key and explain how ties are handled.',
        'repeat consecutive|选出需要记住的键，估算存储量。|Name the keys you need to remember and estimate storage.',
        'brackets warm|栈里放值还是下标？|Should the stack store values or indices?',
        'circle maxima|说明队首和队尾各自负责什么。|Explain the job of each end of the queue.',
        'tail-k cycle-size|用快慢指针追踪两次相遇。|Trace two meetings of the slow and fast pointers.',
        'runs border|找出已经匹配的部分能提供什么信息。|Identify what you can reuse from an existing match.',
        'tree-width bst|层序信息与祖先约束分别如何传递？|Pass level information and ancestor bounds through a tree.',
        'kth servers|说明堆顶对应哪条业务规则。|Explain the rule represented by the top of each heap.',
        'subset balanced|列出合法选择和提前返回条件。|List legal choices and stopping conditions.',
        'meetings boats|用交换论证说明当前选择可以保留。|Use an exchange argument to justify the current choice.',
        'coins lis|先说出每个状态代表的答案。|Define the answer stored in each state.',
        'knapsack lcs|画一行表格，标出转移所需的位置。|Sketch a row of the table and mark its dependencies.',
        'hops prerequisites|对比最短层数与依赖顺序。|Contrast shortest hop counts with dependency order.',
        'dag-cost dijkstra|写出允许确定最短距离的前提。|State when you can finalize a shortest distance.',
        'components mst|合并两组节点之前检查是否已经连通。|Check connectivity before merging two components.',
        'lonely mod-power|按位写出状态变化。|Trace the state one bit at a time.',
        'prefix-blocks fenwick|画出一次更新影响的区间。|Draw the ranges touched by one update.',
        'target-sum spaced|综合练习。给两种思路各构造一个边界样例。|Finish with a boundary test for each of two different approaches.',
      ]),
  },
  {
    id: 'deep-dive',
    title: t('算法难题精练', 'Algorithm deep dives'),
    level: t('挑战', 'Advanced'),
    intro: t(
      '从单调结构到动态区间查询。每天两道，额外写一个小规模暴力解，与高效实现对照。',
      'Go from monotone structures to dynamic range queries. For each pair, use a tiny brute-force solver to check the optimized version.',
    ),
    languages: algorithms,
    days: (lang) =>
      selections(lang, [
        'equal-bits overlap|把原题改写成前缀状态和差分事件。|Reframe the input as prefix states and difference events.',
        'at-most shortest-signed|负数何时会破坏窗口单调性？|When do negative values break a sliding window?',
        'rotation inversions|用区间不变量证明分治步骤。|Justify the split with an interval invariant.',
        'histogram ropes|比较用栈和堆维护候选项的方式。|Compare how a stack and a heap retain candidates.',
        'entry diameter|从局部信息推出整条路径的性质。|Deduce a path property from local facts.',
        'find-all trie|避免重复扫描模式串与公共前缀。|Reuse pattern matches and shared prefixes.',
        'arrange queens|为回溯树设计剪枝条件。|Prune a backtracking tree.',
        'gas jump|指出可以整段排除的候选点。|Identify whole blocks of candidates you can skip.',
        'decode coin-combos|检查空方案和遍历顺序。|Check the empty solution and the order of iteration.',
        'edit grid-cost|只留一行状态时，哪些值会被过早覆盖？|Which values get overwritten too early in a one-row table?',
        'two-colors zero-one|检查入队次序和重复访问条件。|Reason about enqueue order and revisits.',
        'edge-budget network-diameter|对比限制边数和限制中间点。|Compare a bound on edges with a bound on intermediate vertices.',
        'threshold rank-pairs|用排序消除一个维度。|Use sorting to eliminate one dimension.',
        'segment cycle-edge|为在线更新选择合适的数据结构。|Choose a data structure for online updates.',
      ]),
  },
]
export const planById = new Map(plans.map((plan) => [plan.id, plan]))
export const planLink = (id: string, language: string) => '#/plans/' + id + '?language=' + language
export function getPlan(p: Progress, id = p.plan?.id, language = p.plan?.language) {
  const plan = id ? planById.get(id) : undefined
  if (!plan) return
  const lang = language && plan.languages.includes(language) ? language : plan.languages[0]
  const days = plan.days(lang)
  const rows = days.flatMap((d) => d.rows)
  const todo = rows.filter((item) => !complete(p, item))
  return {
    plan,
    days,
    rows,
    lang,
    name: nameOf(lang),
    remaining: todo.length,
    next: todo[0],
    url: planLink(plan.id, lang),
  }
}
export function inPlan(p: Progress, q: Item) {
  if (!p.plan) return
  const active = getPlan(p)
  if (!active?.rows.some((row) => row.id === q.id)) return
  const index = active.days.findIndex((day) => day.rows.some((row) => row.id === q.id))
  const position = active.rows.findIndex((row) => row.id === q.id)
  const next = [...active.rows.slice(position + 1), ...active.rows.slice(0, position)].find(
    (item) => !complete(p, item),
  )
  return { ...active, index, next }
}
export function nextPractice(p: Progress, q: Item) {
  const context = inPlan(p, q)
  return context ? context.next : nextItem(p, q)
}
