import { language } from '../language.mjs'

export default language({
  id: 'pascal',
  name: 'Pascal',
  ext: 'pas',
  group: 'systems',
  summary: [
    '从读写、下标到过程、集合和动态数组。',
    'Work with indices, procedures, sets and dynamic arrays in Free Pascal.',
  ],
  template: String.raw`program Main;
{$mode objfpc}{$H+}
uses SysUtils, StrUtils, Math;
type TData = array of LongInt;

function Solve(a: TData): LongInt;
§

var
  line: string;
  nums: TData;
  i, n: LongInt;
begin
  while not EOF do
  begin
    ReadLn(line);
    n := WordCount(line, [' ', #9]);
    if n = 0 then Continue;
    SetLength(nums, n);
    for i := 0 to n - 1 do
      nums[i] := StrToInt(ExtractWord(i + 1, line, [' ', #9]));
    WriteLn(Solve(nums));
  end;
end.`,
  demo: String.raw`program Lesson;
{$mode objfpc}{$H+}
uses SysUtils, Math;
§.`,
  stub: String.raw`begin
  Result := 0;
end;`,
  transform(row) {
    const parts = row.split('|')
    const body = parts.pop()
    return (
      (parts.length ? 'var ' + parts[0] + ': LongInt;\n' : '') +
      'begin\n  ' +
      body.replaceAll('\n', '\n  ') +
      '\nend;'
    )
  },
  lessons: String.raw`
按顺序写出两项¦Print two values in order¦begin↵  Write(12);↵  «WriteLn»(3)↵end¦123¦ReadLn¦Read¦先写出 12，不换行，再写出 3 并结束这一行。¦Write twelve without a newline, then print three and finish the line.¦Write 不自动添加空格或换行。若想输出 12 3，可以给第一条语句再传入一个空格字符。¦Write adds no spaces or line breaks on its own. Pass a space as another argument to the first call for two separate numbers.
商与余数¦Quotients and remainders¦begin↵  WriteLn(23 «mod» 5)↵end¦3¦div¦-¦每盒放五件，求 23 件中装完四盒后剩下的数量。¦Pack items five to a box. How many of the twenty-three items are left after four full boxes?¦div 给出整数商 4，mod 给出余数 3。对正数，原数等于商乘以除数再加余数。¦Here div gives a quotient of four and mod gives a remainder of three. Multiply the quotient by five and add the remainder to recover the original number.
分支之间的标点¦Punctuation around else¦var n: LongInt;↵begin↵  n := 0;↵  if n «=» 0 then↵    WriteLn(1)↵  else↵    WriteLn(2)↵end¦1¦<>¦>¦当 n 为零时进入第一个分支。注意比较与赋值符号的区别。¦Take the first branch when n is zero. Distinguish equality from assignment.¦等号比较两个值，冒号加等号才是赋值。then 后的语句与 else 同属一个结构，中间不写分号。¦A single equals sign compares values. Assignment uses a colon followed by equals. The statement before else has no terminating semicolon.
从右向左访问¦Traverse in reverse¦var i, n: LongInt;↵begin↵  n := 0;↵  for i := 3 «downto» 1 do↵    n := n * 10 + i;↵  WriteLn(n)↵end¦321¦to¦until¦循环变量依次取 3、2、1，按位拼成一个数。¦Visit three, two and one in that order, appending each digit.¦downto 逐次减一并包含末值。改用 to 后，起点大于终点，循环不会执行。¦The downto form decrements by one and includes the endpoint. With to, this starting value is already above the endpoint and the loop never runs.
过程的引用参数¦Pass an argument by reference¦procedure Bump(«var» x: LongInt);↵begin↵  Inc(x)↵end;↵var n: LongInt;↵begin↵  n := 8; Bump(n); WriteLn(n)↵end¦9¦const¦type¦过程结束后，调用者的 n 必须比之前大一。¦The caller must see its variable increase by one after the procedure returns.¦var 形参直接引用实参。删除 var 就会修改局部副本。使用 const 时编译器会阻止写入。¦A var parameter refers to the caller’s variable. Omitting it changes a local copy. A const parameter prevents the write.
真正的数组下界¦Find the actual lower bound¦var t: array[-2..2] of LongInt;↵begin↵  t[-2] := 7; t[0] := 4; t[2] := 9;↵  WriteLn(t[«Low(t)»])↵end¦7¦0¦High(t)¦读出声明中最靠左的元素。数组不一定从零开始。¦Read the first declared element. This array does not start at zero.¦Low 与 High 分别返回 −2 和 2。遍历时写 Low(t) 到 High(t)，修改声明范围后也不必重写循环。¦Low and High give −2 and 2 here. Iterating between those bounds keeps the loop valid if the declaration changes.
字符串从一计数¦One-based string positions¦var s: string;↵begin↵  s := 'river';↵  WriteLn(Copy(s, «2», 3))↵end¦ive¦1¦3¦用 Copy 取出第二个字符开始的三个 ASCII 字符。¦Use Copy for three ASCII characters starting at the second position.¦Copy 的参数是起始位置和长度。此处字符串位置从 1 开始，2 到 4 依次是 i、v、e。¦Copy takes a starting position and a length. Positions here start at one. Positions two through four hold i, v and e.
动态数组的末项¦Last item of a dynamic array¦var a: array of LongInt;↵begin↵  SetLength(a, 4);↵  WriteLn(«High(a)»)↵end¦3¦Length(a)¦Low(a)¦刚分配了四个元素，问最后一个合法的下标。¦Four elements have just been allocated. Print the last valid index.¦动态数组从零开始。Length 为 4，最大下标为 3。空数组的 High 为 −1，不能对它解引用。¦Dynamic arrays start at index zero. With length four the last index is three. An empty array has a high bound of −1 and no element to dereference.
集合里的重复项¦Duplicate set members¦type TDays = set of 1..7;↵var d: TDays;↵begin↵  d := [1, 3, 5];↵  Include(d, 3);↵  WriteLn(Ord(«3» in d))↵end¦1¦2¦6¦重复加入星期三，再检查它是否仍在集合里。¦Include Wednesday a second time and check whether it remains a member.¦Include 是幂等操作，加入已存在的成员不会使它消失。Ord 把布尔值 True 转成 1。¦Include is idempotent. Adding an existing member leaves it present. Ord maps the Boolean true to one.
把字段放进记录¦Group fields in a record¦type TPoint = record x, y: LongInt end;↵var p: TPoint;↵begin↵  p.x := 3; p.y := 4;↵  WriteLn(Sqr(p.x) + Sqr(«p.y»))↵end¦25¦p.x¦0¦计算这个点到原点的距离平方，两个坐标各使用一次。¦Compute the squared distance to the origin using each coordinate once.¦record 把字段保存在同一个值中，用点号选择。先计算距离平方可以在比较距离时避开开方。¦A record stores related fields in one value. Select fields with a dot. Comparing squared distances saves a square root.
递归的基例¦Stop a recursive function¦function F(n: LongInt): LongInt;↵begin↵  if n = 0 then Exit(«1»);↵  Result := n * F(n - 1)↵end;↵begin↵  WriteLn(F(4))↵end¦24¦0¦2¦按阶乘的递推式写函数。决定最后一层要返回哪个乘法单位元。¦Follow the recurrence for factorial. Pick the multiplicative identity for the final call.¦在 objfpc 模式中，Exit 带参数时立即返回给定值。乘法链要从 1 开始，返回 0 会让每一层都变为 0。¦In objfpc mode, Exit with a value returns immediately. One preserves the product. A zero base case would make every level return zero.
检查转换结果¦Check numeric conversion¦var n, err: LongInt;↵begin↵  Val('12x', n, err);↵  WriteLn(«err»)↵end¦3¦0¦Length('12')¦转换失败时报告出错字符的位置，不能使用未成功转换的结果。¦Report the position of the bad character when conversion fails. Avoid reading an invalid converted value.¦Val 把状态写入第三个参数。成功时是零，否则是第一个不合法字符的位置。这里 x 在第三位。¦Val writes a status to its third argument. Zero means success. Otherwise the status is the first invalid position, here the third character x.
`,
  answers: String.raw`
Result := a[0] + a[1]
Result := a[0] * a[1] - a[2]
Result := 60 * a[0] + a[1]
Result := (a[0] + a[1] - 1) div a[1]
Result := (a[0] div 10) mod 10
Result := (a[0] + a[1]) mod 24
Result := a[0] + a[1] + a[2] - Min(a[0], Min(a[1], a[2])) - Max(a[0], Max(a[1], a[2]))
if a[0] = 0 then Result := 0 else Result := 8 + 3 * (a[0] - 1)
Result := Ord(a[0] > a[1]) - Ord(a[0] < a[1])
Result := a[0] * (a[0] + 1) div 2
Result := a[1] div a[2] - (a[0] - 1) div a[2]
x|x := a[0]; Result := 0;↵while x > 0 do begin↵  Inc(Result, x mod 10); x := x div 10↵end
x, y, r|x := a[0]; y := a[1];↵while y <> 0 do begin↵  r := x mod y; x := y; y := r↵end;↵Result := x
y|y := a[0];↵if (y mod 400 = 0) or ((y mod 4 = 0) and (y mod 100 <> 0)) then Result := 29 else Result := 28
d|if a[0] < 2 then Exit(0);↵d := 2;↵while d * d <= a[0] do begin↵  if a[0] mod d = 0 then Exit(0);↵  Inc(d)↵end;↵Result := 1
i, lowVal, highVal|lowVal := a[0]; highVal := a[0];↵for i := 1 to High(a) do begin↵  lowVal := Min(lowVal, a[i]); highVal := Max(highVal, a[i])↵end;↵Result := highVal - lowVal
i|Result := 0;↵for i := 1 to High(a) do if a[i] > a[Result] then Result := i
i|Result := 0;↵for i := 1 to High(a) do if a[i] > a[i - 1] then Inc(Result)
i|for i := High(a) downto 0 do if a[i] <> 0 then Exit(i);↵Result := -1
i|Result := 0;↵for i := 0 to High(a) do if a[i] < 0 then Inc(Result)
i|Result := 0;↵for i := 0 to High(a) do↵  if Odd(i) then Dec(Result, a[i]) else Inc(Result, a[i])
i, total|Result := 0; total := 0;↵for i := 0 to High(a) do begin↵  Inc(total, a[i]); Result := Max(Result, -total)↵end
i, run|Result := 1; run := 1;↵for i := 1 to High(a) do begin↵  if a[i] > a[i - 1] then Inc(run) else run := 1;↵  Result := Max(Result, run)↵end
i|Result := 0;↵for i := 1 to High(a) do if a[i] = a[i - 1] then Inc(Result)
i, j|Result := 0;↵for i := 0 to High(a) do begin↵  j := 0; while a[i] <> a[j] do Inc(j);↵  if i = j then Inc(Result)↵end
i, j, cnt|Result := 0;↵for i := 0 to High(a) do begin↵  cnt := 0;↵  for j := 0 to High(a) do if a[i] = a[j] then Inc(cnt);↵  Result := Max(Result, cnt)↵end
i, j, cnt|for i := 0 to High(a) do begin↵  cnt := 0;↵  for j := 0 to High(a) do if a[i] = a[j] then Inc(cnt);↵  if cnt = 1 then Exit(a[i])↵end;↵Result := -1
i, j, x|for i := 1 to High(a) do begin↵  x := a[i]; j := i;↵  while (j > 0) and (a[j-1] > x) do begin a[j] := a[j-1]; Dec(j) end;↵  a[j] := x↵end;↵Result := a[High(a) div 2]
i, j|Result := Abs(a[1] - a[0]);↵for i := 1 to High(a) do↵  for j := 0 to i - 1 do Result := Min(Result, Abs(a[i] - a[j]))
i, j, k, x|Result := 0;↵for i := 0 to 2 do begin↵  k := i;↵  for j := i + 1 to High(a) do if a[j] > a[k] then k := j;↵  x := a[i]; a[i] := a[k]; a[k] := x;↵  Inc(Result, a[i])↵end
i, price|price := a[0]; Result := 0;↵for i := 1 to High(a) do begin↵  Result := Max(Result, a[i] - price); price := Min(price, a[i])↵end
i|Result := a[0];↵for i := 1 to High(a) do↵  if (Abs(a[i]) < Abs(Result)) or ((Abs(a[i]) = Abs(Result)) and (a[i] < Result)) then Result := a[i]
i, j|Result := 0;↵for i := 1 to High(a) do↵  for j := 0 to i - 1 do if a[i] + a[j] = 0 then Inc(Result)
i, tail|tail := a[0]; Result := tail;↵for i := 1 to High(a) do begin↵  tail := Max(a[i], tail + a[i]); Result := Max(Result, tail)↵end
l, r|l := 0; r := High(a); Result := 0;↵while l < r do begin↵  Result := Max(Result, (r - l) * Min(a[l], a[r]));↵  if a[l] < a[r] then Inc(l) else Dec(r)↵end
i, prev, best|prev := 0; best := 0;↵for i := 0 to High(a) do begin↵  Result := Max(best, prev + a[i]); prev := best; best := Result↵end
`,
})
