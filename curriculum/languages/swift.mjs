import { language } from '../language.mjs'
export default language({
  id: 'swift',
  name: 'Swift',
  ext: 'swift',
  group: 'web',
  summary: [
    '用可选值、结构体、枚举和闭包表达状态。',
    'Model state with optionals, structs, enums and closures.',
  ],
  stub: 'return 0',
  template:
    'func solve(_ a: [Int]) -> Int {\n    §\n}\n\nwhile let line = readLine() {\n    let a = line.split { $0 == " " || $0 == "\\t" }.compactMap { Int($0) }\n    if !a.isEmpty { print(solve(a)) }\n}',
  demo: '§',
  lessons: String.raw`
常量与变量¦Constants and variables¦let step = 3↵«var» position = 4↵position += step↵print(position)¦7¦let¦static let¦步长保持不变，位置要更新。分别为这两个值选择声明方式。¦Keep the stride fixed while the position changes. Choose a declaration for the value that moves.¦let 确保绑定不能重新赋值。用 var 声明的整数可以原地累加，类型仍然固定为 Int。¦let prevents reassignment. A var holding an integer can be updated in place and remains an Int.
插值中的表达式¦Expressions in strings¦let n = 4↵print("next = \(«n + 1»)")¦next = 5¦n¦n * 2¦在字符串里直接算出下一个编号。¦Calculate the next ID inside the output string.¦反斜线和括号标记插值区域，里面可以放完整表达式。换成 n * n 可以输出平方数。¦A backslash and parentheses mark an interpolation. You can use a whole expression there. Try n * n to print a square.
可选绑定¦Optional binding¦if let v = «Int("08")» {↵    print(v + 1)↵} else { print(0) }¦9¦Int("8x")¦Int("")¦从文本读取有效整数。转换失败就走备用分支。¦Parse a valid integer from text, using the other branch for failed conversions.¦Int 从字符串初始化时可能失败，所以结果是 Int?。if let 成功时在分支内得到可直接运算的 Int。¦The string initializer can fail, so it returns Int?. A successful if let gives the branch a plain Int suitable for arithmetic.
半开区间¦Half-open ranges¦var total = 0↵for i in 1«..<»5 { total += i }↵print(total)¦10¦...¦+¦从 1 加到 4，用 5 作为循环的停止边界。¦Sum one through four using five as the stopping boundary.¦半开区间不含上界，闭区间包含上界。访问数组所有合法下标时也可直接遍历 indices。¦A half-open range omits its upper bound. A closed range includes it. For valid array positions you can also loop over indices.
实参标签¦Argument labels¦func cost(_ count: Int, at price: Int) -> Int {↵    return count * price↵}↵print(cost(3, «at»: 5))¦15¦price¦count¦读函数签名，区分调用处的标签和函数内部的名字。¦Read the signature and distinguish a call-site label from the name inside the function.¦下划线省略第一个标签。第二个实参在调用处用 at，在函数体里用 price。两个名字面向不同的读者。¦An underscore omits the first label. The second argument is at in the call and price inside the function, each chosen for its reader.
值语义与数组¦Array value semantics¦var a = [2, 3]↵var b = a↵b[0] = 9↵print(«a[0]»)¦2¦b[0]¦a[1]¦修改副本后，确认原数组第一项仍保留初值。¦Change a copy and check that the first item of the original keeps its old value.¦数组有值语义。系统可以通过写时复制延迟分配存储，但从程序的角度看两个数组互不影响。¦Arrays have value semantics. Copy-on-write can defer allocating separate storage while preserving independent behavior.
字典的默认值¦Default dictionary values¦var counts: [String: Int] = [:]↵for s in ["a", "b", "a"] {↵    counts[s, default: «0»] += 1↵}↵print(counts["a"] ?? -1)¦2¦1¦-1¦用同一次加法处理新键和已经存在的键。¦Increment new and existing keys with the same expression.¦带默认值的下标支持原地更新。普通下标返回可选值，最后一行用双问号指定缺失时的结果。¦A defaulted subscript supports in-place updates. A plain lookup returns an optional, so the last line uses a fallback.
改变结构体状态¦Mutating a struct¦struct Meter {↵    var n = 0↵    «mutating» func tick() { n += 1 }↵}↵var m = Meter()↵m.tick()↵print(m.n)¦1¦static¦private¦结构体实例方法要修改自己的存储属性，签名需要表达这个意图。¦A struct method changes a stored property. Mark that intent in the method signature.¦值类型实例方法默认不能改变 self。mutating 允许更新，调用者还要把实例绑定到 var。¦A value type’s instance method cannot change self by default. mutating permits the update, and the instance must also be bound with var.
带关联值的枚举¦Associated values¦enum State { case idle, loaded(Int) }↵let state = State.loaded(8)↵switch state {↵case .idle: print(0)↵case .loaded(let n): print(«n»)↵}¦8¦0¦-1¦载入成功的状态携带条目数，空闲状态不需要这个数字。¦A loaded state carries an item count while an idle state has no payload.¦模式中的 let 只在对应分支绑定关联值。新增一个枚举成员后，编译器会提示没有覆盖它的 switch。¦The pattern binds its payload only inside the matching case. Adding a new enum case makes this exhaustive switch require another branch.
清理无效输入¦Filtering failed parses¦let values = ["7", "x", "3"].«compactMap» { Int($0) }↵print(values.reduce(0, +))¦10¦map¦filter¦把可解析的文本转成整数，再求和。¦Convert the valid strings to integers before adding them up.¦compactMap 同时执行转换并丢弃 nil。若改成 map，元素类型会是 Int?，不能直接按 Int 相加。¦compactMap both transforms and discards nil. With map the elements would be Int? and could not be summed as ordinary integers.
排序闭包¦Sorting closures¦let a = [3, 1, 2].sorted { $0 «>» $1 }↵print(a[0])¦3¦<¦+¦让分数最高的元素排在最前面。¦Order scores with the highest value first.¦闭包参数依次用 $0 和 $1 表示。若前者应当靠前就返回 true。相等时要返回 false，维持严格次序。¦The closure calls its arguments $0 and $1. Return true when the first belongs earlier. Equal values must compare false to keep a strict ordering.
捕获列表¦Capture lists¦var rate = 2↵let price = { «[rate]» (n: Int) in n * rate }↵rate = 5↵print(price(3))¦6¦[rate = 1]¦[rate = 4]¦创建计价闭包时记住当时的费率，后续修改不影响已生成的报价规则。¦Make the pricing closure remember the rate at creation time, even after the outer variable changes.¦捕获列表里的 rate 在闭包创建时求值。去掉捕获列表，闭包会读取外面后来变成 5 的变量。¦The capture list evaluates rate when the closure is created. Remove the list and the closure reads the outer variable after it changes to five.`,
  answers: String.raw`
return a[0] + a[1]
return a[0] * a[1] - a[2]
return a[0] * 60 + a[1]
return (a[0] + a[1] - 1) / a[1]
return a[0] / 10 % 10
return (a[0] + a[1]) % 24
return a.sorted()[1]
return a[0] == 0 ? 0 : 8 + 3 * (a[0] - 1)
return (a[0] - a[1]).signum()
return a[0] * (a[0]+1) / 2
return a[1]/a[2] - (a[0]-1)/a[2]
return String(a[0]).compactMap { $0.wholeNumberValue }.reduce(0,+)
var x = a[0], y = a[1]↵while y != 0 { (x, y) = (y, x % y) }↵return x
let y = a[0]↵return y%400 == 0 || (y%4 == 0 && y%100 != 0) ? 29 : 28
let n = a[0]↵if n < 2 { return 0 }↵var i = 2↵while i*i <= n { if n%i == 0 { return 0 }; i += 1 }↵return 1
return a.max()! - a.min()!
return a.firstIndex(of: a.max()!)!
return zip(a, a.dropFirst()).filter { $0.0 < $0.1 }.count
return a.lastIndex(where: { $0 != 0 }) ?? -1
return a.filter { $0 < 0 }.count
var sum = 0↵for (i,x) in a.enumerated() { sum += i%2 == 0 ? x : -x }↵return sum
var s = 0, need = 0↵for x in a { s += x; need = max(need, -s) }↵return need
var run = 1, best = 1↵for i in 1..<a.count {↵    run = a[i] > a[i-1] ? run + 1 : 1↵    best = max(best, run)↵}↵return best
return zip(a, a.dropFirst()).filter { $0.0 == $0.1 }.count
return Set(a).count
var f = [Int:Int]()↵for x in a { f[x, default: 0] += 1 }↵return f.values.max()!
var f = [Int:Int]()↵for x in a { f[x, default: 0] += 1 }↵return a.first(where: { f[$0] == 1 }) ?? -1
return a.sorted()[(a.count - 1) / 2]
let b = a.sorted()↵var best = b[1] - b[0]↵for i in 2..<b.count { best = min(best, b[i]-b[i-1]) }↵return best
return a.sorted().suffix(3).reduce(0, +)
var low = a[0], best = 0↵for x in a { best = max(best, x-low); low = min(low, x) }↵return best
return a.min { (abs($0), $0) < (abs($1), $1) }!
var f = [Int:Int](), pairs = 0↵for x in a { pairs += f[-x, default: 0]; f[x, default: 0] += 1 }↵return pairs
var tail = a[0], best = a[0]↵for x in a.dropFirst() { tail = max(x, tail+x); best = max(best, tail) }↵return best
var l = 0, r = a.count-1, best = 0↵while l < r {↵    best = max(best, (r-l)*min(a[l],a[r]))↵    if a[l] < a[r] { l += 1 } else { r -= 1 }↵}↵return best
var prev = 0, best = 0↵for x in a { (prev, best) = (best, max(best,prev+x)) }↵return best`,
})
