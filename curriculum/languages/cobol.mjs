import { language } from '../language.mjs'

export default language({
  id: 'cobol',
  name: 'COBOL',
  ext: 'cob',
  group: 'systems',
  summary: [
    '从字段格式、十进制金额到表格与批量结算。',
    'Work with fixed-width fields, exact decimal amounts and batch totals.',
  ],
  template: String.raw`       >>source format free
identification division.
program-id. trail-runner.
data division.
working-storage section.
01 raw-line pic x(16384).
01 field-text pic x(16).
01 cursor-pos binary-long.
01 n binary-long.
01 items.
   02 a usage binary-long occurs 1000 times.
01 scratch.
   02 ans binary-long.
   02 i binary-long.
   02 j binary-long.
   02 k binary-long.
   02 x binary-long.
   02 y binary-long.
   02 tmp binary-long.
01 serial-no pic 9(4).
01 printable pic -(10)9.
procedure division.
    perform forever
        move spaces to raw-line
        accept raw-line
        if raw-line = spaces stop run end-if
        inspect raw-line replacing all x"09" by space
        move function trim(raw-line) to raw-line
        move 1 to cursor-pos
        move 0 to n
        perform until cursor-pos > function length(function trim(raw-line))
            if n >= 1000 stop run end-if
            add 1 to n
            unstring raw-line delimited by all space
                into field-text with pointer cursor-pos
            end-unstring
            compute a(n) = function numval(field-text)
        end-perform
        initialize scratch
        perform solve
        move ans to printable
        display function trim(printable)
    end-perform.
solve.
    §.`,
  demo: String.raw`       >>source format free
identification division.
program-id. lesson.
data division.
working-storage section.
01 count-value pic 9(4).
01 amount pic 9(4)v99.
01 label-text pic x(12).
01 row-data.
   02 item-value pic 99 occurs 4 times.
procedure division.
    §
    stop run.`,
  stub: String.raw`move 0 to ans`,
  lessons: String.raw`
固定宽度的编号¦A fixed-width identifier¦move «27» to count-value↵display count-value¦0027¦270¦2¦字段声明为四位数字，希望写出保留前导零的编号 0027。¦A four-digit field must print the identifier 0027, including its leading zeros.¦PIC 9(4) 规定四位十进制数字。把整数 27 移到该字段时，数值右对齐，左边补零。¦PIC 9(4) reserves four decimal digits. Moving 27 to the field aligns the number to the right and fills leading positions with zeros.
小数点不占位置¦An implied decimal point¦move 12.35 to amount↵compute count-value = amount * «100»↵display count-value¦1235¦10¦1¦金额字段有两位小数，把元精确换成分。¦The amount field has two decimal places. Convert the amount to cents.¦声明中的 V 标出隐含小数点的位置。12.35 乘以 100 后是整数 1235，能完整存入四位数字字段。¦The V marks an implied decimal point. Multiplying 12.35 by one hundred gives 1235, which fits exactly in the four-digit field.
边界也要达标¦Include the threshold¦move 60 to count-value↵if count-value «>=» 60↵    display "pass"↵else↵    display "retry"↵end-if¦pass¦>¦<¦达到 60 即合格。判断恰好落在分界线上的记录。¦A score of sixty qualifies. Test the boundary itself.¦使用大于等于才能覆盖最低合格分。end-if 标出条件作用的结束位置，不需要提前给每一条语句加句点。¦The inclusive comparison accepts the lowest passing score. The explicit end-if closes the condition without ending the whole sentence early.
重复固定次数¦Repeat a fixed number of times¦move 0 to count-value↵perform «4» times↵    add 3 to count-value↵end-perform↵display count-value¦0012¦3¦5¦每批加入三件货，累计十二件。¦Add three units per delivery until the total reaches twelve.¦perform times 按次数进入循环体。把累计值清零放在循环之前，否则每次迭代都会抹掉之前的货物。¦The loop runs the specified number of times. Initialize the total before entering it. Resetting inside the loop would erase earlier deliveries.
如实保留舍入结果¦Request decimal rounding¦move 12.75 to amount↵compute count-value «rounded» = amount↵display count-value¦0013¦giving¦remainder¦把含小数的金额舍入到最接近的整数，结果要等于 13。¦Round a fractional amount to the nearest whole unit. The result here should be thirteen.¦接收字段没有小数位。显式写 rounded 请求舍入，直接截断会把 12.75 变成 12。试着用 12.25 比较。¦The destination has no fractional digits. The rounded modifier requests rounding. Truncation alone would give twelve. Try 12.25 too.
表格下标从一开始¦Table subscripts start at one¦move 12 to item-value(1)↵move 27 to item-value(2)↵move 36 to item-value(3)↵display item-value(«2»)¦27¦1¦3¦读取 OCCURS 表中第二笔数量。¦Read the second quantity from an OCCURS table.¦OCCURS 4 TIMES 创建四个元素，合法下标是 1 到 4。访问表时先确定实际使用的记录数。¦OCCURS 4 TIMES creates four items with subscripts from one to four. Keep track of how many entries actually hold data.
按位置截取字段¦Extract a fixed field¦move "A2027-E" to label-text↵display label-text(«2»:4)¦2027¦1¦3¦跳过最前面的类型标记，读取四位年度。¦Skip the one-character type marker and read a four-digit year.¦引用修改语法以起始位置和长度描述子串。左端从 1 算起，第二个数是 4，表示读取四个字符。¦Reference modification takes a one-based start and a length. The second number requests four characters, regardless of the starting position.
去掉填充空格¦Remove padding¦move "TEA" to label-text↵display "[" function «trim»(label-text) "]"¦[TEA]¦lower-case¦reverse¦让括号紧贴实际内容，去掉定长字段多余的空格。¦Place brackets right next to the stored word by removing field padding.¦PIC X(12) 会用尾随空格补足长度。trim 在输出时产生去空白的文本，原来的定长字段仍是十二位。¦The alphanumeric field pads TEA to twelve positions with spaces. trim produces an unpadded value for display while leaving the field width unchanged.
盘点字符次数¦Count matching characters¦move "BANANA" to label-text↵move 0 to count-value↵inspect label-text tallying count-value for all «"A"»↵display count-value¦0003¦"B"¦"N"¦统计 BANANA 中出现三次的字母。¦Choose the letter occurring three times in BANANA.¦tallying 把匹配数加到已有的计数器上。独立计算一笔记录前要把计数器清零。¦The tally adds matches to the existing counter. Clear it first when counting a record independently.
按优先顺序分级¦Classify in priority order¦move 85 to count-value↵evaluate true↵    when count-value >= 90 display "A"↵    when count-value >= «80» display "B"↵    when other display "C"↵end-evaluate¦B¦86¦90¦分数在 80 到 89 之间应进入第二档。¦Scores from eighty through eighty-nine belong in the second band.¦evaluate true 选取第一个满足条件的 when，较高门槛要在前面。若把条件交换，九十分也可能先落入 B 档。¦The first matching when wins. Test the higher cutoff first. Reversing the checks could send a score of ninety to band B.
拆出第二个字段¦Split a delimited record¦move "12,31" to label-text(1:5)↵unstring label-text(1:5) delimited by «","»↵    into item-value(1) item-value(2)↵end-unstring↵display item-value(2)¦31¦";"¦":"¦从两个字段的一行数据里取出第二个两位编号。¦Read the second two-digit code from a record with two fields.¦unstring 按分隔符顺次写入接收字段。这里两个段都恰好有两位，换成更短的接收字段会丢失字符。¦unstring writes fields in order at each delimiter. Here both fields contain two digits. A narrower destination would lose information.
金额溢出时的处理¦Handle a total that will not fit¦move 9999 to count-value↵add «1» to count-value↵    on size error display "limit"↵    not on size error display "ok"↵end-add¦limit¦0¦-1¦触发四位计数器的上界，进入容量不足的分支。¦Cross the upper limit of the four-digit counter and take the overflow branch.¦四位数字最多表示 9999。加一后接收字段放不下结果，on size error 允许程序单独处理，避免把截短的编号当成有效数据。¦A four-digit field holds at most 9999. Adding one exceeds its capacity. The size-error branch lets the program handle the failed operation explicitly.
`,
  answers: String.raw`
compute ans = a(1) + a(2)
compute ans = a(1) * a(2) - a(3)
compute ans = a(1) * 60 + a(2)
compute ans = (a(1) + a(2) - 1) / a(2)
compute ans = function mod(function integer(a(1) / 10), 10)
compute ans = function mod(a(1) + a(2), 24)
compute ans = a(1) + a(2) + a(3)↵    - function min(a(1), a(2), a(3))↵    - function max(a(1), a(2), a(3))
if a(1) > 0 compute ans = 8 + 3 * (a(1) - 1) end-if
evaluate true↵  when a(1) > a(2) move 1 to ans↵  when a(1) < a(2) move -1 to ans↵end-evaluate
compute ans = a(1) * (a(1) + 1) / 2
compute ans = function integer(a(2) / a(3))↵    - function integer((a(1) - 1) / a(3))
move a(1) to x↵perform until x = 0↵    compute ans = ans + function mod(x, 10)↵    divide 10 into x↵end-perform
move a(1) to x↵move a(2) to y↵perform until y = 0↵    compute tmp = function mod(x, y)↵    move y to x↵    move tmp to y↵end-perform↵move x to ans
move a(1) to x↵evaluate true↵  when function mod(x, 400) = 0 move 29 to ans↵  when function mod(x, 100) = 0 move 28 to ans↵  when function mod(x, 4) = 0 move 29 to ans↵  when other move 28 to ans↵end-evaluate
if a(1) < 2 exit paragraph end-if↵move 1 to ans↵perform varying i from 2 by 1 until i * i > a(1)↵    if function mod(a(1), i) = 0 move 0 to ans exit perform end-if↵end-perform
move a(1) to x y↵perform varying i from 2 by 1 until i > n↵    compute x = function min(x, a(i))↵    compute y = function max(y, a(i))↵end-perform↵compute ans = y - x
move 1 to k↵perform varying i from 2 by 1 until i > n↵    if a(i) > a(k) move i to k end-if↵end-perform↵compute ans = k - 1
perform varying i from 2 by 1 until i > n↵    if a(i) > a(i - 1) add 1 to ans end-if↵end-perform
move -1 to ans↵perform varying i from 1 by 1 until i > n↵    if a(i) not = 0 compute ans = i - 1 end-if↵end-perform
perform varying i from 1 by 1 until i > n↵    if a(i) < 0 add 1 to ans end-if↵end-perform
perform varying i from 1 by 1 until i > n↵    if function mod(i, 2) = 1 add a(i) to ans↵    else subtract a(i) from ans end-if↵end-perform
perform varying i from 1 by 1 until i > n↵    add a(i) to x↵    compute ans = function max(ans, 0 - x)↵end-perform
move 1 to x ans↵perform varying i from 2 by 1 until i > n↵    if a(i) > a(i - 1) add 1 to x else move 1 to x end-if↵    compute ans = function max(ans, x)↵end-perform
perform varying i from 2 by 1 until i > n↵    if a(i) = a(i - 1) add 1 to ans end-if↵end-perform
perform varying i from 1 by 1 until i > n↵    perform varying j from 1 by 1 until j >= i↵        if a(i) = a(j) exit perform end-if↵    end-perform↵    if i = j add 1 to ans end-if↵end-perform
perform varying i from 1 by 1 until i > n↵    move 0 to x↵    perform varying j from 1 by 1 until j > n↵        if a(i) = a(j) add 1 to x end-if↵    end-perform↵    compute ans = function max(ans, x)↵end-perform
move -1 to ans↵perform varying i from 1 by 1 until i > n↵    move 0 to x↵    perform varying j from 1 by 1 until j > n↵        if a(i) = a(j) add 1 to x end-if↵    end-perform↵    if x = 1 move a(i) to ans exit perform end-if↵end-perform
perform varying i from 1 by 1 until i > n↵    perform varying j from 1 by 1 until j >= i↵        if a(j) > a(i)↵            move a(j) to tmp move a(i) to a(j) move tmp to a(i)↵        end-if↵    end-perform↵end-perform↵compute k = (n + 1) / 2↵move a(k) to ans
compute ans = function abs(a(1) - a(2))↵perform varying i from 2 by 1 until i > n↵    perform varying j from 1 by 1 until j >= i↵        compute ans = function min(ans, function abs(a(i) - a(j)))↵    end-perform↵end-perform
perform varying i from 1 by 1 until i > 3↵    move i to k↵    compute j = i + 1↵    perform until j > n↵        if a(j) > a(k) move j to k end-if↵        add 1 to j↵    end-perform↵    add a(k) to ans↵    move a(i) to a(k)↵end-perform
move a(1) to x↵perform varying i from 2 by 1 until i > n↵    compute ans = function max(ans, a(i) - x)↵    compute x = function min(x, a(i))↵end-perform
move a(1) to ans↵perform varying i from 2 by 1 until i > n↵    compute x = function abs(a(i))↵    compute y = function abs(ans)↵    if x < y or (x = y and a(i) < ans) move a(i) to ans end-if↵end-perform
perform varying i from 2 by 1 until i > n↵    perform varying j from 1 by 1 until j >= i↵        if a(i) + a(j) = 0 add 1 to ans end-if↵    end-perform↵end-perform
move a(1) to x ans↵perform varying i from 2 by 1 until i > n↵    compute x = function max(a(i), x + a(i))↵    compute ans = function max(ans, x)↵end-perform
move 1 to i↵move n to j↵perform until i >= j↵    compute x = (j - i) * function min(a(i), a(j))↵    compute ans = function max(ans, x)↵    if a(i) < a(j) add 1 to i else subtract 1 from j end-if↵end-perform
perform varying i from 1 by 1 until i > n↵    compute tmp = function max(ans, x + a(i))↵    move ans to x move tmp to ans↵end-perform
`,
})
