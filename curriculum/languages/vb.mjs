import { language } from '../language.mjs'

export default language({
  id: 'vb',
  name: 'Visual Basic .NET',
  ext: 'vb',
  group: 'systems',
  summary: [
    '从整除和数组边界到引用参数与集合。',
    'Explore integer math, array bounds, ByRef parameters and collections.',
  ],
  stub: String.raw`Return 0`,
  template: String.raw`Imports System
Imports System.Collections.Generic

Module MainModule
    Function Solve(ByVal a As Integer()) As Integer
        §
    End Function

    Sub Main()
        Dim line As String = Console.ReadLine()
        While line IsNot Nothing
            Dim words As String() = line.Split(New Char() {" "c, ChrW(9)}, StringSplitOptions.RemoveEmptyEntries)
            If words.Length > 0 Then
                Dim nums(words.Length - 1) As Integer
                For i As Integer = 0 To words.Length - 1
                    nums(i) = Integer.Parse(words(i))
                Next
                Console.WriteLine(Solve(nums))
            End If
            line = Console.ReadLine()
        End While
    End Sub
End Module`,
  demo: String.raw`Imports System
Imports System.Collections.Generic

Module MainModule
    Sub Main()
        §
    End Sub
End Module`,
  lessons: String.raw`
把编号接在一起¦Join two labels¦Dim label As String = "A"↵Console.WriteLine(label «&» 7)¦A7¦=¦-¦把字母和数字拼成一段文本，保留原来的顺序。¦Append a number to a letter to make a single label.¦& 明确表示拼接。需要数值加法时，先用 Integer.Parse 把文本转换为整数，让运算意图清楚。¦The ampersand concatenates text. When you want arithmetic instead, parse the text with Integer.Parse before adding.
一共多少整组¦Count complete groups¦Console.WriteLine(19 «\» 4)¦4¦/¦Mod¦19 名同学分组，每组四人，忽略未成组的同学。¦Make teams of four from nineteen students. Count complete teams only.¦反斜杠执行整除，19 除以 4 得到 4 组。用 Mod 可以另算还剩的 3 人，普通斜杠会得到 4.75。¦The backslash performs integer division. It gives four groups. Mod gives the three students left over, while a forward slash yields 4.75.
并且要短路¦Stop on a failed condition¦Dim d As Integer = 0↵Console.WriteLine(d <> 0 «AndAlso» 8 \ d > 1)¦False¦And¦OrElse¦当分母为零时，不能计算右侧的除法。¦Skip the division when the divisor is zero.¦AndAlso 在左边为 False 时直接结束。换成 And 会执行两边，零除数会触发异常。¦AndAlso stops at a false left operand. And evaluates both sides, which here would raise a divide-by-zero exception.
倒着数¦Count down¦Dim s As Integer = 0↵For i As Integer = 5 To 1 Step «-2»↵    s += i↵Next↵Console.WriteLine(s)¦9¦2¦-1¦把 5、3、1 相加，每次变量向小的方向走两格。¦Add five, three and one by moving two steps down each time.¦To 包含可以到达的终点。若步长为正，起点已大于终点，循环体一次也不会执行。¦To includes a reachable endpoint. With a positive step, the start already exceeds the end and the body never runs.
转换到最近整数¦Round to the nearest integer¦Dim x As Double = 3.7↵Console.WriteLine(«CInt(x)»)¦4¦Fix(x)¦Int(x)¦把 3.7 转成最接近的整数，比较舍入和截断。¦Convert 3.7 to its nearest integer. Compare rounding with truncation.¦CInt 对恰好一半的数取最近的偶数。试试 2.5 和 3.5，再比较 Fix 对负小数的处理。¦At an exact midpoint, CInt chooses the nearest even integer. Try 2.5 and 3.5, then compare Fix on negative fractions.
数组的上界¦Upper bound or length?¦Dim scores(«3») As Integer↵Console.WriteLine(scores.Length)¦4¦4¦2¦需要四个位置，下标从零开始。¦Allocate four slots with indices starting at zero.¦声明括号里写的是最大下标。scores 的有效下标为 0 至 3，GetUpperBound(0) 返回 3。¦The declaration gives the highest index. Valid indices run from zero through three. GetUpperBound(0) returns three.
两个下标体系¦Two indexing conventions¦Dim s As String = "TRAIL"↵Console.WriteLine(s.Substring(«1», 3))¦RAI¦0¦2¦取中间三个字母，用的是 String 的成员方法。¦Extract the middle three letters with a String method.¦Substring 从零计数，第二个参数是长度。VB 的 Mid 函数从一计数，同一段要写 Mid(s, 2, 3)。¦Substring counts from zero and takes a length. The VB function Mid counts from one, so Mid(s, 2, 3) selects the same letters.
扩容时保留数据¦Keep data when resizing¦Dim a() As Integer = {7, 8}↵ReDim «Preserve» a(3)↵Console.WriteLine(a(0))¦7¦Shared¦Static¦需要增加容量，同时保留旧数组中已有的两项。¦Grow an array without losing the original two entries.¦ReDim Preserve 会将旧元素复制到新的数组中。去掉 Preserve 后，所有整数元素都会重新初始化成零。¦ReDim Preserve copies existing values into the new array. Without Preserve the integer elements start at zero again.
按键读取库存¦Look up stock by key¦Dim stock As New Dictionary(Of String, Integer)↵stock("ink") = 5↵Dim value As Integer = 0↵stock.TryGetValue(«"ink"», value)↵Console.WriteLine(value)¦5¦"Ink"¦"paper"¦读取已登记的键，默认字符串比较区分大小写。¦Find a registered key. The default string comparison is case-sensitive.¦TryGetValue 通过引用参数交出值，还返回一个布尔值表示是否找到。库存恰好为零时，布尔值仍能告诉你键是否存在。¦TryGetValue writes the value through a reference parameter and returns a Boolean indicating success. This distinguishes a zero quantity from a missing entry.
就地排序¦Sort in place¦Dim x() As Integer = {8, 2, 5}↵Array.«Sort»(x)↵Console.WriteLine(x(0))¦2¦Reverse¦Clear¦要让最小数排在最前面，随后仍从原数组读值。¦Put the smallest number first, then read from the original array.¦Array.Sort 重新排列原数组。如果还要用原顺序，先通过 Clone 复制数组，再对副本排序。¦Array.Sort rearranges the original array. To keep the initial order, clone the array first and sort the copy.
队头和栈顶¦Front of a queue¦Dim q As New Queue(Of Integer)↵q.Enqueue(4)↵q.Enqueue(7)↵q.«Dequeue»()↵Console.WriteLine(q.Peek())¦7¦Peek¦Clear¦取走第一批到达的数据，再查看当前队头。¦Remove the first arrival, then inspect the new front.¦Dequeue 取出并删除队头。Peek 只查看，重复调用不会前进。在空队列上使用二者前应先检查 Count。¦Dequeue returns and removes the front item. Peek only inspects it. Check Count before calling either operation on a possibly empty queue.
处理可空值¦Work with missing values¦Dim n As Nullable(Of Integer) = Nothing↵Console.WriteLine(n.«GetValueOrDefault(6)»)¦6¦GetValueOrDefault()¦HasValue¦没有记录时返回指定的默认值 6，存在记录时保留原数。¦Return six when a reading is absent and keep the original value when present.¦无参数的 GetValueOrDefault 会返回 Integer 的默认值 0。提供参数只改变缺失时的替代值，试把 n 初始化为 0。¦The parameterless overload uses zero for an Integer. An explicit fallback changes only the missing case. Initialize n to zero and try again.
`,
  answers: String.raw`
Return a(0) + a(1)
Return a(0) * a(1) - a(2)
Return a(0) * 60 + a(1)
Return (a(0) + a(1) - 1) \ a(1)
Return (a(0) \ 10) Mod 10
Return (a(0) + a(1)) Mod 24
Array.Sort(a)↵Return a(1)
If a(0) = 0 Then Return 0↵Return 8 + 3 * (a(0) - 1)
Return Math.Sign(a(0) - a(1))
Return a(0) * (a(0) + 1) \ 2
Return a(1) \ a(2) - (a(0) - 1) \ a(2)
Dim n As Integer = a(0), total As Integer = 0↵While n > 0↵    total += n Mod 10↵    n = n \ 10↵End While↵Return total
Dim x As Integer = a(0), y As Integer = a(1)↵While y <> 0↵    Dim r As Integer = x Mod y↵    x = y↵    y = r↵End While↵Return x
Dim y As Integer = a(0)↵If y Mod 400 = 0 OrElse (y Mod 4 = 0 AndAlso y Mod 100 <> 0) Then Return 29↵Return 28
If a(0) < 2 Then Return 0↵Dim d As Integer = 2↵While d * d <= a(0)↵    If a(0) Mod d = 0 Then Return 0↵    d += 1↵End While↵Return 1
Dim low As Integer = a(0), high As Integer = a(0)↵For Each x As Integer In a↵    low = Math.Min(x, low)↵    high = Math.Max(high, x)↵Next↵Return high - low
Dim best As Integer = 0↵For i As Integer = 1 To a.Length - 1↵    If a(i) > a(best) Then best = i↵Next↵Return best
Dim count As Integer = 0↵For i As Integer = 1 To a.Length - 1↵    If a(i) > a(i - 1) Then count += 1↵Next↵Return count
For i As Integer = a.Length - 1 To 0 Step -1↵    If a(i) <> 0 Then Return i↵Next↵Return -1
Dim count As Integer = 0↵For Each x As Integer In a↵    If x < 0 Then count += 1↵Next↵Return count
Dim total As Integer = 0, direction As Integer = 1↵For Each x As Integer In a↵    total += direction * x↵    direction = -direction↵Next↵Return total
Dim total As Integer = 0, need As Integer = 0↵For Each x As Integer In a↵    total += x↵    need = Math.Max(need, -total)↵Next↵Return need
Dim run As Integer = 1, best As Integer = 1↵For i As Integer = 1 To a.Length - 1↵    If a(i) > a(i - 1) Then↵        run += 1↵    Else↵        run = 1↵    End If↵    best = Math.Max(best, run)↵Next↵Return best
Dim count As Integer = 0↵For i As Integer = 1 To a.Length - 1↵    If a(i) = a(i - 1) Then count += 1↵Next↵Return count
Dim seen As New Dictionary(Of Integer, Boolean)↵For Each x As Integer In a↵    seen(x) = True↵Next↵Return seen.Count
Dim freq As New Dictionary(Of Integer, Integer)↵Dim best As Integer = 0↵For Each x As Integer In a↵    If Not freq.ContainsKey(x) Then freq(x) = 0↵    freq(x) += 1↵    best = Math.Max(best, freq(x))↵Next↵Return best
Dim freq As New Dictionary(Of Integer, Integer)↵For Each x As Integer In a↵    If Not freq.ContainsKey(x) Then freq(x) = 0↵    freq(x) += 1↵Next↵For Each v As Integer In a↵    If freq(v) = 1 Then Return v↵Next↵Return -1
Array.Sort(a)↵Return a((a.Length - 1) \ 2)
Array.Sort(a)↵Dim gap As Integer = a(1) - a(0)↵For i As Integer = 2 To a.Length - 1↵    gap = Math.Min(gap, a(i) - a(i - 1))↵Next↵Return gap
Array.Sort(a)↵Return a(a.Length - 1) + a(a.Length - 2) + a(a.Length - 3)
Dim low As Integer = a(0), gain As Integer = 0↵For Each x As Integer In a↵    gain = Math.Max(gain, x - low)↵    low = Math.Min(low, x)↵Next↵Return gain
Dim best As Integer = a(0)↵For Each x As Integer In a↵    If Math.Abs(x) < Math.Abs(best) OrElse (Math.Abs(x) = Math.Abs(best) AndAlso x < best) Then best = x↵Next↵Return best
Dim total As Integer = 0↵For i As Integer = 0 To a.Length - 1↵    For j As Integer = 0 To i - 1↵        If a(i) + a(j) = 0 Then total += 1↵    Next↵Next↵Return total
Dim last As Integer = a(0), best As Integer = a(0)↵For i As Integer = 1 To a.Length - 1↵    last = Math.Max(a(i), a(i) + last)↵    best = Math.Max(best, last)↵Next↵Return best
Dim lo As Integer = 0, hi As Integer = a.Length - 1, best As Integer = 0↵While lo < hi↵    best = Math.Max(best, (hi - lo) * Math.Min(a(lo), a(hi)))↵    If a(lo) < a(hi) Then↵        lo += 1↵    Else↵        hi -= 1↵    End If↵End While↵Return best
Dim prev As Integer = 0, best As Integer = 0↵For Each x As Integer In a↵    Dim candidate As Integer = Math.Max(best, prev + x)↵    prev = best↵    best = candidate↵Next↵Return best
`,
})
