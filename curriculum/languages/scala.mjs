import { language } from '../language.mjs'
export default language({
  id: 'scala',
  name: 'Scala',
  ext: 'scala',
  group: 'functional',
  summary: [
    '从不可变集合到模式匹配、Option 和折叠。',
    'Explore immutable collections, pattern matching, Option and folds.',
  ],
  stub: '0',
  template:
    'object Main {\n  def solve(a: Vector[Int]): Int = {\n    §\n  }\n\n  def main(args: Array[String]): Unit = {\n    for (line <- scala.io.Source.stdin.getLines() if line.trim.nonEmpty) {\n      val a = line.trim.split("\\\\s+").map(_.toInt).toVector\n      println(solve(a))\n    }\n  }\n}',
  demo: 'object Main {\n  def main(args: Array[String]): Unit = {\n    §\n  }\n}',
  lessons: String.raw`
不可变绑定¦Immutable bindings¦val seed = 3↵«var» total = seed↵total += 2↵println(total)¦5¦val¦def¦起点是常量，总量需要被重新赋值。¦Keep the starting value fixed and reassign the running total.¦val 只绑定一次，var 可以重新赋值。用中间 val 表达每个计算步骤通常能减少需要追踪的变化。¦A val is bound once while a var can be reassigned. Naming intermediate values with val can reduce the state you have to track.
返回表达式¦Returning an expression¦def twice(x: Int): Int = x «*» 2↵println(twice(5))¦10¦+¦-¦给函数写出明确的输入输出类型，再用一个表达式给出结果。¦Declare input and output types, then return the value of a single expression.¦等号后的表达式决定函数结果。若换成代码块，最后一个表达式的值就是返回值。¦The expression after the equals sign supplies the result. In a block the last expression provides that value.
条件也是值¦A conditional value¦val n = 4↵val label = if (n % 2 «==» 0) "even" else "odd"↵println(label)¦even¦!=¦>¦根据余数选择标签，直接把条件表达式绑定到名字。¦Select a label by remainder and bind the conditional expression to a name.¦两个分支都给出字符串，推断出的类型是 String。试着调整 n 来查看另一个分支。¦Both branches yield strings, so the inferred type is String. Change n to exercise the other branch.
for 推导式¦A for comprehension¦val xs = for (x <- 1 «to» 4 if x % 2 == 0) yield x*x↵println(xs.sum)¦20¦until¦by¦生成 1 到 4 中每个偶数的平方，记得包含 4。¦Generate squares for even numbers from one through four. Include four.¦to 包含上界，until 排除上界。守卫过滤值，yield 为留下的元素生成新值。¦to includes the endpoint and until omits it. The guard filters values and yield creates new ones.
函数作为参数¦Functions as values¦def applyTwice(f: Int => Int, x: Int): Int = f(f(x))↵println(applyTwice(_ «+» 3, 4))¦10¦*¦-¦传入一个每次增加 3 的函数，连续应用两次。¦Pass a function that adds three and apply it twice.¦占位符代表匿名函数的参数。编译器从 Int => Int 知道输入类型，表达式依次得到 7 和 10。¦The placeholder names an anonymous parameter. The expected Int => Int supplies its type. Successive calls produce seven and ten.
列表头插¦Prepending to lists¦val xs = List(2, 3)↵val ys = 1 «::» xs↵println(ys.mkString(","))¦1,2,3¦+¦++¦建立一个新列表，让旧列表成为它的尾部。¦Construct a new list whose tail is the original list.¦以冒号结尾的运算符向右结合。头插只创建一个新结点，和旧列表共享剩余部分，耗时为常数级。¦An operator ending in a colon associates to the right. Prepending allocates one node and shares the tail with the old list in constant time.
元组解构¦Tuple destructuring¦val (name, score) = ("Lin", 8)↵println(«score» + 1)¦9¦name¦name.length¦从一条姓名与成绩记录中取出数值，再加一分。¦Extract the numeric field from a name and score pair and award a point.¦解构按位置给各部分命名，两个分量可以有不同类型。相比访问 _2，score 更能说明字段含义。¦Destructuring names fields by position. A tuple can mix types, and score communicates more than _2 at the use site.
Option 的默认分支¦An Option fallback¦val scores = Map("Ana" -> 5)↵println(scores.get("Bo").«getOrElse»(0))¦0¦contains¦map¦键不存在时返回 0，避免对缺失的值强行取内容。¦Return zero for a missing key without forcing an absent value.¦Map.get 返回 Some 或 None。getOrElse 在 None 时才计算默认表达式，已有值则原样返回。¦Map.get returns Some or None. getOrElse evaluates the fallback only for None and leaves a present value alone.
样例类与匹配¦Case classes and matching¦case class Point(x: Int, y: Int)↵val p = Point(2, 7)↵val result = p match { case Point(x, y) => «y - x» }↵println(result)¦5¦x - y¦x + y¦按坐标模式拆开点，计算纵坐标减横坐标。¦Match a point by its coordinates and subtract the horizontal value from the vertical one.¦样例类提供模式匹配所需的提取功能。可以在匹配分支中加守卫，对坐标进一步限制。¦A case class supplies extraction for patterns. Add a guard to a branch when coordinates must satisfy an extra condition.
从左折叠¦Folding left¦val result = List(1, 2, 3).foldLeft(0) { (s, x) => s «*» 10 + x }↵println(result)¦123¦+¦-¦依次读入十进制数位，旧结果每轮要左移一位。¦Read decimal digits in order and shift the current number left by one decimal place each time.¦折叠依次得到 1、12、123。初值 0 也定义了空列表的结果。改变遍历顺序会改变最终数值。¦The accumulator visits 1, 12 and 123. Its initial zero also defines the empty result. Reversing the traversal changes the number.
展开嵌套结果¦Flattening results¦val xs = List(1, 2, 3).«flatMap»(x => List(x, -x))↵println(xs.size)¦6¦map¦filter¦每个输入都生成一正一负两个元素，输出要放在同一层。¦Produce two signed values per input and keep them in a single flat list.¦map 会保存三份列表，flatMap 把三份结果串接起来。后者的长度是各段长度的和。¦map would keep three inner lists. flatMap concatenates them, giving a size equal to the sum of the inner lengths.
尾递归与累积器¦Tail recursion¦@scala.annotation.tailrec↵def sum(n: Int, acc: Int): Int =↵  if (n <= 0) acc else sum(n - 1, «acc + n»)↵println(sum(4, 0))¦10¦acc + 1¦acc¦把尚未累计的数字压缩到参数中，让递归调用成为最后一步。¦Carry the running total in a parameter so that recursion is the final operation.¦编译器用 tailrec 检查能否把递归改成循环。若在递归调用返回后还要相加，检查就会失败。¦The tailrec annotation makes the compiler check that recursion can become a loop. Moving the addition after the recursive call breaks that property.`,
  answers: String.raw`
a(0) + a(1)
a(0) * a(1) - a(2)
60 * a(0) + a(1)
(a(0) + a(1) - 1) / a(1)
a(0) / 10 % 10
a.sum % 24
a.sorted.apply(1)
if (a.head == 0) 0 else 8 + 3 * (a.head - 1)
a(0).compare(a(1))
a.head * (a.head + 1) / 2
a(1)/a(2) - (a(0)-1)/a(2)
a.head.toString.map(_.asDigit).sum
@scala.annotation.tailrec↵def gcd(x: Int,y: Int): Int = if (y == 0) x else gcd(y, x%y)↵gcd(a(0),a(1))
val y = a.head↵if (y%400 == 0 || (y%4 == 0 && y%100 != 0)) 29 else 28
val n = a.head↵if (n >= 2 && (2 to math.sqrt(n).toInt).forall(d => n%d != 0)) 1 else 0
a.max - a.min
a.indexOf(a.max)
a.zip(a.tail).count { case (x,y) => x < y }
a.lastIndexWhere(_ != 0)
a.count(_ < 0)
a.zipWithIndex.map { case (x,i) => if (i%2 == 0) x else -x }.sum
-a.scanLeft(0)(_ + _).min
var run = 1↵var best = 1↵for ((x,y) <- a.zip(a.tail)) {↵  run = if (x < y) run+1 else 1↵  best = math.max(best,run)↵}↵best
a.zip(a.tail).count { case (x,y) => x == y }
a.toSet.size
a.groupBy(identity).values.map(_.size).max
val f = a.groupBy(identity)↵a.find(x => f(x).size == 1).getOrElse(-1)
a.sorted.apply((a.size-1)/2)
val b = a.sorted↵b.zip(b.tail).map { case (x,y) => y-x }.min
a.sorted.takeRight(3).sum
var low = a.head↵var best = 0↵for (x <- a) { best = math.max(best,x-low); low = math.min(low,x) }↵best
a.minBy(x => (math.abs(x),x))
val f = scala.collection.mutable.Map.empty[Int,Int].withDefaultValue(0)↵var pairs = 0↵for (x <- a) { pairs += f(-x); f(x) += 1 }↵pairs
a.tail.scanLeft(a.head)((s,x) => math.max(x,s+x)).max
var l = 0↵var r = a.size-1↵var best = 0↵while (l < r) {↵  best = math.max(best,(r-l)*math.min(a(l),a(r)))↵  if (a(l) < a(r)) l += 1 else r -= 1↵}↵best
a.foldLeft((0,0)) { case ((prev,best),x) =>↵  (best,math.max(best,prev+x))↵}._2`,
})
