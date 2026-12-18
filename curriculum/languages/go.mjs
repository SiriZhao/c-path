import { language } from '../language.mjs'
export default language({
  id: 'go',
  name: 'Go',
  ext: 'go',
  group: 'systems',
  summary: ['从短变量声明到切片、接口和通道。', 'Learn short declarations, slices, interfaces and channels.'],
  stub: 'return 0',
  template:
    'package main\n\nimport (\n    "bufio"\n    "fmt"\n    "os"\n    "strconv"\n    "strings"\n)\n\nfunc solve(a []int) int {\n    §\n}\n\nfunc main() {\n    scanner := bufio.NewScanner(os.Stdin)\n    for scanner.Scan() {\n        var a []int\n        for _, word := range strings.Fields(scanner.Text()) {\n            x, err := strconv.Atoi(word)\n            if err != nil { return }\n            a = append(a, x)\n        }\n        if len(a) > 0 { fmt.Println(solve(a)) }\n    }\n}',
  demo: 'package main\n\nimport "fmt"\n\nfunc main() {\n    §\n}',
  finalize: (source) => (source.includes('sort.Ints') ? source.replace('"os"', '"os"\n    "sort"') : source),
  lessons: String.raw`
短声明与零值¦Short declarations and zero values¦var base int↵step «:=» 7↵fmt.Println(base + step)¦7¦=¦+=¦声明一个新的步长，用它更新从零起步的读数。¦Introduce a step size and add it to a counter starting at zero.¦没有显式初值的 int 从 0 开始。函数体内的短声明会推断类型，同一作用域中左侧至少要有一个新变量。¦An uninitialized int starts at zero. A short declaration infers the type inside a function and needs at least one new variable in the current scope.
整除和取余¦Quotient and remainder¦minutes := 135↵fmt.Println(minutes / 60, minutes «%» 60)¦2 15¦/¦-¦把总分钟数拆成整小时和剩余分钟。¦Split elapsed minutes into whole hours and leftover minutes.¦两个 int 相除会截向零。把 minutes 换成 59，观察小时部分何时第一次变成 1。¦Dividing two ints truncates toward zero. Start at 59 and watch where the hour count first reaches one.
条件中的短声明¦An initializer in an if¦if gap := 3 - 5; gap «<» 0 {↵    fmt.Println(-gap)↵} else {↵    fmt.Println(gap)↵}¦2¦>¦==¦只在判断和分支内使用的差值，可以放进 if 的初始化语句。¦Keep a temporary difference inside the conditional that needs it.¦gap 的作用域也包括 else。离开整个条件语句后这个名字就不可用了。试着把两个操作数调换。¦The scope of gap covers both branches and ends with the entire if statement. Try reversing the operands.
遍历下标与值¦Indices and values in range¦total := 0↵for i, v := range []int{4, 7, 1} {↵    total += «v»↵    _ = i↵}↵fmt.Println(total)¦12¦i¦i + v¦对切片中的读数求和，别把位置也算进去。¦Add the readings in a slice without counting their positions.¦range 的第一个结果是从 0 开始的下标。用下划线替换声明处的 i 就可以删去循环内的占位赋值。¦The first range result is the zero-based index. Replace i with a blank identifier in the loop header to remove the placeholder assignment.
同时返回两个值¦Multiple results¦split := func(n int) (int, int) {↵    return n / 10, n % 10↵}↵tens, units := split(47)↵fmt.Println(«units, tens»)¦7 4¦tens, units¦units + tens¦函数一次返回十位和个位，调用方想把个位放在前面输出。¦Return tens and units together, then print the units first.¦多返回值按位置绑定。只需要个位时可以写 _, units := split(47)。同样的约定常用于接收结果和错误。¦Multiple results bind by position. Use _, units := split(47) if you only need the units. The same pattern often carries a value and an error.
切片的共享存储¦Shared slice storage¦a := []int{2, 5, 8}↵b := a[«1»:3]↵b[0] = 9↵fmt.Println(a)¦[2 9 8]¦0¦2¦只取后两项作为新视图，修改视图里的第一项。¦Take a view of the last two elements and edit its first item.¦切片只描述底层数组的一段。这里 b[0] 和 a[1] 指向同一格。想独立修改，可以用 append([]int(nil), b...) 复制。¦A slice describes part of an underlying array. Here b[0] aliases a[1]. To edit a copy, use append([]int(nil), b...).
容量与追加¦Capacity and append¦a := []int{1, 2, 3}↵b := a[:2:«2»]↵b = append(b, 8)↵fmt.Println(a[2], b[2])¦3 8¦3¦1¦让新切片长度和容量都为 2，再向它追加元素。¦Give the new slice length and capacity two before appending.¦三下标切片的最后一项限制容量。没有可用余量时 append 会分配新存储。若改成 3，追加会覆盖原数组的末项。¦The third index caps the slice. With no room left, append allocates new storage. Change the limit to three and the append overwrites the original last element.
映射的存在性¦Map membership¦scores := map[string]int{"A": 0}↵v, ok := scores[«"A"»]↵fmt.Println(v, ok)¦0 true¦"B"¦""¦把真实的零分与尚未录入区分开。¦Distinguish a real score of zero from a missing score.¦键缺失时读取 map 也会得到值类型的零值。第二个布尔结果专门表示键是否存在。¦A missing key also yields the value type’s zero value. The second boolean tells you whether the entry exists.
结构体指针¦Pointers to structs¦type Box struct{ Count int }↵b := Box{3}↵add := func(p *Box) { p.Count++ }↵add(«&b»)↵fmt.Println(b.Count)¦4¦b¦*b¦函数需要修改调用方的计数，参数是指向结构体的指针。¦The helper needs to change the caller’s count. Its parameter points to a struct.¦&b 取地址。访问指针所指结构体的字段时 Go 会自动解引用。传结构体值会复制字段。¦&b takes the address. Go automatically dereferences a struct pointer for field access. Passing a struct value instead copies its fields.
接口中的具体值¦Type assertions¦var item any = 42↵v, ok := item.(«int»)↵fmt.Println(v, ok)¦42 true¦string¦float64¦从接口值里取出原来的整数，同时得到匹配是否成功的标记。¦Recover the original integer from an interface and report whether its type matches.¦类型断言检查动态类型，不做数值转换。双返回值形式在类型不符时给出零值和 false。¦An assertion checks the dynamic type without converting the value. The two-result form returns a zero value and false on mismatch.
闭包的独立状态¦State inside closures¦counter := func() func() int {↵    n := 0↵    return func() int { n++; return n }↵}↵a, b := counter(), counter()↵fmt.Println(a(), a(), «b()»)¦1 2 1¦a()¦0¦创建两个计数器。前两个读数来自第一个，最后一个读数应从头开始。¦Make two counters. The first two readings come from one counter. The last reading should start over.¦每次调用工厂都会创建新的 n。同一闭包多次调用共享那一次创建的变量。把 b 改成 a 的副本看看区别。¦Each factory call creates a fresh n. Repeated calls to one closure share that variable. Try assigning b directly from a.
通道与关闭¦Closing a channel¦ch := make(chan int, 2)↵ch <- 2↵ch <- 5↵«close(ch)»↵sum := 0↵for x := range ch { sum += x }↵fmt.Println(sum)¦7¦<-ch¦ch <- 3¦生产者已发送两条数据。让接收端在读完缓存后自然结束。¦Two messages are buffered. Let the receiver stop naturally once it has drained them.¦关闭通道后仍可接收缓存中的值。range 在通道关闭且缓冲区为空时退出。实际并发中应由知道发送已结束的一方关闭。¦Closing a channel leaves buffered values available. range ends once the closed channel is empty. The side that knows all sends are complete should close it.`,
  answers: String.raw`
return a[0] + a[1]
return a[0] * a[1] - a[2]
return a[0] * 60 + a[1]
return (a[0] + a[1] - 1) / a[1]
return a[0] / 10 % 10
return (a[0] + a[1]) % 24
sort.Ints(a)↵return a[1]
if a[0] == 0 { return 0 }↵return 8 + (a[0]-1)*3
if a[0] < a[1] { return -1 }↵if a[0] > a[1] { return 1 }↵return 0
return a[0]*(a[0]+1)/2
return a[1]/a[2] - (a[0]-1)/a[2]
s := 0↵for x := a[0]; x > 0; x /= 10 { s += x%10 }↵return s
x, y := a[0], a[1]↵for y != 0 { x, y = y, x%y }↵return x
y := a[0]↵if y%400 == 0 || (y%4 == 0 && y%100 != 0) { return 29 }↵return 28
n := a[0]↵if n < 2 { return 0 }↵for d := 2; d*d <= n; d++ {↵    if n%d == 0 { return 0 }↵}↵return 1
lo, hi := a[0], a[0]↵for _, x := range a { lo = min(lo, x); hi = max(hi, x) }↵return hi - lo
best := 0↵for i, x := range a { if x > a[best] { best = i } }↵return best
count := 0↵for i := 1; i < len(a); i++ { if a[i] > a[i-1] { count++ } }↵return count
for i := len(a)-1; i >= 0; i-- { if a[i] != 0 { return i } }↵return -1
count := 0↵for _, x := range a { if x < 0 { count++ } }↵return count
s, sign := 0, 1↵for _, x := range a { s += x*sign; sign = -sign }↵return s
s, need := 0, 0↵for _, x := range a { s += x; need = max(need, -s) }↵return need
run, best := 1, 1↵for i := 1; i < len(a); i++ {↵    if a[i] > a[i-1] { run++ } else { run = 1 }↵    best = max(best, run)↵}↵return best
count := 0↵for i := 1; i < len(a); i++ { if a[i] == a[i-1] { count++ } }↵return count
seen := make(map[int]bool)↵for _, x := range a { seen[x] = true }↵return len(seen)
f := make(map[int]int)↵best := 0↵for _, x := range a { f[x]++; best = max(best, f[x]) }↵return best
f := make(map[int]int)↵for _, x := range a { f[x]++ }↵for _, x := range a { if f[x] == 1 { return x } }↵return -1
sort.Ints(a)↵return a[(len(a)-1)/2]
sort.Ints(a)↵gap := a[1] - a[0]↵for i := 2; i < len(a); i++ { gap = min(gap, a[i]-a[i-1]) }↵return gap
sort.Ints(a)↵n := len(a)↵return a[n-1]+a[n-2]+a[n-3]
low, best := a[0], 0↵for _, x := range a { best = max(best, x-low); low = min(low, x) }↵return best
abs := func(x int) int { return max(x,-x) }↵best := a[0]↵for _, x := range a {↵    if abs(x) < abs(best) || (abs(x) == abs(best) && x < best) { best = x }↵}↵return best
seen := make(map[int]int)↵pairs := 0↵for _, x := range a { pairs += seen[-x]; seen[x]++ }↵return pairs
tail, best := a[0], a[0]↵for _, x := range a[1:] { tail = max(x, tail+x); best = max(best, tail) }↵return best
l, r, best := 0, len(a)-1, 0↵for l < r {↵    best = max(best,(r-l)*min(a[l],a[r]))↵    if a[l] < a[r] { l++ } else { r-- }↵}↵return best
prev, best := 0, 0↵for _, x := range a { prev, best = best, max(best, prev+x) }↵return best`,
})
