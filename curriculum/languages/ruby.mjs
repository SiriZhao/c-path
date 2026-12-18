import { language } from '../language.mjs'
export default language({
  id: 'ruby',
  name: 'Ruby',
  ext: 'rb',
  group: 'web',
  summary: ['围绕块、枚举器和哈希表练习表达式。', 'Learn to combine blocks, enumerators and hashes.'],
  stub: '0',
  template:
    'def solve(a)\n  §\nend\n\nSTDIN.each_line do |line|\n  puts solve(line.split.map(&:to_i)) unless line.strip.empty?\nend',
  demo: '§',
  lessons: String.raw`
按词拆分¦Split into words¦puts "7   4".split.map(&:«to_i»).sum¦11¦to_s¦size¦split 会合并空白，接着要把每个词转换为整数。¦split groups whitespace. Convert each word to an integer next.¦&:to_i 会把同名方法应用到每个元素。改成 map { |x| Integer(x) }，比较两种写法对非法数字的处理。¦The symbol shorthand sends to_i to each word. Try map { |x| Integer(x) } and compare how invalid input is handled.
整数的商¦Integer quotients¦puts 7.«fdiv»(2)¦3.5¦div¦modulo¦两个整数也能直接求浮点商。¦Ask two integers for a floating-point quotient.¦div 给出向下取整的商，modulo 给出余数。fdiv 明确要求浮点计算。试试负数。¦div floors the quotient and modulo returns the remainder. fdiv explicitly requests floating-point division. Try a negative dividend.
真假判断¦Truthiness¦n = «0»↵puts n ? 1 : 2¦1¦nil¦false¦在 Ruby 中，数字零能否使条件成立？¦Does zero satisfy a condition in Ruby?¦只有 false 和 nil 被视为假，零和空字符串都是真值。判断空数组时应调用 empty?。¦Only false and nil are falsy. Zero and the empty string are truthy. Use empty? to test whether an array is empty.
终点是否算入¦Range boundaries¦puts (1«...»4).sum¦6¦..¦+¦要让区间仅包含 1、2、3。¦Include 1, 2 and 3 only.¦三个点排除终点，两个点包含终点。用 to_a 可以直接核对成员。¦Three dots exclude the endpoint. Two include it. Inspect the members with to_a.
块返回什么¦Block results¦a = [2, 4, 6]↵puts a.«map» { |x| x / 2 }.sum¦6¦each¦select¦希望得到每个元素减半后的新数组。¦Build a fresh array containing the halves.¦map 收集块的返回值，each 返回原数组，select 则按真假保留原元素。依次打印中间结果会很直观。¦map collects block results. each returns the receiver and select retains original items by truthiness. Inspect the intermediate arrays.
尾部下标¦Index from the end¦puts [8, 5, 3][«-2»]¦5¦-1¦0¦从末尾往前找第二个元素。¦Find the second item from the end.¦−1 是末项，−2 是倒数第二项。越界时 [] 返回 nil，fetch 则可以抛出异常或提供默认值。¦Index −1 selects the last item and −2 the previous one. An out-of-range lookup yields nil. Try fetch for stricter handling.
非破坏性操作¦Keeping the original¦s = "radar!"↵t = s.«reverse»↵puts s[0] + t[0]¦r!¦reverse!¦upcase¦反转副本，保留 s 的开头。¦Reverse a copy and keep the initial character of s.¦reverse 返回新串，reverse! 修改自身。感叹号往往提示更危险的版本，具体行为要看方法。¦reverse returns a new string while reverse! mutates the receiver. A bang often flags a more consequential variant. Check each method’s contract.
滑动窗口¦Sliding groups¦a = [1, 8, 5, 3]↵puts a.«each_cons»(2).map(&:sum).max¦13¦each_slice¦take¦构造长度为 2 的所有连续窗口，允许重叠。¦Form all overlapping windows of two elements.¦each_cons 每次向前一步，each_slice 一次跳过整组。8 和 5 恰好跨过分组边界，按组切分就会漏掉它们。¦each_cons advances by one. each_slice consumes whole groups. The winning pair, 8 and 5, straddles a group boundary.
计数初始值¦Hash defaults¦h = Hash.new(«0»)↵"aba".each_char { |c| h[c] += 1 }↵puts h["a"]¦2¦1¦-1¦首次读取未见字符时希望得到零次。¦A character unseen so far should count as zero.¦默认值为整数时 += 会把新值写回键。若默认值是可变数组，多个键可能共享同一对象，可改用构造块。¦With an integer default, += writes the new count back. A mutable array default would be shared across missing keys. Use a block to allocate separate arrays.
自定义关键字¦Sorting by a key¦puts [-8, 3, 5].«min_by»(&:abs)¦3¦max_by¦sort_by¦想按绝对值选择一个原始元素。¦Select an original value using absolute distance as the key.¦min_by 只比较块的结果，返回对应原值，无需将整组排序。改为负的 −3 验证返回符号。¦min_by compares block results but returns the original element without sorting the whole array. Change 3 to −3 to verify the sign.
过滤再变换¦Filter and transform¦a = [1, 2, 3, 4]↵puts a.«filter_map» { |x| x * x if x.even? }.sum¦20¦select¦reject¦只保留偶数的平方，忽略块返回的 nil。¦Keep squares of even numbers and drop nil results.¦filter_map 收集真值结果。select 只会留下原来的 2 和 4，求和为 6。试着让块返回 0，它仍然会被保留。¦filter_map collects truthy results. select would retain the original 2 and 4 for a total of 6. A zero result is retained too.
延迟求值¦Lazy enumeration¦puts (1..50).lazy.map { |n| n * n }.«first»(3).sum¦14¦drop¦take_while¦只需要最前面三个平方数。¦Request only the first three squares.¦lazy 将中间计算推迟到请求结果时。first(3) 收集三项后停止。把打印语句放进块里观察到底执行了几次。¦lazy postpones work until a result is requested. first(3) stops after collecting three. Put a print inside the block to count evaluations.`,
  answers: String.raw`
a.sum
a[0] * a[1] - a[2]
60 * a[0] + a[1]
(a[0] + a[1] - 1) / a[1]
a[0] / 10 % 10
a.sum % 24
a.sort[1]
a[0].zero? ? 0 : 8 + 3 * (a[0] - 1)
a[0] <=> a[1]
(1..a[0]).sum
l, r, k = a↵r / k - (l - 1) / k
a[0].digits.sum
a[0].gcd(a[1])
y = a[0]↵leap = y % 400 == 0 || (y % 4 == 0 && y % 100 != 0)↵leap ? 29 : 28
n = a[0]↵n > 1 && (2..Integer.sqrt(n)).none? { |d| n % d == 0 } ? 1 : 0
a.max - a.min
a.index(a.max)
a.each_cons(2).count { |x, y| y > x }
a.rindex { |x| !x.zero? } || -1
a.count(&:negative?)
a.each_with_index.sum { |x, i| i.even? ? x : -x }
s = need = 0↵a.each { |x| s += x; need = [need, -s].max }↵need
best = len = 1↵a.each_cons(2) do |x, y|↵  len = y > x ? len + 1 : 1↵  best = [best, len].max↵end↵best
a.each_cons(2).count { |x,y| x == y }
a.uniq.size
a.tally.values.max
freq = a.tally↵a.find { |x| freq[x] == 1 } || -1
a.sort[(a.size - 1) / 2]
a.sort.each_cons(2).map { |x,y| y - x }.min
a.max(3).sum
low, best = a.first, 0↵a.each { |x| best = [best, x - low].max; low = [low, x].min }↵best
a.min_by { |x| [x.abs, x] }
seen = Hash.new(0)↵pairs = 0↵a.each { |x| pairs += seen[-x]; seen[x] += 1 }↵pairs
best = tail = a.first↵a.drop(1).each do |x|↵  tail = [x, tail + x].max↵  best = [best, tail].max↵end↵best
i, j, best = 0, a.size - 1, 0↵while i < j↵  best = [best, (j-i) * [a[i], a[j]].min].max↵  a[i] < a[j] ? i += 1 : j -= 1↵end↵best
prev = best = 0↵a.each { |x| prev, best = best, [best, prev + x].max }↵best`,
})
