// The lesson stays readable Python. For a custom run we also execute a copy
// with observation points inserted after the relevant state transitions.
// Only parsed integers and a restricted lowercase word reach the source.
type Pair = [string, string]
type Field = {
  label: Pair
  initial: string
  other: string
  min: number
  max: number
  low: number
  high: number
  word?: boolean
}
type Setup = { fields: Field[]; state: string }
export type Frame = { cells: string[]; caption: string[]; active?: number[] }
export type Diagram = {
  nodes: { x: number; y: number; label: string }[]
  edges: [number, number, number?][]
  directed?: boolean
}
const field = (
  zh: string,
  en: string,
  initial: string,
  other: string,
  low = 1,
  high = 8,
  min = -99,
  max = 99,
): Field => ({
  label: [zh, en],
  initial,
  other,
  low,
  high,
  min,
  max,
})
const value = (zh: string, en: string, a: number, b: number, min = -99, max = 99) =>
  field(zh, en, String(a), String(b), 1, 1, min, max)
const numbers = (a: string, b: string, min = 1) => field('数组', 'Array', a, b, min)
const sorted = (a: string, b: string, min = 1) => field('非递减数组', 'Sorted array', a, b, min)
const setup = (state: string, ...fields: Field[]): Setup => ({ state, fields })
export const experiments: Record<number, Setup> = {
  1: setup(
    'p',
    numbers('3 -2 6 4', '6 1 -3 4 2'),
    field('闭区间的左右下标，从 0 开始', 'First and last index, starting at 0', '1 3', '0 2', 2, 2, 0, 7),
  ),
  2: setup('a', sorted('1 3 5 7 8', '-2 1 4 5 9', 2), value('目标和', 'Target sum', 10, 3, -198, 198)),
  3: setup('a', sorted('1 4 4 6 9', '0 2 4 8'), value('待查值', 'Search key', 4, 5)),
  4: setup('a', numbers('3 1 4 2', '7 5 5 1 3')),
  5: setup('seen', numbers('7 4 2 7 4', '2 4 1 3 4 2')),
  6: setup('wait', field('每日气温', 'Daily temperatures', '22 20 24 23', '18 19 19 17 20')),
  7: setup('a / out', numbers('2 5 1 4 3', '8 3 4 6 1 7'), value('窗口宽度', 'Window size', 3, 2, 1, 8)),
  8: setup(
    'nxt',
    field(
      '从 0 出发的节点顺序，每个编号只用一次',
      'Node order starting with 0, without repeated IDs',
      '0 2 1 3',
      '0 3 1 4 2',
      1,
      8,
      0,
      7,
    ),
  ),
  9: setup('p', { ...field('小写英文字母', 'Lowercase letters', 'ababc', 'ababaca', 1, 12), word: true }),
  10: setup(
    'a',
    field(
      '按层输入节点值，-1 表示空位',
      'Level order, with -1 for an empty slot',
      '4 2 6 -1 3',
      '2 5 1 4 3 -1 8',
      1,
      7,
      -1,
      99,
    ),
  ),
  11: setup('h', numbers('7 2 5 9 1', '4 8 8 1 7 6'), value('求第几大', 'Rank from largest', 3, 2, 1, 8)),
  12: setup(
    'visit',
    field('可选的正整数', 'Positive integers', '2 3 5', '1 2 3 4', 1, 6, 1, 30),
    value('目标和', 'Target sum', 5, 5, 0, 180),
  ),
  13: setup(
    'events',
    field(
      '活动时间，每两个数表示开始和结束',
      'Start and end times in pairs',
      '0 6 1 3 3 5 5 7',
      '2 7 1 2 2 4 3 5 6 8',
      2,
      12,
      0,
      99,
    ),
  ),
  14: setup('prev, curr', value('台阶数', 'Number of stairs', 4, 7, 1, 20)),
  15: setup(
    'best',
    field(
      '物品，每两个数表示重量和价值',
      'Items in weight and value pairs',
      '2 3 3 5',
      '1 3 2 4 3 8',
      2,
      10,
      1,
      99,
    ),
    value('背包容量', 'Capacity', 4, 5, 1, 10),
  ),
  16: setup(
    'd',
    field(
      '有向边，每两个数表示起点和终点',
      'Directed edges in start and end pairs',
      '0 1 0 2 1 3 2 3',
      '0 2 2 1 1 3',
      2,
      12,
      0,
      3,
    ),
    value('终点', 'Destination', 3, 3, 0, 3),
  ),
  17: setup(
    'd',
    field('依次输入 0→1、0→2、2→1 的权重', 'Weights for 0→1, 0→2 and 2→1', '9 1 2', '3 2 5', 3, 3, 0, 99),
  ),
  18: setup(
    'parent',
    field(
      '依次输入 0–1、1–2、0–2、2–3 的权重',
      'Weights for 0–1, 1–2, 0–2 and 2–3',
      '1 2 3 4',
      '8 2 3 1',
      4,
      4,
      0,
      99,
    ),
  ),
  19: setup(
    'base, power, result',
    value('底数', 'Base', 3, 5, -99, 99),
    value('指数', 'Exponent', 13, 8, 0, 999),
  ),
  20: setup('tree', numbers('2 1 3 4 2 5', '5 -1 3 2 8'), value('取前几项', 'Prefix length', 5, 4, 0, 8)),
}

export class ParameterError extends Error {
  text: Pair
  constructor(zh: string, en: string) {
    super(en)
    this.text = [zh, en]
  }
}

export function limits(f: Field): Pair {
  if (f.word) return ['1 至 12 个字母 a–z', '1 to 12 letters, a–z']
  const count = f.low === f.high ? f.low : f.low + '–' + f.high
  return [
    count + ' 个整数，范围 ' + f.min + ' 至 ' + f.max,
    count + (count === 1 ? ' integer' : ' integers') + ' from ' + f.min + ' to ' + f.max,
  ]
}

function decode(f: Field, raw: string) {
  const text = raw.trim()
  const invalid = () => {
    const hint = limits(f)
    throw new ParameterError(f.label[0] + '需要 ' + hint[0] + '。', f.label[1] + ' requires ' + hint[1] + '.')
  }
  if (f.word) {
    if (!/^[a-z]{1,12}$/.test(text)) invalid()
    return []
  }
  const parts = text.split(/[\s,，]+/)
  if (parts.length < f.low || parts.length > f.high || parts.some((n) => !/^[-+]?\d+$/.test(n))) invalid()
  const result = parts.map(Number)
  if (result.some((n) => n < f.min || n > f.max)) invalid()
  return result
}

const prelude = `import json as _json
def _frame(row, active, zh, en):
    data = [[str(x) if x != float("inf") else "∞" for x in row], list(active), zh, en]
    print("@@trace" + _json.dumps(data))
`
function list(a: number[]) {
  return '[' + a.join(', ') + ']'
}
function pairs(a: number[]) {
  if (a.length % 2) throw new ParameterError('请把数字两两配对。', 'Each item needs two numbers.')
  return Array.from({ length: a.length / 2 }, (_, i) => [a[2 * i], a[2 * i + 1]] as [number, number])
}
function tuples(rows: number[][]) {
  return '[' + rows.map((row) => '(' + row.join(', ') + ')').join(', ') + ']'
}

export function buildTrace(number: number, example: string, raw: string[]) {
  const { fields } = experiments[number]
  const [a, second = []] = fields.map((f, i) => decode(f, raw[i] ?? ''))
  const [k, right] = second
  let source = example,
    graph: Diagram | undefined
  const points: [string, string][] = []
  function replace(key: string, value: string) {
    if (!source.includes(key)) throw Error('Trace template changed in lesson ' + number + ' at ' + key)
    source = source.replace(key, () => value)
  }
  function array(original: string) {
    replace(original, list(a))
  }
  function after(key: string, code: string) {
    points.push([key, code])
  }
  function rank() {
    if (k > a.length)
      throw new ParameterError('这个值不能超过数组长度。', 'This value cannot exceed the array length.')
  }
  if ((number === 2 || number === 3) && a.some((v, i) => i > 0 && v < a[i - 1]))
    throw new ParameterError(
      '请按从小到大的顺序输入，可以有重复值。',
      'Enter the array in ascending order. Equal values are fine.',
    )
  switch (number) {
    case 1:
      if (k > right || right >= a.length)
        throw new ParameterError(
          '左下标不能大于右下标，两端都要在数组内。',
          'Use a nonempty range inside the array.',
        )
      array('[3, -2, 6, 4]')
      replace('p[4] - p[1]', 'p[' + (right + 1) + '] - p[' + k + ']')
      after('p = [0]', '_frame(p,[0],"空前缀的和为 0。","Start with the empty prefix.")')
      after(
        '    p.append(p[-1] + x)',
        '    _frame(p,[len(p)-1],f"加入 {x}，前缀和变为 {p[-1]}。",f"Add {x} to reach {p[-1]}.")',
      )
      after(
        'print(p[' + (right + 1) + '] - p[' + k + '])',
        '_frame(p,[' +
          k +
          ',' +
          (right + 1) +
          '],f"扣除前 ' +
          k +
          ' 项，得到 {p[' +
          (right + 1) +
          ']-p[' +
          k +
          ']}。",f"Subtract the first ' +
          k +
          ' entries to get {p[' +
          (right + 1) +
          ']-p[' +
          k +
          ']}.")',
      )
      break
    case 2:
      array('[1, 3, 5, 7, 8]')
      replace('s == 10', 's == ' + k)
      replace('s < 10', 's < ' + k)
      after(
        '    s = a[l] + a[r]',
        '    _frame(a,[l,r],f"{a[l]} + {a[r]} = {s}。" + ("恰好等于目标。" if s == ' +
          k +
          ' else "和偏小，左指针右移。" if s < ' +
          k +
          ' else "和偏大，右指针左移。"),f"{a[l]} + {a[r]} = {s}. " + ("Target reached." if s == ' +
          k +
          ' else "Too small. Move the left pointer right." if s < ' +
          k +
          ' else "Too large. Move the right pointer left."))',
      )
      after(
        '        r -= 1',
        'else:\n    _frame(a,[],"指针已相遇，没有满足条件的数对。","The pointers meet without a match.")',
      )
      break
    case 3:
      array('[1, 4, 4, 6, 9]')
      replace('a[mid] < 4', 'a[mid] < ' + k)
      after(
        '    mid = (lo + hi) // 2',
        '    _frame(a,[mid],f"查找区间 [{lo}, {hi})。比较 a[{mid}] = {a[mid]} 和 ' +
          k +
          '。",f"Search [{lo}, {hi}). Compare a[{mid}] = {a[mid]} with ' +
          k +
          '.")',
      )
      after(
        'print(lo)',
        '_frame(a,[lo],f"插入位置为 {lo}。" + ("新值排在末尾。" if lo==len(a) else "右侧各值都不小于目标。"),f"Insert at {lo}. " + ("The new value comes last." if lo==len(a) else "Everything to its right is at least the target."))',
      )
      break
    case 4:
      array('[3, 1, 4, 2]')
      after('a = ' + list(a), '_frame(a,[0],"第一项自成有序区。","The first item forms a sorted prefix.")')
      after(
        '        j -= 1',
        '        _frame(a,[j,j+1],f"暂存 {key}，把 {a[j]} 向右移一格。",f"Hold {key} aside and shift {a[j]} one place right.")',
      )
      after(
        '    a[j] = key',
        '    _frame(a,[j],f"插入 {key}，前 {i+1} 项已有序。",f"Insert {key}. The first {i+1} items are sorted.")',
      )
      break
    case 5:
      array('[7, 4, 2, 7, 4]')
      after(
        '        print(x)',
        '        _frame(sorted(seen),[sorted(seen).index(x)],f"{x} 已经出现过，停止查找。",f"We have already seen {x}. Stop here.")',
      )
      after(
        '    seen.add(x)',
        '    _frame(sorted(seen),[sorted(seen).index(x)],f"新值 {x} 加入集合。这里按大小展示集合。",f"Add {x} to the set, shown in sorted order.")\nelse:\n    _frame(sorted(seen),[],"没有重复值。","All values are distinct.")',
      )
      break
    case 6:
      array('[22, 20, 24, 23]')
      after(
        '        wait[j] = i - j',
        '        _frame(wait,[j],f"{a[j]}° 后等了 {i-j} 天，遇到 {x}°。",f"After {a[j]}°, it takes {i-j} days to reach {x}°.")',
      )
      after(
        '    stack.append(i)',
        '    _frame(wait,stack,f"第 {i+1} 天入栈。高亮的日期还在等升温。",f"Push day {i+1}. Highlighted days are still waiting for warmer weather.")',
      )
      break
    case 7:
      rank()
      array('[2, 5, 1, 4, 3]')
      replace('i-3', 'i-' + k)
      replace('i >= 2', 'i >= ' + (k - 1))
      after(
        '    q.append(i)',
        '    _frame(a,q,f"高亮的是候选下标 {list(q)}，队首的值为 {a[q[0]]}。",f"Candidate indices {list(q)}. The value at the front is {a[q[0]]}.")',
      )
      after(
        'out.append(a[q[0]])',
        '    if out: _frame(out,[len(out)-1],f"窗口最大值 {out[-1]} 写入结果。",f"Append the window maximum, {out[-1]}.")',
      )
      break
    case 8: {
      if (a[0] !== 0 || new Set(a).size !== a.length || Math.max(...a) >= a.length)
        throw new ParameterError(
          '从 0 开始，恰好用一次 0 至 ' + (a.length - 1) + ' 的每个编号。',
          'Start at 0 and use each ID from 0 through ' + (a.length - 1) + ' exactly once.',
        )
      const nxt = a.map(() => -1)
      for (let i = 1; i < a.length; i++) nxt[a[i - 1]] = a[i]
      replace('[2, 3, 1, -1]', list(nxt))
      const move =
        '_frame(nxt,[slow,fast],f"慢指针在 {slow}，"+(f"快指针在 {fast}。" if fast!=-1 else "快指针已走出链表。"),f"Slow is at {slow}. "+(f"Fast is at {fast}." if fast!=-1 else "Fast has left the list."))'
      after('slow = fast = 0', move)
      after('    fast = nxt[nxt[fast]]', '    ' + move)
      after(
        'print(slow)',
        '_frame(nxt,[slow],f"中点编号为 {slow}。偶数长度取后一个中点。",f"Node {slow} is the middle. For even lengths, take the second middle node.")',
      )
      graph = {
        directed: true,
        nodes: nxt.map((_, i) => ({
          x: a.length === 1 ? 180 : 22 + (a.indexOf(i) * 316) / (a.length - 1),
          y: 28,
          label: String(i),
        })),
        edges: a.slice(1).map((v, i) => [a[i], v]),
      }
      break
    }
    case 9:
      replace('"ababc"', JSON.stringify(raw[0].trim()))
      after(
        'p = [0] * len(s)',
        '_frame(p,[0],"单个字符没有非空的真前后缀。","A single letter has no nonempty proper border.")',
      )
      after(
        '        j = p[j-1]',
        '        _frame(p,[i,j],f"{s[i]} 未匹配，尝试长度为 {j} 的前缀。",f"Mismatch at {s[i]}. Fall back to a prefix of length {j}.")',
      )
      after(
        '    p[i] = j + (s[i] == s[j])',
        '    _frame(p,[i],f"{s[:i+1]} 的最长相同真前后缀长度为 {p[i]}。",f"The longest proper prefix that also ends {s[:i+1]} has length {p[i]}.")',
      )
      break
    case 10: {
      if (a[0] === -1 || a.some((n, i) => i > 0 && n !== -1 && a[Math.floor((i - 1) / 2)] === -1))
        throw new ParameterError(
          '根节点要有值，空节点下面不能挂子节点。',
          'Give the root a value. An empty node cannot have children.',
        )
      array('[4, 2, 6, -1, 3]')
      after(
        '    total = 0',
        '    _level=list(q)\n    _frame(a,_level,f"本层先取队列中的 {len(q)} 个节点。",f"Take the first {len(q)} nodes for this level.")',
      )
      after(
        '    sums.append(total)',
        '    _frame(a,_level,f"第 {len(sums)} 层的和为 {total}。",f"Level {len(sums)} sums to {total}.")',
      )
      graph = {
        nodes: a.map((x, i) => ({
          x: [180, 94, 266, 51, 137, 223, 309][i],
          y: i === 0 ? 22 : i < 3 ? 72 : 122,
          label: x === -1 ? '' : String(x),
        })),
        edges: a.flatMap((x, i) => (i && x !== -1 ? [[Math.floor((i - 1) / 2), i] as [number, number]] : [])),
      }
      break
    }
    case 11:
      rank()
      array('[7, 2, 5, 9, 1]')
      replace('len(h) > 3', 'len(h) > ' + k)
      after(
        '        heapq.heappop(h)',
        '    _frame(h,[0],f"读入 {x}，堆中保留 {len(h)} 项，堆顶是 {h[0]}。",f"Read {x}. Keep {len(h)} entries with {h[0]} at the root.")',
      )
      break
    case 12:
      array('[2, 3, 5]')
      replace('visit(0, 5)', 'visit(0, ' + k + ')')
      after(
        'def visit(i, need):',
        '    _frame(a,[i],f"已决定前 {i} 项，还差 {need}。"+("超过目标，剪枝。" if need<0 else ("计入一组。" if need==0 else "这条分支没有解。") if i==len(a) else "先尝试选它，再尝试跳过。"),f"Decided {i} items. Remaining sum {need}. "+("Overshot. Prune this branch." if need<0 else ("Count a match." if need==0 else "No match on this branch.") if i==len(a) else "Include the next item, then try skipping it."))',
      )
      break
    case 13: {
      const events = pairs(a)
      if (events.some(([x, y]) => y <= x))
        throw new ParameterError('每场活动都要先开始，再结束。', 'Each event must end after it starts.')
      replace('[(0, 6), (1, 3), (3, 5), (5, 7)]', tuples(events))
      after('end = count = 0', '_ordered = sorted(events, key=lambda p: p[1])\n_index = -1')
      after(
        'for l, r in sorted(events, key=lambda p: p[1]):',
        '    _index += 1\n    _frame([f"{x}–{y}" for x,y in _ordered],[_index],f"上次结束于 {end}，本次开始于 {l}。" + ("可以安排。" if l>=end else "时间冲突，跳过。"),f"Free from {end}. This event starts at {l}. " + ("Take it." if l>=end else "It overlaps. Skip it."))',
      )
      break
    }
    case 14:
      replace('range(2, 5)', 'range(2, ' + (a[0] + 1) + ')')
      after(
        'prev, curr = 1, 1',
        '_frame([prev,curr],[1],"走到第 0 级和第 1 级都只有一种方法。","There is one way to reach step zero and one way to reach step one.")',
      )
      after(
        '    prev, curr = curr, prev + curr',
        '    _frame([prev,curr],[1],f"第 {i} 级有 {curr-prev} + {prev} = {curr} 种走法。",f"Step {i} has {curr-prev} + {prev} = {curr} ways.")',
      )
      break
    case 15:
      replace('[(2, 3), (3, 5)]', tuples(pairs(a)))
      replace('[0] * 5', '[0] * ' + (k + 1))
      replace('range(4,', 'range(' + k + ',')
      replace('print(best[4])', 'print(best[' + k + '])')
      after(
        'in ' + tuples(pairs(a)) + ':',
        '    _frame(best,[],f"新物品重 {weight}，价值 {value}。从最大容量向下更新。",f"Item weight {weight}, value {value}. Update from the largest capacity down.")',
      )
      after(
        '        best[size] = max(best[size], best[size - weight] + value)',
        '        _frame(best,[size],f"容量为 {size} 时，当前最高价值是 {best[size]}。",f"At capacity {size}, the best value so far is {best[size]}.")',
      )
      break
    case 16: {
      const edges = pairs(a)
      if (
        edges.some(
          ([u, v], i) =>
            u === v || edges.slice(0, i).some(([x, y]) => (x === u && y === v) || (x === v && y === u)),
        )
      )
        throw new ParameterError(
          '两点间只画一条单向边，起点和终点要不同。',
          'Use one directed edge per pair of different nodes.',
        )
      const adj = [0, 1, 2, 3].map((i) => edges.filter(([u]) => i === u).map(([, v]) => v))
      replace('[[1, 2], [3], [3], []]', '[' + adj.map(list).join(', ') + ']')
      replace('print(d[3])', 'print(d[' + k + '])')
      after(
        '    u = q.popleft()',
        '    _frame(d,[u],f"节点 {u} 出队，距离为 {d[u]}。",f"Dequeue node {u} at distance {d[u]}.")',
      )
      after(
        '            q.append(v)',
        '            _frame(d,[u,v],f"经由 {u} 首次到达 {v}，距离为 {d[v]}。",f"Reach {v} via {u} for the first time at distance {d[v]}.")',
      )
      after(
        'print(d[' + k + '])',
        '_frame(d,[' +
          k +
          '],"终点不可达，距离仍为 -1。" if d[' +
          k +
          ']<0 else f"最短路径包含 {d[' +
          k +
          ']} 条边。","Unreachable. The distance remains -1." if d[' +
          k +
          ']<0 else f"The shortest path uses {d[' +
          k +
          ']} edges.")',
      )
      graph = {
        nodes: vertices([
          [52, 74],
          [180, 24],
          [180, 124],
          [308, 74],
        ]),
        edges,
        directed: true,
      }
      break
    }
    case 17: {
      const [x, y, z] = a
      replace(
        '[[(1, 9), (2, 1)], [], [(1, 2)]]',
        '[' +
          tuples([
            [1, x],
            [2, y],
          ]) +
          ', [], ' +
          tuples([[1, z]]) +
          ']',
      )
      after(
        '    cost, u = heappop(heap)',
        '    _frame(d,[u],f"弹出到 {u} 的候选距离 {cost}。"+("已经过时，跳过。" if d[u]!=cost else "检查出边。"),f"Pop node {u} with distance {cost}. "+("Stale entry. Skip it." if d[u]!=cost else "Check outgoing edges."))',
      )
      after(
        '            heappush(heap, (d[v], v))',
        '            _frame(d,[u,v],f"经过 {u} 到 {v} 只需 {cost} + {w} = {d[v]}。",f"Via {u}, node {v} now costs {cost} + {w} = {d[v]}.")',
      )
      graph = {
        nodes: vertices([
          [60, 124],
          [300, 124],
          [180, 22],
        ]),
        edges: [
          [0, 1, x],
          [0, 2, y],
          [2, 1, z],
        ],
        directed: true,
      }
      break
    }
    case 18: {
      const edges: [number, number, number][] = [
        [0, 1, a[0]],
        [1, 2, a[1]],
        [0, 2, a[2]],
        [2, 3, a[3]],
      ]
      const ordered = edges.map(([u, v, w]) => [w, u, v]).sort((x, y) => x[0] - y[0])
      replace('[(1, 0, 1), (2, 1, 2), (3, 0, 2), (4, 2, 3)]', tuples(ordered))
      after(
        '        total += w',
        '    _frame(parent,[u,v],f"边 {u}–{v} 的权重为 {w}。"+(f"合并两个集合，总代价 {total}。" if x!=y else "两端已连通，跳过。"),f"Edge {u}–{v} costs {w}. "+(f"Merge components for a total of {total}." if x!=y else "Already connected. Skip this edge."))',
      )
      graph = {
        nodes: vertices([
          [30, 116],
          [118, 22],
          [200, 116],
          [326, 116],
        ]),
        edges,
      }
      break
    }
    case 19:
      replace('3, 13, 1', a[0] + ', ' + k + ', 1')
      after(
        'base, power, result = ' + a[0] + ', ' + k + ', 1',
        '_frame([base,power,result],[1],"从指数最低位开始。每一步都对 17 取余。","Read the exponent from the lowest bit. Work modulo 17.")',
      )
      after(
        '    power >>= 1',
        '    _frame([base,power,result],[2],f"底数平方后为 {base}，剩余指数 {power}，累积结果 {result}。",f"The squared base is {base}. Remaining exponent {power}, running result {result}.")',
      )
      break
    case 20:
      rank()
      array('[2, 1, 3, 4, 2, 5]')
      replace('[0] * 7', '[0] * ' + (a.length + 1))
      replace('i <= 6', 'i <= ' + a.length)
      replace('i, total = 5, 0', 'i, total = ' + k + ', 0')
      after(
        '        tree[i] += x',
        '        _frame(tree,[i],f"将 {x} 加入 tree[{i}]，现在为 {tree[i]}。",f"Add {x} to tree[{i}] to get {tree[i]}.")',
      )
      after(
        '    total += tree[i]',
        '    _frame(tree,[i],f"取出 tree[{i}]，累计为 {total}。",f"Include tree[{i}] for a running sum of {total}.")',
      )
      after(
        'print(total)',
        '_frame(tree,[],f"查询结束，前 ' +
          k +
          ' 项之和为 {total}。",f"The first ' +
          k +
          ' entries sum to {total}.")',
      )
      break
    default:
      throw Error('No experiment for ' + number)
  }
  let traced = source
  for (const [line, extra] of points) {
    if (!traced.includes(line + '\n')) throw Error('Unknown trace point in ' + number + ' at ' + line)
    traced = traced.replace(line + '\n', () => line + '\n' + extra + '\n')
  }
  return { source, program: prelude + traced, graph }
}
function vertices(coords: number[][]) {
  return coords.map(([x, y], i) => ({ x, y, label: String(i) }))
}

export function parseTrace(stdout: string) {
  const frames: Frame[] = []
  const output: string[] = []
  for (const line of stdout.trimEnd().split('\n')) {
    if (line.startsWith('@@trace')) {
      const [values, active, zh, en] = JSON.parse(line.slice(7)) as [string[], number[], string, string]
      frames.push({
        cells: values.map((v, i) => (active.includes(i) ? '*' + v : v)),
        caption: [zh, en],
        active,
      })
    } else output.push(line)
  }
  if (!frames.length) throw Error('Missing observation points')
  return { frames, output: output.join('\n') }
}
