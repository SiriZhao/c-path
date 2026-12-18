import { language } from '../language.mjs'
export default language({
  id: 'csharp',
  name: 'C#',
  ext: 'cs',
  group: 'systems',
  summary: [
    '通过集合、可空值、委托和 LINQ 处理数据。',
    'Work with collections, nullable values, delegates and LINQ.',
  ],
  stub: 'return 0;',
  template:
    'using System;\nusing System.Linq;\nusing System.Collections.Generic;\n\nclass Program {\n    static int solve(int[] a) {\n        §\n    }\n\n    public static void Main() {\n        string line;\n        while ((line = Console.ReadLine()) != null) {\n            if (String.IsNullOrWhiteSpace(line)) continue;\n            var a = line.Split((char[])null, StringSplitOptions.RemoveEmptyEntries)\n                .Select(int.Parse).ToArray();\n            Console.WriteLine(solve(a));\n        }\n    }\n}',
  demo: 'using System;\nusing System.Linq;\nusing System.Collections.Generic;\n\nclass Program {\n    static void Main() {\n        §\n    }\n}',
  lessons: String.raw`
插值字符串¦String interpolation¦var rows = 3;↵Console.WriteLine(«$»"rows={rows + 1}");¦rows=4¦@¦+¦把新增的一行算进标题里的总行数。¦Include a new row in the count displayed by a heading.¦美元符号让花括号内的表达式在拼接前求值。var 仍有编译时类型，这里的 rows 是 int。¦The dollar sign evaluates expressions in braces. var still has a compile-time type. Here the compiler infers int for rows.
整数与小数¦Choosing a numeric type¦var ratio = 5 / «2.0»;↵Console.WriteLine(ratio > 2);¦True¦2¦2L¦想判断平均每人是否超过两件，除法必须保留小数部分。¦Decide whether the average exceeds two items per person. Keep the fraction in the quotient.¦2L 仍是整数。2.0 让计算转为 double。若处理金额，可以使用 decimal 和带 m 的字面量。¦2L is still integral. A 2.0 literal selects double division. For decimal money calculations, try decimal literals with an m suffix.
可空值与默认值¦Nullable values¦int? tries = null;↵Console.WriteLine(tries «??» 3);¦3¦==¦+¦缺少次数配置时默认允许三次，显式的零次则应该保留。¦Default to three attempts when the setting is missing. Keep an explicit zero.¦空合并运算符只在左侧为 null 时求右侧的值。把 tries 改为 0，观察零仍然会被打印。¦The null-coalescing operator evaluates its right operand only for null. Set tries to zero and notice that zero survives.
按值遍历¦Iterating over values¦int s = 0;↵foreach (var x in new[] { 3, -2, 4 }) {↵    if (x «>» 0) s += x;↵}↵Console.WriteLine(s);¦7¦<¦==¦把收入单独加总，支出留给另一项统计。¦Total the income entries and leave expenses for a different report.¦foreach 按枚举顺序提供元素。循环变量只读，若要原地改写数组元素，可以换成带下标的 for。¦foreach exposes each element in enumeration order. Its loop variable is read-only. Use an indexed loop to replace array entries.
委托与表达式¦Delegates and expressions¦Func<int, int> twice = x => x «*» 2;↵Console.WriteLine(twice(6));¦12¦+¦/¦把翻倍规则放进一个变量，然后像调用方法那样使用它。¦Store a doubling rule in a variable and invoke it like a method.¦Func 的最后一个类型参数是返回类型。把表达式改为 x > 0 时，相应的委托类型应是 Func<int, bool>。¦The final type argument of Func describes the result. A predicate such as x > 0 would need Func<int, bool>.
数组与列表¦Arrays and lists¦var list = new List<int> { 4, 8 };↵list.«Insert»(1, 6);↵Console.WriteLine(string.Join(",", list));¦4,6,8¦RemoveRange¦Add¦在两个已有元素之间插入一个数，不覆盖原来的第二项。¦Insert a value between two elements and keep the old second element.¦Insert 接收下标和值，后面的元素需要向右移动。列表末尾追加通常更省时，中间插入的成本随移动量增加。¦Insert accepts an index and a value. Later elements shift to the right. Appending is often cheaper because a middle insertion moves the suffix.
字符串的序号比较¦Ordinal string comparison¦var id = "A7";↵Console.WriteLine(id.Equals("a7", StringComparison.«OrdinalIgnoreCase»));¦True¦Ordinal¦InvariantCulture¦标识符允许大小写不同，比较时不需要语言相关的排序规则。¦Match identifiers without case sensitivity or language-specific sorting rules.¦明确写出比较方式可以避免当前区域设置改变标识符的比较。只需要精确大小写匹配时用 Ordinal。¦An explicit comparison keeps identifier matching independent of the current culture. Use Ordinal when case must match exactly.
字典与输出参数¦Dictionary lookups¦var costs = new Dictionary<string,int> { ["bus"] = 3 };↵int price;↵if (costs.TryGetValue("bus", «out» price))↵    Console.WriteLine(price);¦3¦ref¦in¦在一次查询中同时确认键存在并拿到对应的价格。¦Check membership and recover a fare in a single lookup.¦TryGetValue 返回成功标记，用 out 传回实际值。找不到键时输出参数为默认值，不能单靠数值判断是否存在。¦TryGetValue returns success separately from the out value. A missing key assigns the default value, which is why testing the number alone is insufficient.
筛选与映射¦Filtering and projection¦var a = new[] { 1, 2, 3, 4 };↵Console.WriteLine(a.Where(x => x % 2 == 0)↵    .«Select»(x => x * x).Sum());¦20¦Where¦OrderBy¦选出偶数，把每项变成平方，再求和。¦Keep even entries, project them to squares and sum the results.¦Where 的函数返回布尔值，Select 的函数返回新元素。OrderBy 只改变顺序，不会替换原来的值。¦Where takes a predicate. Select creates a result for each item. OrderBy changes the order while leaving values intact.
多关键字排序¦Sorting by multiple keys¦var words = new[] { "pear", "ox", "go", "a" };↵var sorted = words.OrderBy(x => x.Length)↵    .«ThenBy»(x => x, StringComparer.Ordinal);↵Console.WriteLine(string.Join(",", sorted));¦a,go,ox,pear¦ThenByDescending¦OrderByDescending¦先按长度，再按序号顺序排同长度的单词。¦Order by length and break ties with ordinal string comparison.¦ThenBy 延续前面的排序条件。重新使用 OrderBy 会建立新的主排序键。用两个同长度的词才能检验次序。¦ThenBy preserves the existing primary key. Another OrderBy would establish a new primary key. Include equal-length words to exercise the tie breaker.
分组聚合¦Grouping with LINQ¦var ids = new[] { 4, 4, 9, 4, 9 };↵var groups = ids.GroupBy(x => x);↵Console.WriteLine(groups.«Max»(g => g.Count()));¦3¦Min¦Sum¦把相同编号归到一组，求最大的一组有多少项。¦Group equal IDs together and report the size of the largest group.¦每个分组同时带有 Key 和一组元素。这里对每组求计数后取最大值。空序列没有最大值，可先用 DefaultIfEmpty 指定默认计数。¦Each group exposes its Key and elements. Max compares the group counts. For empty input, project counts first and provide a default with DefaultIfEmpty.
延迟执行与快照¦Deferred execution and snapshots¦var a = new List<int> { 2, 4 };↵var old = a.Where(x => x > 0).«ToArray»();↵a.Add(8);↵Console.WriteLine(old.Sum());¦6¦AsEnumerable¦Distinct¦先保存加入 8 之前的结果，等列表更新后再求旧值之和。¦Save the positive values before adding eight and sum that earlier snapshot later.¦Where 通常等到枚举时才计算。ToArray 立刻枚举并保存结果。若只保留查询，后续遍历会看到新元素。¦Where generally waits until enumeration. ToArray enumerates now and stores the result. Keeping the query alone would let a later traversal see the new item.`,
  answers: String.raw`
return a[0] + a[1];
return a[0] * a[1] - a[2];
return 60 * a[0] + a[1];
return (a[0] + a[1] - 1) / a[1];
return a[0] / 10 % 10;
return (a[0] + a[1]) % 24;
return a.Sum() - a.Min() - a.Max();
return a[0] == 0 ? 0 : 8 + 3 * (a[0] - 1);
return Math.Sign(a[0] - a[1]);
return a[0] * (a[0] + 1) / 2;
return a[1] / a[2] - (a[0] - 1) / a[2];
return a[0].ToString().Sum(c => c - '0');
int x = a[0], y = a[1];↵while (y != 0) { int r = x % y; x = y; y = r; }↵return x;
int y = a[0];↵return y%400 == 0 || (y%4 == 0 && y%100 != 0) ? 29 : 28;
int n = a[0];↵for (int i = 2; i*i <= n; ++i) if (n%i == 0) return 0;↵return n > 1 ? 1 : 0;
return a.Max() - a.Min();
return Array.IndexOf(a, a.Max());
return a.Zip(a.Skip(1), (x,y) => x < y).Count(up => up);
return Array.FindLastIndex(a, x => x != 0);
return a.Count(x => x < 0);
return a.Select((x,i) => i%2 == 0 ? x : -x).Sum();
int total = 0, need = 0;↵foreach (int x in a) { total += x; need = Math.Max(need, -total); }↵return need;
int best = 1, run = 1;↵for (int i = 1; i < a.Length; i++) {↵    run = a[i-1] < a[i] ? run + 1 : 1;↵    best = Math.Max(best, run);↵}↵return best;
return a.Zip(a.Skip(1), (x,y) => x == y).Count(same => same);
return a.Distinct().Count();
return a.GroupBy(x => x).Max(g => g.Count());
return a.GroupBy(x => x).Where(g => g.Count() == 1)↵    .Select(g => g.Key).DefaultIfEmpty(-1).First();
Array.Sort(a);↵return a[(a.Length-1)/2];
Array.Sort(a);↵return a.Zip(a.Skip(1), (x,y) => y - x).Min();
return a.OrderByDescending(x => x).Take(3).Sum();
int low = a[0], best = 0;↵foreach (int x in a) { best = Math.Max(best, x-low); low = Math.Min(low, x); }↵return best;
return a.OrderBy(x => Math.Abs(x)).ThenBy(x => x).First();
var counts = new Dictionary<int,int>();↵int pairs = 0;↵foreach (int x in a) {↵    int count;↵    if (counts.TryGetValue(-x, out count)) pairs += count;↵    counts.TryGetValue(x, out count);↵    counts[x] = count + 1;↵}↵return pairs;
int tail = a[0], best = tail;↵foreach (int x in a.Skip(1)) {↵    tail = Math.Max(x, tail+x);↵    best = Math.Max(best, tail);↵}↵return best;
int i = 0, j = a.Length - 1, best = 0;↵while (i < j) {↵    best = Math.Max(best, (j-i)*Math.Min(a[i],a[j]));↵    if (a[i] < a[j]) i++; else j--;↵}↵return best;
int prev = 0, best = 0;↵foreach (int x in a) {↵    int next = Math.Max(best, prev+x);↵    prev = best; best = next;↵}↵return best;`,
})
