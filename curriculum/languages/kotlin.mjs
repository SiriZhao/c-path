import { language } from '../language.mjs'
export default language({
  id: 'kotlin',
  name: 'Kotlin',
  ext: 'kt',
  group: 'web',
  summary: [
    '用空安全、数据类和集合操作写出简洁的程序。',
    'Use null safety, data classes and collection pipelines.',
  ],
  stub: 'return 0',
  template:
    'fun solve(a: List<Int>): Int {\n    §\n}\n\nfun main() {\n    generateSequence(::readLine).filter { it.isNotBlank() }.forEach { line ->\n        val a = line.trim().split(Regex("\\\\s+")).map { it.toInt() }\n        println(solve(a))\n    }\n}',
  demo: 'fun main() {\n    §\n}',
  lessons: String.raw`
可变与只读绑定¦Changing a binding¦«var» level = 2↵level += 1↵println(level)¦3¦val¦const val¦等级会增长，选择允许重新赋值的声明。¦The level increases. Choose a declaration that allows reassignment.¦val 让名字始终指向同一个值。若它指向可变列表，列表内容仍然可以改变。var 允许重新绑定。¦val prevents reassignment. A mutable list held in a val can still change its contents. var also permits rebinding.
字符串模板¦String templates¦val day = 4↵println("day «$day»")¦day 4¦day¦4th¦把已有变量插进一条简短的日期标签。¦Embed a variable in a short date label.¦美元符号后可以直接跟变量名。更复杂的表达式要用花括号包起来。试着让 day 加一后再显示。¦A dollar sign can introduce a variable name directly. Surround a more complex expression with braces. Try showing the next day.
多分支表达式¦A when expression¦val x = 6↵val zone = when (x) {↵    in «5..8» -> "mid"↵    else -> "edge"↵}↵println(zone)¦mid¦1..4¦7..9¦区间 5 到 8 内的值属于中段，包括两个端点。¦Label values five through eight as the middle zone, including both endpoints.¦when 按顺序匹配分支。用它赋值时要覆盖所有情况。把输入换成 8 测试右端点。¦when tests branches in order. As an expression it must cover all possibilities. Try eight to check the upper boundary.
步长与终点¦Steps and bounds¦var s = 0↵for (i in 1..6 step «2») s += i↵println(s)¦9¦1¦3¦从 1 开始隔一个取一个，选中的数都应是奇数。¦Take every other number from one, keeping just the odd values.¦step 表示相邻两次迭代的差。这里依次得到 1、3、5。若要倒数，可以从 5 downTo 1 开始。¦step gives the distance between successive values. This loop visits one, three and five. For descending order, start with 5 downTo 1.
默认参数与命名参数¦Default and named arguments¦fun fee(n: Int, rate: Int = 2) = n * rate↵println(fee(3, «rate» = 5))¦15¦n¦price¦保留数量 3，按名称覆盖默认单价。¦Keep the quantity at three and override the default rate by name.¦表达式函数体能推断返回类型。命名参数把数字的含义放到调用位置。去掉第二个参数会回到单价 2。¦An expression body allows return type inference. Naming an argument explains the number at the call site. Omitting it restores the rate of two.
处理空值¦Handling missing values¦val name: String? = null↵println(name?.length «?:» 0)¦0¦!! +¦+¦名字缺失时把长度视为零，避免强制解包。¦Treat a missing name as length zero without forcing a value.¦安全调用在对象为空时返回 null。Elvis 运算符只在左侧为空时计算右侧。空字符串本身仍然是一个值。¦A safe call returns null for a missing receiver. The Elvis operator computes its fallback only on null. An empty string is still a value.
只读视图与副本¦Read-only views and copies¦val a = mutableListOf(1, 2)↵val b: List<Int> = «a.toList()»↵a.add(3)↵println(b.size)¦2¦a¦a.also { }¦把当前内容留作快照，向原列表追加元素时快照大小不变。¦Keep a snapshot whose size stays fixed when the original list grows.¦List 接口限制了当前引用能执行的操作。它可能仍指向可变列表。toList 在这里复制了元素引用。¦The List interface limits what this reference can do. It may still point at a mutable object. Here toList copies the element references.
扩展函数¦Extension functions¦fun Int.triple() = «this» * 3↵println(4.triple())¦12¦1¦3¦为整数增加一个三倍运算，函数体需要读取调用它的那个数。¦Give integers a tripling operation that uses the value it was called on.¦扩展函数里的 this 指向接收者。扩展通过静态类型解析，不会真的修改 Int 类。¦Inside an extension, this refers to the receiver. Extensions resolve from static types and leave the Int class unchanged.
数据类复制¦Copying a data class¦data class Cell(val x: Int, val y: Int)↵val p = Cell(2, 3)↵val q = p.«copy»(x = 5)↵println(q.x + q.y)¦8¦component1¦equals¦复制坐标，只把横坐标改成 5。¦Copy a point, replacing only its horizontal coordinate.¦数据类自动生成 copy，未指定的参数沿用原值。若属性本身是可变对象，这个浅复制仍然会共享它。¦Data classes supply copy with defaults taken from the original. This is shallow, so mutable objects held in properties remain shared.
把转换失败过滤掉¦Dropping failed conversions¦val a = listOf("2", "x", "5")↵println(a.«mapNotNull» { it.toIntOrNull() }.sum())¦7¦map¦filter¦把数字文本转成整数，跳过无法转换的输入。¦Convert the numeric strings to integers and skip failed conversions.¦toIntOrNull 用空值表示失败，mapNotNull 同时转换并丢弃空值。得到的是可直接求和的整数列表。¦toIntOrNull marks failure with null. mapNotNull both transforms and removes null results, leaving a list ready for summation.
按键累计¦Counting by key¦val words = listOf("red", "blue", "red")↵val f = words.groupingBy { it }.«eachCount»()↵println(f["red"])¦2¦toString¦hashCode¦每种颜色只要出现次数，无须保留整组单词。¦Count occurrences per color without keeping lists of every word.¦groupingBy 描述分组规则，eachCount 在遍历时为每个键累计次数。查不到的键仍会返回 null。¦groupingBy describes how to choose a key. eachCount tallies keys during traversal. Looking up an absent key still yields null.
序列的短路¦Stopping a sequence early¦var visits = 0↵val a = (1..10).asSequence().map { visits++; it * 2 }↵a.«first» { it > 5 }↵println(visits)¦3¦last¦count¦追踪映射实际执行了几次。找到第一个大于 5 的结果就可以停。¦Count actual mapping calls. Stop once the first result greater than five appears.¦序列按需提供元素，前三个结果是 2、4、6。first 立即返回，last 和 count 必须继续遍历。¦The sequence produces 2, 4 and 6 on demand. first stops there. last and count would inspect the entire range.`,
  answers: String.raw`
return a[0] + a[1]
return a[0] * a[1] - a[2]
return 60 * a[0] + a[1]
return (a[0] + a[1] - 1) / a[1]
return a[0] / 10 % 10
return (a[0] + a[1]) % 24
return a.sorted()[1]
return if (a[0] == 0) 0 else 8 + 3 * (a[0] - 1)
return a[0].compareTo(a[1])
return a[0] * (a[0] + 1) / 2
return a[1]/a[2] - (a[0]-1)/a[2]
return a[0].toString().sumOf { it.digitToInt() }
var (x,y) = a↵while (y != 0) { val r = x % y; x = y; y = r }↵return x
val y = a[0]↵return if (y%400 == 0 || (y%4 == 0 && y%100 != 0)) 29 else 28
val n = a[0]↵if (n < 2) return 0↵var d = 2↵while (d*d <= n) { if (n%d == 0) return 0; d++ }↵return 1
return a.max() - a.min()
return a.indexOf(a.max())
return a.zipWithNext().count { (x,y) -> x < y }
return a.indexOfLast { it != 0 }
return a.count { it < 0 }
return a.mapIndexed { i,x -> if (i%2 == 0) x else -x }.sum()
var s = 0↵var need = 0↵for (x in a) { s += x; need = maxOf(need, -s) }↵return need
var run = 1↵var best = 1↵for ((x,y) in a.zipWithNext()) {↵    run = if (x < y) run+1 else 1↵    best = maxOf(best, run)↵}↵return best
return a.zipWithNext().count { (x,y) -> x == y }
return a.toSet().size
return a.groupingBy { it }.eachCount().values.max()
val f = a.groupingBy { it }.eachCount()↵return a.firstOrNull { f[it] == 1 } ?: -1
return a.sorted()[(a.size-1)/2]
return a.sorted().zipWithNext { x,y -> y-x }.min()
return a.sortedDescending().take(3).sum()
var low = a.first()↵var best = 0↵for (x in a) { best = maxOf(best, x-low); low = minOf(low, x) }↵return best
return a.minWith(compareBy<Int> { kotlin.math.abs(it) }.thenBy { it })
val f = mutableMapOf<Int,Int>()↵var pairs = 0↵for (x in a) { pairs += f[-x] ?: 0; f[x] = (f[x] ?: 0) + 1 }↵return pairs
var tail = a.first()↵var best = tail↵for (x in a.drop(1)) { tail = maxOf(x, tail+x); best = maxOf(best, tail) }↵return best
var l = 0↵var r = a.lastIndex↵var best = 0↵while (l < r) {↵    best = maxOf(best, (r-l)*minOf(a[l],a[r]))↵    if (a[l] < a[r]) l++ else r--↵}↵return best
var prev = 0↵var best = 0↵for (x in a) { val next = maxOf(best, prev+x); prev = best; best = next }↵return best`,
})
