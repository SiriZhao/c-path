import { language } from '../language.mjs'
export default language({
  id: 'groovy',
  name: 'Groovy',
  ext: 'groovy',
  group: 'systems',
  summary: [
    '用动态类型、闭包、集合方法和空安全运算符编写脚本。',
    'Build scripts with dynamic values, closures, collections and safe navigation.',
  ],
  stub: 'return 0',
  template:
    'int solve(List<Integer> a) {\n    §\n}\n\nSystem.in.eachLine { line ->\n    if (line.trim()) {\n        def a = line.tokenize().collect { it.toInteger() }\n        println solve(a)\n    }\n}',
  demo: '§',
  lessons: String.raw`
动态绑定¦Dynamic bindings¦def x = 4↵x = «x.toString()»↵println x + 2¦42¦4¦x + 1¦让同一个变量先保存整数，再保存文本，观察加号的含义。¦Keep a number and then text in one variable and observe how plus behaves.¦def 没有把变量限制为整数。接收者变成字符串后，加号把后面的值拼到末尾。¦A def binding need not stay an integer. Once its value is a string, plus appends the next value as text.
整数商¦Integer quotients¦def n = 11↵println n.«intdiv»(4)¦2¦mod¦div¦每组四个，计算可以装满的组数。¦Count how many complete groups of four fit in eleven.¦Groovy 的普通除法可以保留小数。intdiv 直接得到整数商，mod 得到余数。¦Ordinary Groovy division may keep a fraction. intdiv gives an integer quotient and mod gives the remainder.
Groovy 真值¦Groovy truth¦def xs = «[]»↵println(xs ? "ready" : "empty")¦empty¦[0]¦[false]¦检测集合是否含有任何元素，即使其中的元素本身是假值。¦Test whether a collection contains anything, even when a member is itself falsy.¦空列表为假。含有 0 或 false 的列表仍然非空，所以条件为真。¦An empty list is falsy. A list containing zero or false is still nonempty, so the condition passes.
包含终点的范围¦Inclusive ranges¦println((1«..»4).sum())¦10¦..<¦+¦把从 1 到 4 的所有整数加在一起。¦Total the integers from one through four.¦双点范围包含最后一个值。若使用右端开放的范围，4 就不会出现在参与求和的序列里。¦The two-dot range includes its final value. A right-open range leaves four out of the sum.
闭包与隐式参数¦Closure parameters¦def twice = { «it» * 2 }↵println twice(6)¦12¦1¦3¦闭包只有一个参数，函数体中直接使用默认参数名。¦Use the default name inside a closure that takes one argument.¦省去显式参数列表后可以使用 it。参数较多时，用箭头前面的命名列表写清每项含义。¦Omit the explicit parameter list to use it. For multiple parameters, give each a name before the arrow.
列表负下标¦Negative list indices¦def a = [2, 5, 8]↵println a[«-1»]¦8¦-2¦0¦从列表尾部读取最后一项。¦Read the last item from the end of a list.¦下标 −1 表示末项，−2 表示倒数第二项。访问前要先考虑列表为空的情况。¦Index −1 names the last item and −2 the previous one. Account for an empty list before indexing.
安全导航¦Safe navigation¦def title = null↵println(title«?.»size() ?: 0)¦0¦.¦.@¦当标题为空引用时，跳过长度调用并给出默认值。¦Skip the size call on a missing title and supply a fallback.¦安全导航让空接收者产生 null，Elvis 运算符再使用备用值。后者还会把空串或 0 视为假。¦Safe navigation yields null for a null receiver. Elvis then chooses a fallback. It also treats empty strings and zero as falsy.
映射字面量¦Map literals¦def stock = [pen: 3, book: 8]↵def item = "book"↵println stock[«item»]¦8¦"pen"¦"item"¦货品名存在变量里，根据它的值查库存。¦Use a variable holding an item name to look up its stock.¦字面量里的裸键通常会成为字符串。读取时方括号中的变量会先求值，因此这里取出 book 对应的数量。¦Bare keys in a map literal normally become strings. The variable in the lookup brackets is evaluated, selecting the entry for book.
从筛选到转换¦From filtering to mapping¦def a = [1, 2, 3, 4]↵println a.«findAll» { it > 2 }.collect { it * 2 }.sum()¦14¦find¦takeWhile¦先保留所有大于 2 的值，再翻倍相加。¦Keep every value above two before doubling and adding.¦findAll 收集全部匹配，find 只给出第一个。takeWhile 在首次失败时停止，这里的第一项就不符合条件。¦findAll returns every match. find stops at the first match. takeWhile stops at the first failure, which here is the very first item.
按属性分组¦Grouping by property¦def words = ["up", "go", "cat"]↵def groups = words.groupBy { it.«size»() }↵println groups[2].size()¦2¦reverse¦toUpperCase¦用单词长度作为键，统计两个字符的单词数量。¦Use word length as a key and count the two-character words.¦groupBy 返回键到列表的映射。键来自闭包，值是产生这个键的全部原始元素。¦groupBy maps each closure result to the list of original elements that produced it.
折叠闭包¦Reducing with inject¦println([2, 3, 4].inject(«1») { acc, x -> acc * x })¦24¦0¦2¦为乘法折叠选择合适的起始累积值。¦Choose a starting accumulator for a product.¦inject 把每步的返回值交给下一次调用。初值 1 不改变乘积，空列表时也会原样返回。¦inject passes each result into the next call. One leaves multiplication unchanged and also supplies the empty result.
展开属性¦Spreading a property¦def rows = [[id: 3], null, [id: 7]]↵println rows«*.»id¦[3, null, 7]¦.&¦.@¦从一组记录取出同一字段，缺失记录的位置仍保留。¦Read a field from each record while preserving the position of a missing row.¦展开点把属性访问应用到各元素，空元素会留下 null。最终结果和原列表位置一一对应。¦Spread-dot applies property access per item. A null entry contributes null and keeps positions aligned with the source.`,
  answers: String.raw`
return a[0] + a[1]
return a[0] * a[1] - a[2]
return 60 * a[0] + a[1]
return (a[0]+a[1]-1).intdiv(a[1])
return a[0].intdiv(10) % 10
return a.sum() % 24
return a.sort()[1]
return a[0] ? 8 + 3*(a[0]-1) : 0
return a[0] <=> a[1]
return (a[0]*(a[0]+1)).intdiv(2)
return a[1].intdiv(a[2]) - (a[0]-1).intdiv(a[2])
return a[0].toString().collect { it.toInteger() }.sum()
def (x,y) = a↵while (y) { int r = x%y; x = y; y = r }↵return x
int y = a[0]↵return y%400 == 0 || (y%4 == 0 && y%100 != 0) ? 29 : 28
int n = a[0]↵for (int i=2; i*i<=n; i++) if (n%i == 0) return 0↵return n > 1 ? 1 : 0
return a.max() - a.min()
return a.indexOf(a.max())
return (1..<a.size()).count { a[it] > a[it-1] }
return a.findLastIndexOf { it != 0 }
return a.count { it < 0 }
int s = 0↵a.eachWithIndex { x,i -> s += i%2 == 0 ? x : -x }↵return s
int s = 0, need = 0↵a.each { s += it; need = Math.max(need,-s) }↵return need
int run = 1, best = 1↵for (int i=1; i<a.size(); i++) {↵    run = a[i] > a[i-1] ? run+1 : 1↵    best = Math.max(best,run)↵}↵return best
return (1..<a.size()).count { a[it] == a[it-1] }
return a.toSet().size()
return a.countBy { it }.values().max()
def f = a.countBy { it }↵def v = a.find { f[it] == 1 }↵return v == null ? -1 : v
return a.sort()[(a.size()-1).intdiv(2)]
a.sort()↵return (1..<a.size()).collect { a[it]-a[it-1] }.min()
return a.sort().takeRight(3).sum()
int low = a[0], best = 0↵a.each { best = Math.max(best,it-low); low = Math.min(low,it) }↵return best
return a.min { x,y -> (x.abs() <=> y.abs()) ?: (x <=> y) }
def f = [:].withDefault { 0 }↵int pairs = 0↵for (x in a) { pairs += f[-x]; f[x]++ }↵return pairs
int tail = a[0], best = tail↵a.tail().each { tail = Math.max(it,tail+it); best = Math.max(best,tail) }↵return best
int l=0, r=a.size()-1, best=0↵while (l < r) {↵    best = Math.max(best,(r-l)*Math.min(a[l],a[r]))↵    if (a[l] < a[r]) l++ else r--↵}↵return best
int prev=0, best=0↵a.each { int next = Math.max(best,prev+it); prev = best; best = next }↵return best`,
})
