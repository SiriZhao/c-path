import { language } from '../language.mjs'

export default language({
  id: 'd',
  name: 'D',
  ext: 'd',
  group: 'systems',
  summary: ['用切片、区间和模板组合数据处理流程。', 'Compose pipelines with slices, ranges and templates.'],
  stub: String.raw`return 0;`,
  template: String.raw`import std;

int solve(int[] a) {
    §
}

void main() {
    foreach (line; stdin.byLine()) {
        auto a = line.split.map!(to!int).array;
        if (a.length) writeln(solve(a));
    }
}`,
  demo: String.raw`import std;

void main() {
    §
}`,
  lessons: String.raw`
从文本读数¦Parse a number¦auto x = "14".«to!int»;↵writeln(x + 3);¦17¦length¦to!string¦把文本 14 转成可以参与加法的整数。¦Turn the text 14 into a number before adding three.¦to 的目标类型写在感叹号后。点语法把左侧的值作为第一个实参传入，等价于 to!int("14")。¦The target type follows the exclamation mark. Dot syntax passes its left operand as the first argument, so this reads as to!int("14").
整数除法的时机¦Divide after conversion¦int n = 5;↵writeln(«cast(double) n» / 2);¦2.5¦n¦cast(int) n¦想平分五米绳子并保留半米。先选好参与除法的类型。¦Divide five metres of rope equally and keep the half metre. Choose the operand type before dividing.¦一个操作数转为 double 后发生浮点除法。若等到 n / 2 算完再转换，小数部分已经丢失。¦A double operand selects floating-point division. Converting n / 2 afterwards would retain only the truncated value.
选择备用值¦Pick a fallback¦int score = 0;↵writeln(score «<» 0 ? 99 : score);¦0¦<=¦==¦只有负数表示缺失。得零分的记录要原样保留。¦Only negative scores are missing. Keep a real score of zero.¦条件表达式只计算被选中的一支。把分数改为 −1，确认程序这时才返回 99。¦A conditional expression evaluates only its chosen branch. Change the score to −1 and check that 99 is selected.
循环的上界¦Half-open loops¦int total;↵foreach (i; 1 .. «5») total += i;↵writeln(total);¦10¦4¦6¦加入 1、2、3、4，先确定第一个不参与累加的数。¦Add one through four. Which number comes just after the last term?¦区间包括左端、不包括右端。D 中 int 的默认初值为零，所以 total 的第一笔增量是 1。¦The upper bound is exclusive. D initializes an int to zero, so the first update takes total from zero to one.
修改调用者的变量¦Update the caller’s value¦void raise(«ref» int n) { n += 2; }↵int x = 5;↵raise(x);↵writeln(x);¦7¦in¦out¦既要读取 x 的旧值，又要把结果写回同一个变量。¦Read the old value and write the result back to the caller's variable.¦ref 让形参指向原变量。out 也会写回，但函数刚进入时会把参数重置为类型初值。¦A ref parameter aliases the argument. An out parameter also writes back, but resets the argument to its type initializer on entry.
切片和独立副本¦A slice or a copy?¦int[] a = [2, 6];↵auto b = «a.dup»;↵b[0]++;↵writeln(a[0]);¦2¦a¦a[]¦让 b 里的修改对 a 不可见。只复制切片描述符还不够。¦Change b without changing a. Copying a slice descriptor alone leaves shared storage.¦dup 分配数组并复制元素。普通赋值复制的是起始位置和长度，两个切片仍能访问同一段数据。¦dup allocates an array and copies its elements. Ordinary assignment copies the pointer and length, leaving both slices on the same storage.
从末尾计数¦Count from the end¦string s = "plan";↵writeln(s[«$ - 2» .. $]);¦an¦$ - 1¦1¦取最后两个 ASCII 字符，末端刚好停在字符串边界。¦Select the last two ASCII characters, stopping at the end of the string.¦下标表达式中的 $ 表示长度。string 按 UTF-8 代码单元索引，处理多字节字符时需要按码点迭代。¦Inside a subscript, $ denotes length. A string indexes UTF-8 code units. Iterate over code points when working with multibyte characters.
惰性变换¦A lazy transformation¦int[] a = [3, 5];↵auto r = a.map!(x => x * x);↵a[0] = 4;↵writeln(r.«front»);¦16¦back¦sum¦变换建立后才替换首项。读取变换区间的第一个结果。¦Replace the first element after constructing the range. Read only the first transformed value.¦map 按需计算，所以看见的是修改后的 4。若希望保留旧结果，可以在修改前用 array 立即收集。¦map works on demand and sees the new four. Materialize with array before the update to keep the old results.
检查关联数组¦Check a key¦int[string] stock = ["tea": 0];↵writeln(("tea" «in» stock) !is null);¦true¦!in¦is¦库存量可以为零，判断商品是否登记要看键。¦Tea can be sold out yet still listed. Check the key itself.¦in 返回指向值的指针，找不到时才是 null。检查指针能区分缺失和零库存。¦The membership operator returns a pointer to the value, or null for an absent key. This distinguishes a missing product from one with no stock.
按键排序¦Sort on a chosen key¦int[] a = [-7, 2, 4];↵a.sort!((x, y) => «abs(x) < abs(y)»);↵writeln(a[0]);¦2¦x < y¦x > y¦让离零最近的数排在最前面。¦Put the number nearest zero first.¦用绝对值构造比较键。需要稳定的平局顺序时，可以再比较原值来确定不同符号的先后。¦Compare absolute values. For a deterministic order on ties, add a comparison of the original values to order opposite signs.
编译期的选择¦Choose at compile time¦int width(T)(T x) {↵    static if («is(T == int)») return 4;↵    else return 0;↵}↵writeln(width(9));¦4¦is(T == long)¦is(T == double)¦实参 9 的类型由编译器推断，选择对应的模板分支。¦The compiler infers a type from the literal 9. Select the corresponding template branch.¦模板实例化时 T 是 int。static if 在编译期选择分支，未选中的分支不会出现在这个实例里。¦Template inference gives T the type int. A static if selects its branch during compilation and discards the other branch for this instance.
离开作用域时清理¦Clean up on scope exit¦int state = 1;↵{↵    scope(«exit») state *= 3;↵    state += 2;↵}↵writeln(state);¦9¦failure¦return¦先加二，等离开内层花括号时再乘三。¦Add two first. Multiply by three when leaving the inner block.¦scope(exit) 把操作推迟到退出当前作用域时。这里先得到 3，退出时变成 9。多个清理动作按注册顺序的逆序执行。¦The guard defers multiplication until scope exit. Addition gives three and cleanup produces nine. Multiple guards run in reverse order of registration.
`,
  answers: String.raw`
return a[0] + a[1];
return a[0] * a[1] - a[2];
return 60 * a[0] + a[1];
return (a[0] + a[1] - 1) / a[1];
return a[0] / 10 % 10;
return (a[0] + a[1]) % 24;
return a.sum - a.minElement - a.maxElement;
return a[0] == 0 ? 0 : 8 + 3 * (a[0] - 1);
return (a[0] > a[1]) - (a[0] < a[1]);
return a[0] * (a[0] + 1) / 2;
return a[1] / a[2] - (a[0] - 1) / a[2];
int total;↵for (int x = a[0]; x; x /= 10) total += x % 10;↵return total;
int x = a[0], y = a[1];↵while (y) { int t = x % y; x = y; y = t; }↵return x;
int y = a[0];↵return y % 400 == 0 || y % 4 == 0 && y % 100 != 0 ? 29 : 28;
if (a[0] < 2) return 0;↵for (int i = 2; i * i <= a[0]; i++) if (a[0] % i == 0) return 0;↵return 1;
return a.maxElement - a.minElement;
return cast(int) a.countUntil(a.maxElement);
int n;↵foreach (i; 1 .. a.length) if (a[i] > a[i - 1]) n++;↵return n;
foreach_reverse (i, x; a) if (x != 0) return cast(int) i;↵return -1;
return cast(int) a.count!(x => x < 0);
int balance;↵foreach (i, x; a) balance += i % 2 ? -x : x;↵return balance;
int total, need;↵foreach (x; a) { total += x; need = max(need, -total); }↵return need;
int run = 1, best = 1;↵foreach (i; 1 .. a.length) {↵    run = a[i] > a[i - 1] ? run + 1 : 1;↵    best = max(best, run);↵}↵return best;
int n;↵foreach (i; 1 .. a.length) if (a[i] == a[i - 1]) n++;↵return n;
bool[int] seen;↵foreach (x; a) seen[x] = true;↵return cast(int) seen.length;
int[int] freq;↵foreach (x; a) ++freq[x];↵return freq.values.maxElement;
int[int] freq;↵foreach (x; a) ++freq[x];↵foreach (x; a) if (freq[x] == 1) return x;↵return -1;
a.sort();↵return a[(a.length - 1) / 2];
a.sort();↵int best = int.max;↵foreach (i; 1 .. a.length) best = min(best, a[i] - a[i - 1]);↵return best;
a.sort();↵return a[$ - 3 .. $].sum;
int low = a[0], gain;↵foreach (x; a) { gain = max(gain, x - low); low = min(low, x); }↵return gain;
int best = a[0];↵foreach (x; a) if (abs(x) < abs(best) || abs(x) == abs(best) && x < best) best = x;↵return best;
int total;↵int[int] freq;↵foreach (x; a) { total += freq.get(-x, 0); ++freq[x]; }↵return total;
int last = a[0], best = a[0];↵foreach (x; a[1 .. $]) { last = max(x, last + x); best = max(best, last); }↵return best;
int left = 0, right = cast(int) a.length - 1, best;↵while (left < right) {↵    best = max(best, (right - left) * min(a[left], a[right]));↵    if (a[left] < a[right]) ++left; else --right;↵}↵return best;
int prev, best;↵foreach (x; a) { int next = max(best, prev + x); prev = best; best = next; }↵return best;
`,
})
