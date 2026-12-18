import { language } from '../language.mjs'
export default language({
  id: 'php',
  name: 'PHP',
  ext: 'php',
  group: 'web',
  summary: [
    '理解数组的键、严格比较和闭包捕获。',
    'Get comfortable with array keys, strict comparisons and closure capture.',
  ],
  stub: 'return 0;',
  template:
    "<?php\nfunction solve(array $a): int {\n    §\n}\n\nforeach (file('/input.txt', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {\n    echo solve(array_map('intval', preg_split('/\\s+/', trim($line)))), \"\\n\";\n}",
  demo: '<?php\n§',
  lessons: String.raw`
从文本取整¦Read an integer¦$s = '012';↵echo «intval»($s);¦12¦strlen¦strrev¦工作台把输入放在虚拟文件 /input.txt 中。先练习把一个数字串转成整数。¦The editor puts input in the virtual file /input.txt. Start by converting a word of digits to an integer.¦intval 默认按十进制解释这个字符串。strlen 统计字节，得到 3。试把字符串改成 '12px'，看看转换和验证的区别。¦intval reads this string in decimal. strlen counts three bytes. Try '12px' to see why conversion alone is not validation.
拼接符号¦Concatenation¦echo '4' «.» '2';¦42¦+¦*¦把两个文本片段接在一起。¦Join two pieces of text.¦点号执行拼接，+ 会把数字串转换后相加。处理金额时应先确认输入究竟代表数字还是编号。¦The dot concatenates. Addition would convert the numeric strings and produce six. Decide whether the input denotes a quantity or an identifier.
严格相等¦Strict equality¦echo ('0' «===» 0) ? 'same' : 'different';¦different¦==¦!==¦希望比较时同时考虑值和类型。¦Check both the value and its type.¦字符串和整数的类型不同，严格比较为假。换成 == 会做类型转换，查找时也可为 in_array 开启严格模式。¦The string and integer differ in type. Loose equality coerces them. The strict flag on in_array gives you the same control during searches.
遍历键值¦Keys and values¦$s = 0;↵foreach ([2 => 4, 5 => 8] as $k => $v) {↵    $s += «$k»;↵}↵echo $s;¦7¦$v¦1¦要累加的是两个键，观察箭头两侧的变量。¦Sum the two keys. Observe the variables on either side of the arrow.¦foreach 将左侧绑定到键、右侧绑定到值。数组键无需连续，所以按下标从 0 数到 count−1 可能漏项。¦foreach binds the key on the left and the value on the right. Keys need not be consecutive, so a numeric loop could miss entries.
引用参数¦Reference parameters¦function up(«&$n») { $n++; }↵$v = 4;↵up($v);↵echo $v;¦5¦$n¦int $n¦希望函数能修改调用处的变量。¦Let the function modify its caller’s variable.¦& 写在形参上让参数成为引用。仅声明类型不会改变按值传递的方式。也可让函数返回新值来减少隐式修改。¦The ampersand marks a reference parameter. A type declaration alone still passes by value. Returning the new value can make the update more explicit.
数组合并¦Combining arrays¦$a = [1, 2];↵$b = [8];↵echo count(«array_merge($a, $b)»);¦3¦$a + $b¦$b¦两边的下标 0 都应保留，合并后重新编号。¦Keep both items at index zero and renumber the result.¦array_merge 会把数字键的值依次追加。加号表示数组并集，重名键保留左侧值。试试字符串键，规则会有所不同。¦array_merge appends values with numeric keys. Array union keeps the left value on a key collision. Try string keys to see the different merge rule.
子串的起点¦Negative offsets¦echo substr("trail", «-2»);¦il¦2¦-3¦只取字符串末尾两个 ASCII 字符。¦Keep just the last two ASCII characters.¦负偏移从末尾开始计数，省略长度会一直取到末尾。substr 按字节操作，多字节字符要另选工具。¦A negative offset counts from the end. Omitting the length takes the rest. substr works in bytes, so multibyte text needs special care.
过滤保留键¦Filtering retains keys¦$a = array_filter([0, 4, 6]);↵echo «array_key_first»($a);¦1¦count¦max¦去掉 0 后，原来的下标会不会重新排列？¦When zero is removed, do the surviving keys change?¦array_filter 保留原键，因此首个键为 1。若需要连续下标，可以把结果再交给 array_values。¦array_filter preserves existing keys, so the first key is one. Apply array_values to produce dense indices.
缺失还是空值¦Absent or null¦$a = ['x' => null];↵echo «array_key_exists('x', $a)» ? 1 : 0;¦1¦isset($a['x'])¦isset($a['y'])¦只检查键是否存在，即使内容为空也算。¦Count a key as present even when its value is null.¦isset 在值为 null 时返回假。array_key_exists 只看键，适合区分从未填写和明确清空。¦isset returns false for null. array_key_exists checks membership, which distinguishes an omitted field from one explicitly cleared.
按值排序保留键¦Preserve keys while sorting¦$a = ['x'=>9, 'y'=>1];↵«asort»($a);↵echo array_key_first($a);¦y¦ksort¦sort¦按值升序排列，还要保留键与值的关系。¦Order by ascending value while retaining key associations.¦asort 保留关联，ksort 按键排序，sort 则重排数字键。这些函数直接修改传入数组。¦asort preserves associations. ksort uses keys for ordering, while sort reindexes. All three change the input array.
闭包捕获¦Closure capture¦$k = 2;↵$f = function () use («&$k») { return $k; };↵$k = 9;↵echo $f();¦9¦$k¦$k, $x¦让闭包在执行时看到新值。¦Read the updated variable at invocation.¦use ($k) 在创建时保留旧值，use (&$k) 则捕获引用。改成箭头函数会自动按值捕获。¦use ($k) keeps the creation-time value. Capturing by reference sees later assignments. Arrow functions capture by value automatically.
生成器的暂停点¦Suspending a generator¦function seq() { yield 4; yield 9; }↵$g = seq();↵$g->«next»();↵echo $g->current();¦9¦rewind¦valid¦生成器会在 yield 处暂停，目标是第二个值。¦A generator pauses at yield. Reach the second value.¦初次调用 next 会先初始化生成器，再前进到下一处 yield。current 读取当前位置，连续读取不会再次前进。¦The first next initializes the generator and advances it to the following yield. Reading current repeatedly does not advance it.`,
  answers: String.raw`
return array_sum($a);
return $a[0] * $a[1] - $a[2];
return 60 * $a[0] + $a[1];
return intdiv($a[0] + $a[1] - 1, $a[1]);
return intdiv($a[0], 10) % 10;
return array_sum($a) % 24;
sort($a);↵return $a[1];
return $a[0] ? 8 + 3 * ($a[0] - 1) : 0;
return $a[0] <=> $a[1];
return intdiv($a[0] * ($a[0] + 1), 2);
[$l, $r, $k] = $a;↵return intdiv($r, $k) - intdiv($l - 1, $k);
return array_sum(str_split((string)$a[0]));
[$x, $y] = $a;↵while ($y) [$x, $y] = [$y, $x % $y];↵return $x;
$y = $a[0];↵return ($y % 400 == 0 || ($y % 4 == 0 && $y % 100 != 0)) ? 29 : 28;
$n = $a[0];↵for ($i = 2; $i * $i <= $n; $i++) if ($n % $i == 0) return 0;↵return (int)($n > 1);
return max($a) - min($a);
return array_search(max($a), $a, true);
$count = 0;↵for ($i=1; $i<count($a); $i++) $count += $a[$i] > $a[$i-1];↵return $count;
for ($i=count($a)-1; $i>=0; $i--) if ($a[$i]) return $i;↵return -1;
return count(array_filter($a, fn($x) => $x < 0));
$sum = 0;↵foreach ($a as $i=>$x) $sum += $i % 2 ? -$x : $x;↵return $sum;
$s = $need = 0;↵foreach ($a as $x) { $s += $x; $need = max($need, -$s); }↵return $need;
$best = $len = 1;↵for ($i=1; $i<count($a); $i++) {↵    $len = $a[$i] > $a[$i-1] ? $len+1 : 1;↵    $best = max($best, $len);↵}↵return $best;
$count = 0;↵for ($i=1; $i<count($a); $i++) $count += $a[$i] == $a[$i-1];↵return $count;
return count(array_unique($a));
return max(array_count_values($a));
$f = array_count_values($a);↵foreach ($a as $x) if ($f[$x] === 1) return $x;↵return -1;
sort($a);↵return $a[intdiv(count($a)-1, 2)];
sort($a);↵$best = PHP_INT_MAX;↵for ($i=1; $i<count($a); $i++) $best = min($best, $a[$i]-$a[$i-1]);↵return $best;
rsort($a);↵return array_sum(array_slice($a, 0, 3));
$best = 0; $low = $a[0];↵foreach ($a as $x) { $best=max($best,$x-$low); $low=min($x,$low); }↵return $best;
usort($a, fn($x,$y) => [abs($x),$x] <=> [abs($y),$y]);↵return $a[0];
$seen = []; $n = 0;↵foreach ($a as $x) {↵    $n += $seen[-$x] ?? 0;↵    $seen[$x] = ($seen[$x] ?? 0) + 1;↵}↵return $n;
$tail = $best = $a[0];↵foreach (array_slice($a, 1) as $x) {↵    $tail=max($x, $tail+$x);↵    $best=max($best,$tail);↵}↵return $best;
$i=0; $j=count($a)-1; $best=0;↵while ($i<$j) {↵    $best=max($best, ($j-$i)*min($a[$i],$a[$j]));↵    if ($a[$i]<$a[$j]) $i++; else $j--;↵}↵return $best;
$prev = $best = 0;↵foreach ($a as $x) [$prev,$best] = [$best,max($best,$prev+$x)];↵return $best;`,
})
