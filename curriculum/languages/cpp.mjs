import { language } from '../language.mjs'
// Keep the first screen of each example focused on the algorithm.
const headers = {
  iostream: /\b(?:cin|cout)\b/,
  sstream: /\bistringstream\b/,
  string: /\bstring\b/,
  vector: /\bvector</,
  algorithm:
    /\b(?:max|min|sort|stable_sort|copy|max_element|minmax_element|count_if|lower_bound|upper_bound|unique)\(/,
  map: /\bmap</,
  set: /\bset</,
  numeric: /\b(?:accumulate|iota)\(/,
  cstdlib: /\babs\(/,
  utility: /\b(?:pair<|make_pair\(|swap\()/,
  unordered_map: /\bunordered_map</,
  unordered_set: /\bunordered_set</,
  functional: /\b(?:function|greater)</,
  queue: /\b(?:priority_)?queue</,
  deque: /\bdeque</,
  tuple: /\btuple</,
  limits: /\bnumeric_limits</,
}
function finalize(program) {
  const code = program.replace(/^#include .*\n/gm, '')
  return (
    Object.entries(headers)
      .filter(([, pattern]) => pattern.test(code))
      .map(([name]) => '#include <' + name + '>\n')
      .join('') + code
  )
}
const imports = 'using namespace std;\n\n'
export default language({
  id: 'cpp',
  finalize,
  name: 'C++',
  ext: 'cpp',
  group: 'systems',
  stub: 'return 0;',
  template:
    imports +
    String.raw`int solve(vector<int> a) {
    §
}

int main() {
    string line;
    while (getline(cin, line)) {
        istringstream in(line);
        vector<int> a;
        int x;
        while (in >> x) a.push_back(x);
        if (!a.empty()) cout << solve(a) << '\n';
    }
}`,
  demo:
    imports +
    String.raw`int main() {
    §
    cout << '\n';
}`,
  summary: [
    '用 C++17 练习引用、容器、迭代器和标准算法。',
    'Practice references, containers, iterators and standard algorithms in C++17.',
  ],
  lessons: String.raw`
提取整数¦Extract integers¦istringstream in("18 4");↵int a = 0, b = 0;↵in >> a «>>» b;↵cout << a + b;¦22¦,¦<<¦输入流将文本转换为变量的类型。要从同一个流中连续提取两个整数。¦Streams convert text to the destination type. Extract two integers from the same stream.¦第一次提取返回流的引用，下一次可以继续提取。把 4 换成字母，再用 if (in) 判断读取是否成功。¦Extraction returns a reference to the stream, so the operations chain. Replace 4 with a letter and check if (in) afterwards.
运算前提升¦Convert before dividing¦int n = 7;↵cout << «static_cast<double>(n)» / 2;¦3.5¦n¦static_cast<int>(n)¦整数除法丢掉小数部分。想保留它，需要在除法发生前改变一个操作数的类型。¦Integer division discards the fractional part. Change an operand before division.¦强制转换使这次运算成为浮点除法。如果把整个 n / 2 转成 double，得到的只是已经截断的 3。¦The cast selects floating-point division. Casting the result of n / 2 would convert an already truncated 3.
短路求值¦Short-circuit evaluation¦int d = 0;↵bool ok = d != 0 «&&» 8 / (d + 1) > 2;↵cout << ok;¦0¦||¦!=¦希望条件同时成立，且第一个失败时不计算第二个。¦Require both conditions and skip the second when the first fails.¦内置逻辑与遇到假值会短路。cout 默认把 false 输出成 0。加入 boolalpha 可以观察文字形式。¦Built-in logical AND stops at false. By default cout prints false as 0. Insert boolalpha to see its spelling.
范围循环的副本¦Copies in range loops¦vector<int> v{2, 5};↵for («auto&» x : v) x *= 2;↵cout << v[1];¦10¦auto¦const auto&¦要让循环体修改容器本身，需要能写入的元素引用。¦The loop must change the container, so bind a writable reference to each element.¦auto 产生副本，修改后原数组仍为 2、5。auto& 绑定到真实元素。只读大对象时可改用 const auto&。¦Plain auto copies the element and leaves the vector unchanged. A reference names the actual element. Use a const reference for read-only access to large objects.
参数传递¦Passing arguments¦auto inc = [](«int&» x) { ++x; };↵int n = 3;↵inc(n);↵cout << n;¦4¦int¦const int&¦调用结束后，调用者手中的 n 也应增加。¦The caller should see the increment after the call.¦引用参数直接使用传入的对象。若不用引用，也可以让函数返回新值，并写 n = inc(n)，让数据流更明显。¦A reference parameter works on the caller’s object. Returning a new value and assigning n = inc(n) is another way to make the change explicit.
大小与容量¦Size versus capacity¦vector<int> v{5};↵v.«resize»(3);↵cout << v.size();¦3¦reserve¦push_back¦希望容器真正拥有三个元素，而非仅预留空间。¦Give the vector three actual elements, beyond simply reserving memory.¦resize 扩大时会增加元素。reserve 只准备存储空间，不能据此访问还不存在的下标。用 v.back() 检查新增整数的初值。¦Growing with resize adds elements. reserve only prepares storage and does not make new indices valid. Inspect v.back() after resizing.
子串长度¦Substring lengths¦string s = "sunrise";↵cout << s.substr(3, «2»);¦ri¦5¦3¦从第 3 号位置取两个字符。分清长度和终点。¦Take two characters from index three. Distinguish length from an end position.¦substr 的第二个参数是长度，省略时一直取到末尾。把 2 改成 5 会得到 rise，超过剩余长度的部分被截短。¦The second argument counts characters. Omit it for the remaining suffix. Asking for five yields rise because the count is clipped at the end.
半开区间¦Half-open ranges¦vector<int> a{2, 3, 8};↵cout << accumulate(a.begin(), «a.end() - 1», 0);¦5¦a.end()¦a.begin() + 1¦只累加前两项。标准算法取到起点，停在终点之前。¦Sum only the first two elements. Standard algorithms stop before the end iterator.¦end 指向尾后位置，往回一格恰好指向要排除的 8。累加器类型取决于初值，大数求和可以从 0LL 开始。¦end is one past the vector. Stepping back points at the excluded 8. The initial value determines the accumulator type, so use 0LL for larger integer sums.
查询是否插入¦Does lookup insert?¦map<string, int> m;↵int x = «m.count("k")»;↵cout << m.size() << x;¦00¦m["k"]¦1¦查一个不存在的键，要求字典保持为空且结果为 0。¦Look up an absent key and obtain zero while keeping the map empty.¦count 不改变容器。下标表达式会为缺失的键插入值初始化的整数 0，此时 size 变成 1。¦count leaves the map alone. Subscript access would insert the missing key with a value-initialized zero and raise the size to one.
比较器的方向¦Comparator direction¦vector<int> a{3, 1, 5};↵sort(a.begin(), a.end(), [](int x, int y) { return «x > y»; });↵cout << a.front();¦5¦x < y¦false¦比较器在 x 应排在 y 前面时返回真。要让最大项居首。¦Return true when x should precede y. Put the largest element first.¦结构相同的元素互比应为假。用严格大于实现降序。写成大于等于会破坏标准算法要求的严格弱序。¦Use strict greater-than for descending order. Equivalent elements must compare false both ways. Greater-than-or-equal would violate the strict weak ordering requirement.
定位第一个相等项¦Find the first equal item¦vector<int> a{1, 4, 4, 7};↵auto it = «lower_bound»(a.begin(), a.end(), 4);↵cout << it - a.begin();¦1¦upper_bound¦binary_search¦已排序容器中，第一个不小于 4 的位置正好是第一个 4。¦In this sorted vector, the first element at least four is the first four.¦lower_bound 给出插入到同值区间左侧的位置，upper_bound 给出右侧。减去 begin 得到下标。目标不存在时要在解引用前检查 end。¦lower_bound marks the left edge of equal keys and upper_bound the right. Subtract begin for an index. Check for end before dereferencing a search result.
闭包中的捕获¦Lambda captures¦int n = 2;↵auto f = [«&n»] { return n * n; };↵n = 4;↵cout << f();¦16¦n¦=¦希望调用时读到最新的 n。这里调用发生在 n 的生命周期内。¦Read the current n at call time. The call here is within the lifetime of n.¦引用捕获读取改变后的 4，按值捕获保存创建闭包时的 2。若要把闭包返回给外部，必须考虑被引用对象何时销毁。¦Reference capture sees 4. Value capture would preserve 2 from construction. If a lambda escapes its scope, consider when its referenced objects will be destroyed.`,
  answers: String.raw`
return a[0] + a[1];
return a[0] * a[1] - a[2];
return a[0] * 60 + a[1];
return (a[0] + a[1] - 1) / a[1];
return a[0] / 10 % 10;
return (a[0] + a[1]) % 24;
sort(a.begin(), a.end());↵return a[1];
return a[0] ? 8 + 3 * (a[0] - 1) : 0;
return (a[0] > a[1]) - (a[0] < a[1]);
return a[0] * (a[0] + 1) / 2;
return a[1] / a[2] - (a[0] - 1) / a[2];
int s = 0;↵for (int x = a[0]; x; x /= 10) s += x % 10;↵return s;
int x = a[0], y = a[1];↵while (y) { int r = x % y; x = y; y = r; }↵return x;
int y = a[0];↵return y % 400 == 0 || (y % 4 == 0 && y % 100 != 0) ? 29 : 28;
int n = a[0];↵for (int i = 2; i * i <= n; ++i) if (n % i == 0) return 0;↵return n > 1;
auto range = minmax_element(a.begin(), a.end());↵return *range.second - *range.first;
return max_element(a.begin(), a.end()) - a.begin();
int count = 0;↵for (int i = 1; i < (int)a.size(); ++i) count += a[i] > a[i-1];↵return count;
for (int i = (int)a.size() - 1; i >= 0; --i) if (a[i]) return i;↵return -1;
return count_if(a.begin(), a.end(), [](int x) { return x < 0; });
int sum = 0, sign = 1;↵for (int x : a) { sum += sign * x; sign = -sign; }↵return sum;
int total = 0, need = 0;↵for (int x : a) { total += x; need = max(need, -total); }↵return need;
int best = 1, len = 1;↵for (int i = 1; i < (int)a.size(); ++i) {↵    len = a[i] > a[i-1] ? len + 1 : 1;↵    best = max(best, len);↵}↵return best;
int count = 0;↵for (int i = 1; i < (int)a.size(); ++i) count += a[i] == a[i-1];↵return count;
return set<int>(a.begin(), a.end()).size();
map<int,int> freq;↵int best = 0;↵for (int x : a) best = max(best, ++freq[x]);↵return best;
map<int,int> freq;↵for (int x : a) ++freq[x];↵for (int x : a) if (freq[x] == 1) return x;↵return -1;
sort(a.begin(), a.end());↵return a[(a.size()-1)/2];
sort(a.begin(), a.end());↵int best = a[1] - a[0];↵for (int i = 2; i < (int)a.size(); ++i) best = min(best, a[i] - a[i-1]);↵return best;
sort(a.rbegin(), a.rend());↵return a[0] + a[1] + a[2];
int low = a[0], best = 0;↵for (int x : a) { best = max(best, x - low); low = min(low, x); }↵return best;
int best = a[0];↵for (int x : a) if (make_pair(abs(x), x) < make_pair(abs(best), best)) best = x;↵return best;
int pairs = 0;↵map<int,int> seen;↵for (int x : a) { pairs += seen[-x]; ++seen[x]; }↵return pairs;
int best = a[0], tail = best;↵for (int i = 1; i < (int)a.size(); ++i) {↵    tail = max(a[i], tail + a[i]);↵    best = max(best, tail);↵}↵return best;
int i = 0, j = (int)a.size() - 1, best = 0;↵while (i < j) {↵    best = max(best, (j-i)*min(a[i],a[j]));↵    if (a[i] < a[j]) ++i; else --j;↵}↵return best;
int prev = 0, best = 0;↵for (int x : a) {↵    int next = max(best, prev + x);↵    prev = best;↵    best = next;↵}↵return best;`,
})
