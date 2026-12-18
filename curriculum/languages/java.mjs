import { language } from '../language.mjs'
export default language({
  id: 'java',
  name: 'Java',
  ext: 'java',
  group: 'systems',
  summary: [
    '从基本类型和集合到记录类、泛型与 Stream。',
    'Explore primitives, collections, records, generics and streams.',
  ],
  stub: 'return 0;',
  template:
    'import java.io.*;\nimport java.util.*;\n\nclass Main {\n    static int solve(int[] a) {\n        §\n    }\n\n    public static void main(String[] args) throws IOException {\n        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));\n        for (String line; (line = in.readLine()) != null;) {\n            if (line.trim().isEmpty()) continue;\n            int[] a = Arrays.stream(line.trim().split("\\\\s+"))\n                .mapToInt(Integer::parseInt).toArray();\n            System.out.println(solve(a));\n        }\n    }\n}',
  demo: 'import java.util.*;\n\nclass Main {\n    public static void main(String[] args) {\n        §\n    }\n}',
  lessons: String.raw`
让数字先相加¦Numbers before strings¦int x = 7;↵System.out.println("row " + «(x + 2)»);¦row 9¦x + 2¦"x + 2"¦给第 7 行加上两行表头。输出行号时，先决定哪两个值应该相加。¦Offset row seven by two header rows. Decide which values to add before constructing the label.¦加法从左向右结合。一旦左侧是字符串，加号就拼接文本。去掉括号会得到 row 72，数字没有机会相加。¦Addition associates to the left. Once the left operand is a string, plus concatenates text. Remove the parentheses and you get row 72.
除法与类型提升¦Division and promotion¦int made = 3, total = 4;↵System.out.println(«(double) made» / total);¦0.75¦made¦(int) made¦三次命中，四次尝试。想得到小数，类型转换应该放在除法之前还是之后？¦Three hits in four tries. Decide when to convert to preserve the fraction.¦把任一操作数转为 double，另一个也会提升。整除后再转换只能得到 0.0，小数部分已经丢失。¦Casting either operand to double promotes the other one. Converting after integer division yields 0.0 because the fraction is already gone.
字符串的内容¦String equality¦String key = new String("go");↵System.out.println(key.«equals»("go"));¦true¦compareTo¦indexOf¦输入刚好拼成 go 时才放行。两个文本对象即使来自不同位置也应视为相同。¦Accept the command go even when its text came from a different string object.¦equals 检查内容。双等号检查引用是否指向同一个对象。把参数改成 GO，观察大小写的影响。¦equals checks content. The == operator compares object identity. Change the argument to GO to see how case affects the result.
增强循环¦Enhanced loops¦int total = 0;↵for (int score : new int[]{3, 6, 9}) {↵    if (score == 6) «continue»;↵    total += score;↵}↵System.out.println(total);¦12¦break¦total++¦跳过中间那次试跑，其他成绩照常累加。¦Discard the middle trial while counting all other scores.¦continue 只结束当前轮，break 会退出整个循环。增强循环依次取出数组的值，不能靠给 score 赋值改写数组。¦continue skips just the current iteration. break would leave the loop. The loop variable holds a copy of each int, so changing it cannot update the array.
局部记录类¦Local records¦record Point(int x, int y) {↵    int area() { return x * y; }↵}↵var p = new Point(3, 5);↵System.out.println(p.«area»());¦15¦x¦y¦把两条边长打包成一个值，并让这个值自己计算面积。¦Bundle two side lengths into a value that can compute its own area.¦record 为每个组件生成同名访问器。area 是额外定义的方法，能直接读两个字段。试着比较两个相同坐标的记录。¦A record supplies an accessor named after each component. The extra area method reads both fields. Try comparing two records with identical coordinates.
数组的副本¦Array copies¦int[] a = {4, 8};↵int[] b = «a.clone()»;↵b[0] = 1;↵System.out.println(a[0]);¦4¦a¦(a)¦想在新数组里试改一个数，同时保留原始数据。¦Try a change in a new array and preserve the original measurements.¦直接赋值只复制引用。clone 为一维 int 数组分配独立存储。多维数组的外层复制仍然共享内层数组。¦Assignment copies the reference. clone gives this int array its own storage. With nested arrays an outer clone still shares the inner arrays.
列表删除的重载¦List removal overloads¦List<Integer> a = new ArrayList<>(List.of(1, 8, 1));↵a.remove(«Integer.valueOf(1)»);↵System.out.println(a);¦[8, 1]¦1¦2¦删掉首次出现的数值 1。注意列表同时提供按位置和按值删除。¦Remove the first occurrence of the value one. This list offers both index and value removal.¦传 int 调用按下标删除的重载，传 Integer 才选择按对象删除。外层 ArrayList 把只读起始列表复制成可修改列表。¦An int selects the index overload. An Integer selects the object overload. The ArrayList constructor makes a mutable copy of the initial unmodifiable list.
双端队列¦Deque operations¦Deque<Integer> q = new ArrayDeque<>();↵q.addLast(2);↵q.addLast(5);↵System.out.println(q.«removeFirst»());¦2¦removeLast¦peekLast¦先到的任务先处理，取出任务时还要把它从队列删掉。¦Process the oldest job first and remove it as you take it.¦同一端出入产生栈的顺序，异端出入产生队列顺序。队列为空时 removeFirst 抛出异常，pollFirst 会返回 null。¦Using opposite ends gives FIFO order. Using one end gives a stack. On an empty deque removeFirst throws, while pollFirst returns null.
频次表的合并¦Merging counts¦Map<String, Integer> f = new HashMap<>();↵for (String s : List.of("a", "b", "a")) {↵    f.merge(s, 1, Integer::«sum»);↵}↵System.out.println(f.get("a"));¦2¦min¦max¦一个词第一次出现时记为 1，再出现时把计数增加 1。¦Start each word at one and add one on later visits.¦merge 在键缺失时直接存入 1，已有值时调用方法引用计算新值。换成 max 会让计数始终停在 1。¦merge stores one for an absent key and uses the method reference to combine existing counts. With max each count would stay at one.
泛型上界¦Upper-bounded wildcards¦List<? extends Number> a = List.of(3.9, 7.1);↵System.out.println(a.get(0).«intValue»());¦3¦doubleValue¦floatValue¦列表里可以有不同的数值类型。要截去小数，先看公共父类提供了哪些转换。¦The list may hold different numeric types. Find a conversion on their shared superclass that drops the fraction.¦上界允许把元素当作 Number 读取。编译器不知道具体子类型，所以不能往这个引用里随意添加整数。¦The bound lets you read elements as Number. The compiler does not know the precise subtype, so it cannot safely let you add an arbitrary Integer.
比较器与排序¦Comparator chains¦var a = new ArrayList<>(List.of("cat", "bee", "ox"));↵a.sort(Comparator.comparingInt(String::length)↵    .thenComparing(Comparator.«naturalOrder»()));↵System.out.println(a);¦[ox, bee, cat]¦reverseOrder¦hashCode¦先按长度排，再让等长单词按自然顺序排列。¦Sort words by length and break ties using natural order.¦先比较主键，只有主键相等才调用 thenComparing。反转第二个比较器只会改变两个三字母词的顺序。¦thenComparing runs only for equal primary keys. Reversing the second comparator changes only the three-letter words.
流的惰性计算¦Lazy stream pipelines¦int score = List.of(1, 2, 2, 3).stream()↵    .«distinct»()↵    .mapToInt(x -> x * x).sum();↵System.out.println(score);¦14¦sorted¦sequential¦不同编号只计一次，最终得分是这些编号的平方和。¦Count each distinct ID once, then sum the squared IDs.¦distinct 需要记住已见元素，mapToInt 转成整数流。终止操作 sum 触发流水线。去掉去重后第二个 2 会再贡献 4。¦distinct remembers seen elements and mapToInt produces an integer stream. The terminal sum starts evaluation. Without deduplication the second two adds another four.`,
  answers: String.raw`
return a[0] + a[1];
return a[0] * a[1] - a[2];
return a[0] * 60 + a[1];
return (a[0] + a[1] - 1) / a[1];
return a[0] / 10 % 10;
return (a[0] + a[1]) % 24;
Arrays.sort(a);↵return a[1];
return a[0] == 0 ? 0 : 8 + (a[0] - 1) * 3;
return Integer.compare(a[0], a[1]);
return a[0] * (a[0] + 1) / 2;
return a[1] / a[2] - (a[0] - 1) / a[2];
int sum = 0;↵for (int x = a[0]; x > 0; x /= 10) sum += x % 10;↵return sum;
int x = a[0], y = a[1];↵while (y != 0) { int r = x % y; x = y; y = r; }↵return x;
return java.time.Year.isLeap(a[0]) ? 29 : 28;
int n = a[0];↵for (int d = 2; d*d <= n; ++d) if (n % d == 0) return 0;↵return n >= 2 ? 1 : 0;
IntSummaryStatistics s = Arrays.stream(a).summaryStatistics();↵return s.getMax() - s.getMin();
int best = 0;↵for (int i = 1; i < a.length; i++) if (a[i] > a[best]) best = i;↵return best;
int count = 0;↵for (int i = 1; i < a.length; i++) if (a[i] > a[i-1]) count++;↵return count;
for (int i = a.length - 1; i >= 0; i--) if (a[i] != 0) return i;↵return -1;
return (int) Arrays.stream(a).filter(x -> x < 0).count();
int s = 0;↵for (int i = 0; i < a.length; i++) s += i % 2 == 0 ? a[i] : -a[i];↵return s;
int s = 0, need = 0;↵for (int x : a) { s += x; need = Math.max(need, -s); }↵return need;
int run = 1, best = 1;↵for (int i = 1; i < a.length; i++) {↵    run = a[i] > a[i-1] ? run + 1 : 1;↵    best = Math.max(best, run);↵}↵return best;
int count = 0;↵for (int i = 1; i < a.length; i++) if (a[i] == a[i-1]) count++;↵return count;
return (int) Arrays.stream(a).distinct().count();
Map<Integer, Integer> f = new HashMap<>();↵int best = 0;↵for (int x : a) best = Math.max(best, f.merge(x, 1, Integer::sum));↵return best;
Map<Integer, Integer> f = new HashMap<>();↵for (int x : a) f.merge(x, 1, Integer::sum);↵for (int x : a) if (f.get(x) == 1) return x;↵return -1;
Arrays.sort(a);↵return a[(a.length - 1) / 2];
Arrays.sort(a);↵int best = a[1] - a[0];↵for (int i = 2; i < a.length; i++) best = Math.min(best, a[i] - a[i-1]);↵return best;
Arrays.sort(a);↵int n = a.length;↵return a[n-1] + a[n-2] + a[n-3];
int low = a[0], best = 0;↵for (int x : a) { best = Math.max(best, x-low); low = Math.min(low, x); }↵return best;
int best = a[0];↵for (int x : a) {↵    if (Math.abs(x) < Math.abs(best) || (Math.abs(x) == Math.abs(best) && x < best)) best = x;↵}↵return best;
Map<Integer, Integer> f = new HashMap<>();↵int pairs = 0;↵for (int x : a) {↵    pairs += f.getOrDefault(-x, 0);↵    f.merge(x, 1, Integer::sum);↵}↵return pairs;
int best = a[0], tail = best;↵for (int i = 1; i < a.length; i++) {↵    tail = Math.max(a[i], tail + a[i]);↵    best = Math.max(best, tail);↵}↵return best;
int l = 0, r = a.length - 1, best = 0;↵while (l < r) {↵    best = Math.max(best, (r-l) * Math.min(a[l], a[r]));↵    if (a[l] < a[r]) l++; else r--;↵}↵return best;
int prev = 0, best = 0;↵for (int pay : a) {↵    int next = Math.max(best, prev + pay);↵    prev = best; best = next;↵}↵return best;`,
})
