import { language } from '../language.mjs'
export default language({
  id: 'perl',
  name: 'Perl',
  ext: 'pl',
  group: 'data',
  summary: [
    '在标量、列表和正则表达式之间转换数据。',
    'Move between scalars, lists, hashes and regular expressions.',
  ],
  stub: 'return 0;',
  template:
    'use strict;\nuse warnings;\nuse List::Util qw(min max sum);\n\nsub solve {\n    my @a = @_;\n    §\n}\n\nwhile (<STDIN>) {\n    my @values = map { 0 + $_ } split;\n    print solve(@values), "\\n" if @values;\n}',
  demo: 'use strict;\nuse warnings;\n§',
  lessons: String.raw`
插值与引号¦Interpolation and quotes¦my $id = 7;↵print «"A$id"», "\n";¦A7¦'A$id'¦$id¦把编号带入文本标签，留意两种引号的含义。¦Insert an ID into a label and notice which quotes expand variables.¦双引号解析变量与转义序列。单引号里的美元符号按字面保留。my 把变量限制到当前词法作用域。¦Double quotes expand variables and escape sequences. Single quotes keep the dollar sign literal. my gives the variable lexical scope.
数字与文本运算¦Numbers and text¦my ($x, $y) = ("4", "2");↵print(($x «.» $y), "\n");¦42¦+¦*¦把两个数字字符连接成两位数文本。¦Join two digit strings to form a two-character label.¦点号选择字符串连接，加号会先按数字解释操作数。运算符决定这里所需的上下文。¦A dot concatenates strings. Plus interprets the operands as numbers. Here the operator selects the context.
字符串相等¦Comparing strings¦my $s = "08";↵print(($s «eq» "8" ? "same" : "different"), "\n");¦different¦==¦ne¦编号保留前导零，只有字符完全一致才算相同。¦IDs retain their leading zeros. Require the exact same characters.¦eq 比较字符串，双等号比较数值。两个文本都表示数字 8，但外观不同。¦eq compares text while == compares numbers. Both strings represent the number eight but spell it differently.
遍历列表¦Looping over a list¦my $s = 0;↵for my $x (1..4) {↵    next if $x «==» 3;↵    $s += $x;↵}↵print "$s\n";¦7¦<¦>¦在 1 到 4 的总和里跳过数值 3。¦Sum the integers one through four, skipping three.¦范围运算符包含两端。语句末尾的 if 只在条件为真时执行 next，下一轮仍照常运行。¦This range includes both ends. The postfix if triggers next only for a matching item, leaving later iterations intact.
子程序参数¦Subroutine arguments¦sub price {↵    my ($n, $rate) = «@_»;↵    return $n * $rate;↵}↵print price(3, 4), "\n";¦12¦(1, 4)¦(3, 5)¦从本次调用的参数列表中依次取出数量与单价。¦Recover the quantity and rate from the current call’s arguments.¦子程序通过 @_ 接收参数。这里把前两个值复制到局部标量中，乘积通过 return 返回。¦A subroutine receives its arguments in @_. List assignment copies the first two into local scalars and return supplies their product.
标量上下文¦Scalar context¦my @x = (7, 3, 9);↵my $n = «scalar @x»;↵print "$n\n";¦3¦$#x¦$x[0]¦拿到数组长度，注意末尾下标与元素个数相差一。¦Find the array length and distinguish it from the last valid index.¦数组在标量上下文中给出元素个数。$#x 是末尾下标，空数组时它为 −1。¦An array in scalar context gives its element count. $#x is the final index, which is −1 for an empty array.
哈希的键¦Hash keys¦my %count;↵$count{$_}++ for qw(red blue red);↵print $count{«red»}, "\n";¦2¦blue¦green¦用单词本身作为键统计频率。¦Use the word itself as a key to count occurrences.¦百分号引用整个哈希，取一个值时使用美元符号和花括号。自增把第一次出现的键从零计起。¦Percent refers to the whole hash. A single value uses a dollar sign and braces. Incrementing a new entry starts its count from zero.
捕获一段数字¦Capturing digits¦my $s = "tag-042";↵if ($s =~ /(«\d+»)/) { print "$1\n"; }¦042¦\d¦\w+¦提取完整数字段，同时保留前面的零。¦Capture the entire run of digits and keep the leading zero.¦括号把第一组匹配放进 $1。加号让数字模式连续匹配。按文本打印就不会丢掉前导零。¦Parentheses capture the first group in $1. The plus extends the match across consecutive digits. Printing the text preserves the leading zero.
全局替换¦Replacing every match¦my $s = "a-b-c";↵$s =~ s/-/:/«g»;↵print "$s\n";¦a:b:c¦i¦m¦把标签中的每个短横线都换成冒号。¦Replace every dash in the label with a colon.¦g 让替换继续寻找下一个匹配。没有它只替换第一处，i 则影响大小写匹配。¦The g modifier continues beyond the first match. Without it only the first dash changes. The i modifier controls case matching.
筛选与映射¦Filtering and mapping¦my @a = (1, 2, 3, 4);↵my @b = map { $_ * 2 } «grep» { $_ % 2 == 0 } @a;↵print join(",", @b), "\n";¦4,8¦map¦sort¦保留偶数，再把保留下来的元素翻倍。¦Keep even numbers and double the surviving values.¦从右往左读这条表达式。grep 保留符合条件的原值，map 把每个留下的原值换成计算结果。¦Read the expression from right to left. grep keeps original values that pass the test. map transforms the survivors.
数值排序¦Numeric ordering¦my @x = sort { $a «<=>» $b } (11, 2, 3);↵print join(",", @x), "\n";¦2,3,11¦cmp¦+¦按数值从小到大排，避免 11 排在 2 前面。¦Sort by numeric value so eleven cannot come before two.¦比较块使用特殊变量 $a 和 $b。飞船运算符按数值给出负数、零或正数，cmp 按字符串顺序比较。¦The comparator receives the special variables $a and $b. The spaceship operator reports numeric ordering with a negative, zero or positive value. cmp compares strings.
数组引用¦Array references¦my $rows = [[2, 4], [5, 8]];↵print $rows->[«1»][0], "\n";¦5¦0¦-2¦取二维结构中第二行的第一项。¦Read the first entry in the second row of a nested structure.¦方括号创建匿名数组的引用。箭头用于解引用，相邻两层下标之间可以省略第二个箭头。¦Square brackets create an anonymous array reference. The arrow dereferences it and can be omitted between adjacent subscripts.`,
  answers: String.raw`
return $a[0] + $a[1];
return $a[0] * $a[1] - $a[2];
return 60 * $a[0] + $a[1];
return int(($a[0] + $a[1] - 1) / $a[1]);
return int($a[0]/10) % 10;
return sum(@a) % 24;
return sum(@a) - min(@a) - max(@a);
return $a[0] ? 8 + 3 * ($a[0]-1) : 0;
return $a[0] <=> $a[1];
return $a[0] * ($a[0]+1) / 2;
return int($a[1]/$a[2]) - int(($a[0]-1)/$a[2]);
return sum(split //, $a[0]);
my ($x, $y) = @a;↵while ($y) { ($x, $y) = ($y, $x % $y) }↵return $x;
my $y = $a[0];↵return $y%400 == 0 || ($y%4 == 0 && $y%100 != 0) ? 29 : 28;
my $n = $a[0];↵for my $d (2..int(sqrt($n))) { return 0 if $n % $d == 0 }↵return $n > 1 ? 1 : 0;
return max(@a) - min(@a);
my $m = max(@a);↵for (0..$#a) { return $_ if $a[$_] == $m }
return scalar grep { $a[$_] > $a[$_-1] } 1..$#a;
for (reverse 0..$#a) { return $_ if $a[$_] }↵return -1;
return scalar grep { $_ < 0 } @a;
return sum(map { $_ % 2 ? -$a[$_] : $a[$_] } 0..$#a);
my ($s, $need) = (0,0);↵for (@a) { $s += $_; $need = max($need, -$s) }↵return $need;
my ($run,$best) = (1,1);↵for (1..$#a) {↵    $run = $a[$_] > $a[$_-1] ? $run+1 : 1;↵    $best = max($best,$run);↵}↵return $best;
return scalar grep { $a[$_] == $a[$_-1] } 1..$#a;
my %seen;↵$seen{$_} = 1 for @a;↵return scalar keys %seen;
my %f;↵$f{$_}++ for @a;↵return max(values %f);
my %f;↵$f{$_}++ for @a;↵for (@a) { return $_ if $f{$_} == 1 }↵return -1;
@a = sort { $a <=> $b } @a;↵return $a[int($#a/2)];
@a = sort { $a <=> $b } @a;↵return min(map { $a[$_] - $a[$_-1] } 1..$#a);
@a = sort { $b <=> $a } @a;↵return sum(@a[0..2]);
my ($low,$best) = ($a[0],0);↵for (@a) { $best = max($best, $_-$low); $low = min($low,$_) }↵return $best;
return (sort { abs($a) <=> abs($b) || $a <=> $b } @a)[0];
my %seen;↵my $count = 0;↵for my $x (@a) { $count += $seen{-$x} // 0; $seen{$x}++ }↵return $count;
my $tail = shift @a;↵my $best = $tail;↵for (@a) { $tail = max($_, $tail+$_); $best = max($best,$tail) }↵return $best;
my ($i,$j,$best) = (0,$#a,0);↵while ($i < $j) {↵    $best = max($best,($j-$i)*min($a[$i],$a[$j]));↵    if ($a[$i] < $a[$j]) { $i++ } else { $j-- }↵}↵return $best;
my ($prev,$best) = (0,0);↵for (@a) { ($prev,$best) = ($best, max($best,$prev+$_)) }↵return $best;`,
})
