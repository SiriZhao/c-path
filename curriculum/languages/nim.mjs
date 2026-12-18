import { language } from '../language.mjs'

export default language({
  id: 'nim',
  name: 'Nim',
  ext: 'nim',
  group: 'systems',
  summary: [
    '用序列、迭代器和类型推断组织程序。',
    'Use sequences, iterators and inferred types to express data transformations.',
  ],
  template: String.raw`import std/[strutils, sequtils, algorithm, math, tables, sets]

proc solve(a: seq[int]): int =
  §

for line in stdin.lines:
  let values = line.splitWhitespace().map(parseInt)
  if values.len > 0:
    echo solve(values)`,
  demo: String.raw`import std/[strutils, sequtils, algorithm, tables]

§`,
  stub: String.raw`0`,
  lessons: String.raw`
拼成一个输出行¦Build one line of output¦let stop = 7↵echo "S" & «$stop»¦S7¦stop¦"stop"¦给站点编号加一个字母前缀，先把整数转换成文本。¦Add a letter prefix to the stop number. Convert the number to text first.¦前缀运算符 $ 给出字符串表示。& 拼接同类型的字符串。若只需要输出，也可以让 echo 接收多个参数。¦The prefix dollar operator produces a string. The ampersand joins strings. When printing directly, echo can also take several arguments.
取出整组¦Count complete sets¦let n = 17↵echo n «div» 5¦3¦mod¦/¦分成五个一组，只要整数组数。¦Make sets of five and print the number of complete sets.¦div 对整数求商，mod 产生余数。斜杠做浮点除法，所以同样的参数会得到 3.4。¦div gives an integer quotient and mod gives the remainder. A slash selects floating-point division, which would produce 3.4.
条件也能产生值¦Use a conditional as a value¦let temp = 0↵let flag = if temp «<» 0: "ice" else: "ok"↵echo flag¦ok¦<=¦==¦低于零时才发出结冰预警，零是这条规则的边界。¦Raise the ice alert strictly below zero. Zero tests the boundary.¦这里的 if 是表达式，两个分支都产生字符串。先用 let 一次性绑定结果，就不需要暂存的可变变量。¦Both branches of this if expression yield a string. Binding the result with let avoids a temporary mutable variable.
包含终点吗¦Where does the range stop?¦var total = 0↵for i in 1 «..<» 5:↵  total += i↵echo total¦10¦..¦..^¦从 1 起加到 4，让 5 成为不参与计算的边界。¦Sum from one through four. Keep five as the excluded endpoint.¦..< 表示右端开放。使用 .. 会把 5 也加进去。遍历数组下标时，直接写 0 ..< a.len 即可。¦The half-open form ..< excludes five. Two dots alone would include it. The idiom 0 ..< a.len visits exactly the valid indices.
原地更新参数¦Update an argument in place¦proc advance(n: «var» int) =↵  inc n↵var x = 6↵advance(x)↵echo x¦7¦let¦static¦让过程修改调用者保存的整数。¦Allow a procedure to update the caller's integer.¦var 参数要求可写的实参。传入字面量或 let 绑定会在编译时被拒绝，适合明确标出修改意图。¦A var parameter requires a writable argument. A literal or a let binding will fail at compile time, making mutation explicit at the call site.
从末尾取元素¦Index from the back¦let names = @["a", "b", "c", "d"]↵echo names[«^2»]¦c¦^1¦1¦找到倒数第二个元素，不要写死正向下标。¦Select the penultimate value without hard-coding its forward index.¦反向下标 ^1 指最后一个元素，^2 指倒数第二个。空序列没有合法末项，访问前可以先检查 len。¦A backwards index of ^1 names the last item and ^2 the one before it. Check the length first when an empty sequence is possible.
按空白切词¦Split on whitespace¦let s = "a   b c"↵echo s.«splitWhitespace()».len¦3¦split(' ')¦strip()¦把连续三个空格当作一个分隔区间，不要产生空单词。¦Treat the run of three spaces as a single separator without creating empty words.¦splitWhitespace 会合并连续空白并跳过首尾空白。指定单个分隔字符的 split 则会保留相邻分隔符之间的空段。¦splitWhitespace collapses whitespace runs and skips outer whitespace. Splitting on one specific character also returns empty fields between adjacent separators.
给可变迭代器写值¦Write through an iterator¦var nums = @[2, 3]↵for x in nums.«mitems»:↵  x *= 3↵echo nums[0]¦6¦items¦pairs¦通过循环变量直接修改序列中的每个元素。¦Update each sequence element through the loop variable.¦mitems 为每个元素提供可写的访问方式。普通 items 用于读取，pairs 则同时给出下标和值。¦mitems yields writable references. Ordinary items gives read access, while pairs yields an index alongside each value.
累计单词频次¦Increment a word count¦var t = initTable[string, int]()↵for w in ["go", "by", "go"]:↵  t[w] = t.getOrDefault(w, «0») + 1↵echo t["go"]¦2¦1¦-1¦每个新单词在第一次出现前的次数是多少？¦What count should a word have just before its first appearance?¦getOrDefault 在键不存在时返回约定的初值。真正写入表的是左侧的赋值。去掉默认读取而直接索引缺失键会引发异常。¦getOrDefault supplies the starting value for a missing key. The assignment writes to the table. A direct read of a missing key would raise an exception.
排序后保留原序¦Preserve the original order¦let a = @[3, 1, 2]↵let b = a.«sorted»()↵echo a[0], " ", b[0]¦3 1¦sort¦reversed¦需要一份从小到大排序的新序列，输入是只读绑定。¦Build an ascending sequence while leaving a read-only binding untouched.¦sorted 返回排序结果，sort 则要求可修改的参数并原地操作。保留原序的成本是一份额外存储。¦sorted returns a sorted copy. In-place sort requires mutable storage. The extra sequence is the cost of retaining the original order.
筛选后再映射¦Filter before mapping¦let values = @[-3, 0, 4, 5]↵let b = values.filterIt(«it > 0»).mapIt(it * it)↵echo b.len, " ", b[0]¦2 16¦it >= 0¦it != 0¦保留严格为正的数，输出平方序列的长度和首项。¦Keep strictly positive numbers and report the length and first value of the squares.¦filterIt 用 it 代表当前元素。先选出 4 和 5，再计算平方，首项才会是 16。先平方会丢失符号信息。¦The template binds it to the current value. Filtering leaves four and five, so the first square is sixteen. Squaring first would lose the sign.
延迟执行的顺序¦Cleanup order¦var log = ""↵block:↵  defer: log.add('A')↵  «defer»: log.add('B')↵  log.add('C')↵echo log¦CBA¦block¦discard¦先写正常流程的 C，离开代码块时再依次写 B 和 A。¦Write C during normal execution, then append B and A as the block finishes.¦同一作用域中的 defer 按注册顺序的逆序执行。B 注册得晚，离开块时反而先执行，适合按依赖顺序释放资源。¦Deferred actions run in reverse order within a scope. B was registered last and therefore runs first at exit, matching the order often needed for cleanup.
`,
  answers: String.raw`
a[0] + a[1]
a[0] * a[1] - a[2]
60 * a[0] + a[1]
(a[0] + a[1] - 1) div a[1]
a[0] div 10 mod 10
(a[0] + a[1]) mod 24
a.sorted()[1]
if a[0] == 0: 0 else: 8 + 3 * (a[0] - 1)
cmp(a[0], a[1])
a[0] * (a[0] + 1) div 2
a[1] div a[2] - (a[0] - 1) div a[2]
var x = a[0]↵while x > 0:↵  result += x mod 10↵  x = x div 10
gcd(a[0], a[1])
let y = a[0]↵if y mod 400 == 0 or (y mod 4 == 0 and y mod 100 != 0): 29 else: 28
if a[0] < 2: return 0↵var i = 2↵while i * i <= a[0]:↵  if a[0] mod i == 0: return 0↵  inc i↵return 1
max(a) - min(a)
a.find(max(a))
for i in 1 ..< a.len:↵  if a[i] > a[i-1]: inc result
for i in countdown(a.high, 0):↵  if a[i] != 0: return i↵return -1
a.countIt(it < 0)
for i, x in a:↵  result += (if i mod 2 == 0: x else: -x)
var total = 0↵for x in a:↵  total += x↵  result = max(result, -total)
var run = 1↵result = 1↵for i in 1 ..< a.len:↵  run = if a[i] > a[i-1]: run + 1 else: 1↵  result = max(result, run)
for i in 1 ..< a.len:↵  if a[i] == a[i-1]: inc result
a.toHashSet.len
var freq = initCountTable[int]()↵for x in a: freq.inc x↵return freq.largest[1]
let freq = a.toCountTable↵for x in a:↵  if freq[x] == 1: return x↵return -1
a.sorted()[(a.len - 1) div 2]
let b = a.sorted()↵result = high(int)↵for i in 1 ..< b.len: result = min(result, b[i] - b[i-1])
a.sorted()[^3 .. ^1].sum
var low = a[0]↵for x in a:↵  result = max(result, x - low)↵  low = min(low, x)
result = a[0]↵for x in a:↵  if (abs(x), x) < (abs(result), result): result = x
var seen = initCountTable[int]()↵for x in a:↵  result += seen[-x]↵  seen.inc x
var last = a[0]↵result = last↵for i in 1 ..< a.len:↵  last = max(a[i], last + a[i])↵  result = max(result, last)
var l = 0↵var r = a.high↵while l < r:↵  result = max(result, (r-l) * min(a[l], a[r]))↵  if a[l] < a[r]: inc l↵  else: dec r
var prev = 0↵for x in a:↵  (prev, result) = (result, max(result, prev + x))
`,
})
