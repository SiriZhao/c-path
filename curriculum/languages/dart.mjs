import { language } from '../language.mjs'
export default language({
  id: 'dart',
  name: 'Dart',
  ext: 'dart',
  group: 'web',
  summary: [
    '练习空安全、命名参数、集合字面量与惰性迭代。',
    'Practice null safety, named parameters, collection literals and lazy iteration.',
  ],
  stub: 'return 0;',
  template:
    "import 'dart:io';\nimport 'dart:math';\n\nint solve(List<int> a) {\n  §\n}\n\nvoid main() {\n  while (true) {\n    final line = stdin.readLineSync();\n    if (line == null) break;\n    if (line.trim().isEmpty) continue;\n    final a = line.trim().split(RegExp(r'\\s+')).map(int.parse).toList();\n    print(solve(a));\n  }\n}",
  demo: 'void main() {\n  §\n}',
  lessons: String.raw`
插入变量值¦Interpolating a value¦final label = 'Dart';↵print('Hi «$label»');¦Hi Dart¦label¦DART¦把标签变量的当前内容放进问候语。¦Greet the reader using the current value of a label.¦final 绑定在运行时确定一次。字符串里的美元符号引用名字，复杂表达式还需要在它后面加一对花括号。¦A final binding can be set once at runtime. A dollar sign introduces a name in a string. Enclose longer expressions in braces.
整除运算符¦Truncating division¦print(11 «~/» 4);¦2¦/¦%¦每盒装四件，十一件能装满几盒？¦How many full boxes of four can you pack from eleven items?¦斜杠得到浮点商，百分号得到余数。波浪号加斜杠直接取向零截断的商，结果类型是 int。¦A slash yields a floating quotient and percent gives the remainder. The ~/ operator truncates toward zero and returns an int.
解析失败的备用值¦A fallback for failed parsing¦final n = int.tryParse('4x');↵print(n «??» 7);¦7¦==¦+¦把无法识别的输入替换成默认数量 7。¦Use a default quantity of seven when the input cannot be parsed.¦tryParse 失败时返回 null，双问号选择备用值。试着用字符串 0，确认有效的零不会触发备用值。¦tryParse returns null on failure. The double question mark supplies a fallback. Try the string 0 and verify that a valid zero survives.
集合中的循环¦Collection for¦final a = [for (var i = 1; i «<=» 3; i++) i * i];↵print(a);¦[1, 4, 9]¦<¦==¦在列表字面量中生成前三个正整数的平方。¦Generate squares of the first three positive integers inside a list literal.¦集合中的 for 每轮向列表贡献一个元素。也可以紧接着写 if，让部分迭代不产生元素。¦A collection for contributes an element on each pass. Follow it with a collection if to skip selected entries.
命名参数¦Named arguments¦int cost(int n, {int rate = 2}) => n * rate;↵print(cost(3, «rate»: 4));¦12¦n¦price¦传入数量，再用参数名覆盖默认费率。¦Supply a quantity and override the default rate by name.¦花括号声明命名参数。默认值允许调用者省略它，需要强制提供时可用 required 修饰。¦Braces introduce named parameters. A default makes this one optional. Use required to insist on a caller-supplied value.
展开列表¦Spreading a list¦final a = [2, 3];↵print([1, «...a», 4]);¦[1, 2, 3, 4]¦a¦a.length¦把一个列表的所有值插进另一个列表的中间。¦Insert each value of a list between two other values.¦展开运算符逐项添加元素，直接写 a 则会生成嵌套列表。若列表可能为空引用，可以用空感知展开。¦Spread adds items one at a time. Using a directly would nest a list. A null-aware spread can handle a missing list.
级联操作¦Cascades¦final a = [3, 1]↵  ..add(2)↵  ..«sort»();↵print(a);¦[1, 2, 3]¦clear¦removeLast¦在同一个列表上先追加再排序，让整段表达式仍指向这个列表。¦Append and then sort on the same list while keeping the list as the value of the expression.¦级联将每个操作发给原对象。sort 就地修改列表，返回 void。普通点调用无法直接把它的返回值当作列表。¦A cascade targets the original object each time. sort mutates the list and returns void, so chaining through its return value would fail.
映射的默认插入¦Map initialization¦final f = <String, int>{};↵f.putIfAbsent('a', () => 2);↵f.«putIfAbsent»('a', () => 9);↵print(f['a']);¦2¦remove¦containsKey¦只在键不存在时创建初始值，重复初始化不能覆盖旧值。¦Initialize a key only when missing and keep its value on later calls.¦putIfAbsent 接受一个延迟执行的函数。第一次会调用它，第二次直接返回已有值。¦putIfAbsent accepts a lazy callback. It runs the callback the first time and returns the stored value on the second call.
集合的交集¦Set intersection¦final a = {1, 2, 3};↵final b = {3, 4};↵print(a.«intersection»(b).length);¦1¦union¦difference¦只计算两组里都出现的不同编号。¦Count distinct IDs that occur in both groups.¦集合先去重。交集保留共同元素，并集保留任一侧出现过的值，差集只保留第一侧独有的值。¦Sets remove duplicates. Intersection retains shared members, union keeps either side, and difference keeps members unique to the left.
高阶函数¦Passing functions¦int apply(int x, int Function(int) f) => f(f(x));↵print(apply(3, (x) => x «+» 2));¦7¦*¦-¦把“增加二”作为操作传给函数，连续执行两次。¦Pass an add-two operation to a helper and apply it twice.¦参数类型约束了函数接受的值和返回值。f(f(x)) 从内到外依次得到 5 和 7。¦The parameter type constrains the callback’s input and output. Evaluating f(f(x)) from the inside gives five and then seven.
折叠与初值¦Folding with a seed¦final a = <int>[2, 3, 4];↵print(a.fold<int>(«1», (s, x) => s * x));¦24¦0¦2¦用相同规则不断乘入新元素，初值不能改变乘积。¦Accumulate a product with a seed that leaves multiplication unchanged.¦fold 接受显式初值，所以空列表也有结果。乘积的初值是 1，若误用 0，后面的所有值都会被抵消。¦fold takes a seed, which is also its result for an empty input. One is the identity for multiplication. Starting at zero would erase every factor.
惰性 Iterable¦Lazy iterables¦var n = 0;↵final squares = [1, 2, 3].map((x) { n++; return x*x; });↵squares.«take(2)».toList();↵print(n);¦2¦take(1)¦take(3)¦只读取前两个平方值，观察转换函数被调用的次数。¦Read only the first two squares and count calls to the transformation.¦map 返回惰性迭代对象。take 限制需要的元素数，toList 才真正消费它们。再次遍历原对象可能重新计算。¦map produces a lazy iterable. take bounds demand and toList consumes it. Traversing the original iterable again can repeat the work.`,
  answers: String.raw`
return a[0] + a[1];
return a[0] * a[1] - a[2];
return 60 * a[0] + a[1];
return (a[0] + a[1] - 1) ~/ a[1];
return a[0] ~/ 10 % 10;
return (a[0] + a[1]) % 24;
a.sort();↵return a[1];
return a[0] == 0 ? 0 : 8 + 3 * (a[0]-1);
return a[0].compareTo(a[1]);
return a[0] * (a[0]+1) ~/ 2;
return a[1] ~/ a[2] - (a[0]-1) ~/ a[2];
return a[0].toString().split('').map(int.parse).reduce((x,y) => x+y);
return a[0].gcd(a[1]);
final y = a[0];↵return y%400 == 0 || (y%4 == 0 && y%100 != 0) ? 29 : 28;
final n = a[0];↵for (int d=2; d*d<=n; d++) if (n%d==0) return 0;↵return n > 1 ? 1 : 0;
return a.reduce(max) - a.reduce(min);
return a.indexOf(a.reduce(max));
var count = 0;↵for (var i=1; i<a.length; i++) if (a[i] > a[i-1]) count++;↵return count;
return a.lastIndexWhere((x) => x != 0);
return a.where((x) => x < 0).length;
var s = 0;↵for (var i=0; i<a.length; i++) s += i.isEven ? a[i] : -a[i];↵return s;
var s = 0, need = 0;↵for (final x in a) { s += x; need = max(need,-s); }↵return need;
var best = 1, run = 1;↵for (var i=1; i<a.length; i++) {↵  run = a[i] > a[i-1] ? run+1 : 1;↵  best = max(best,run);↵}↵return best;
var count = 0;↵for (var i=1; i<a.length; i++) if (a[i] == a[i-1]) count++;↵return count;
return a.toSet().length;
final f = <int,int>{};↵for (final x in a) f[x] = (f[x] ?? 0)+1;↵return f.values.reduce(max);
final f = <int,int>{};↵for (final x in a) f[x] = (f[x] ?? 0)+1;↵return a.firstWhere((x) => f[x]==1, orElse: () => -1);
a.sort();↵return a[(a.length-1) ~/ 2];
a.sort();↵var best = a[1]-a[0];↵for (var i=2; i<a.length; i++) best = min(best,a[i]-a[i-1]);↵return best;
a.sort();↵return a.reversed.take(3).reduce((x,y) => x+y);
var low = a.first, best = 0;↵for (final x in a) { best = max(best,x-low); low = min(low,x); }↵return best;
return a.reduce((x,y) => x.abs() == y.abs() ? min(x,y) : (x.abs() < y.abs() ? x : y));
var pairs = 0;↵final seen = <int,int>{};↵for (final x in a) { pairs += seen[-x] ?? 0; seen[x] = (seen[x] ?? 0)+1; }↵return pairs;
var best = a.first, tail = best;↵for (final x in a.skip(1)) { tail = max(x,tail+x); best = max(best,tail); }↵return best;
var l = 0, r = a.length-1, best = 0;↵while (l < r) {↵  best = max(best,(r-l)*min(a[l],a[r]));↵  if (a[l] < a[r]) l++; else r--;↵}↵return best;
var prev = 0, best = 0;↵for (final x in a) { final next = max(best,prev+x); prev = best; best = next; }↵return best;`,
})
