import { language } from '../language.mjs'

export default language({
  id: 'zig',
  name: 'Zig',
  ext: 'zig',
  group: 'systems',
  summary: [
    '用 Zig 0.13 练习切片、可选值、错误联合与 defer。',
    'Explore slices, optionals, error unions and defer with Zig 0.13.',
  ],
  template: String.raw`const std = @import("std");

fn solve(a: []const i32) i32 {
    §
}

pub fn main() !void {
    const in = std.io.getStdIn().reader();
    const out = std.io.getStdOut().writer();
    var buffer: [16384]u8 = undefined;
    var nums: [1000]i32 = undefined;
    while (try in.readUntilDelimiterOrEof(&buffer, '\n')) |line| {
        var tokens = std.mem.tokenizeAny(u8, line, " \t\r");
        var n: usize = 0;
        while (tokens.next()) |s| {
            if (n == nums.len) return error.InputTooLong;
            nums[n] = try std.fmt.parseInt(i32, s, 10);
            n += 1;
        }
        if (n > 0) try out.print("{d}\n", .{solve(nums[0..n])});
    }
}`,
  demo: String.raw`const std = @import("std");

pub fn main() !void {
    const out = std.io.getStdOut().writer();
    §
}`,
  stub: String.raw`_ = a;
return 0;`,
  lessons: String.raw`
标准输出的参数¦Arguments to print¦const n: u8 = 42;↵try out.print("«{d}»\n", .{n});¦42¦{x}¦{b}¦把 42 写成十进制数，保留模板中的换行符。¦Write forty-two in decimal, keeping the newline in the format string.¦print 接受编译期格式串和参数元组。{x} 会输出十六进制 2a，{b} 会输出二进制数字。这里用 try 传递写入错误。¦print takes a compile-time format and an argument tuple. The other formats give hexadecimal 2a or binary digits. The try propagates a write error.
确定除法方向¦Choose the rounding direction¦const n: i32 = -7;↵try out.print("{d}\n", .{«@divFloor»(n, 3)});¦-3¦@divTrunc¦@rem¦取不大于 −7 除以 3 的最大整数。¦Find the greatest integer no larger than negative seven divided by three.¦Zig 为有符号整数提供明确的取整方向。@divFloor 向负无穷取整，@divTrunc 则向零截断得到 −2。¦Signed division makes rounding explicit. @divFloor rounds down. @divTrunc moves towards zero and would yield minus two.
可选值中的零¦An optional containing zero¦const score: ?i32 = «0»;↵const n = score orelse 9;↵try out.print("{d}\n", .{n});¦0¦null¦9¦零分是真实记录，只有缺失记录才用默认分数 9。¦Keep a real zero score and use nine only when no score exists.¦?i32 能保存一个整数或 null。orelse 只在值为 null 时取备用值，不会把 0 当成缺失。¦An optional i32 holds an integer or null. The fallback runs for null, so a stored zero survives unwrapping.
循环到哪里结束¦Loop bounds¦var sum: usize = 0;↵for (1..«5») |i| sum += i;↵try out.print("{d}\n", .{sum});¦10¦4¦6¦用半开区间依次取到 1、2、3、4。¦Use a half-open range to visit one through four.¦for 的右端不包含在内。捕获的下标是 usize，让累计值使用同一类型可以避免额外的转换。¦The upper endpoint is excluded. The captured index uses usize, so the accumulator has the same type.
写入指针指向的值¦Write through a pointer¦var n: i32 = 3;↵const p = &n;↵«p.*» += 4;↵try out.print("{d}\n", .{n});¦7¦p¦&n¦指针本身不用移动，需要修改它指向的整数。¦Keep the pointer fixed and change the integer it addresses.¦& 取得地址，.* 解引用。const p 限制指针绑定的变化，指向的 n 仍然可变。¦The ampersand takes an address and dot-star dereferences it. A const binding fixes p while the referenced integer remains mutable.
切片的长度¦Length of a slice¦const a = [_]u8{ 2, 4, 8, 16 };↵const s = a[1..«3»];↵try out.print("{d} {d}\n", .{ s.len, s[0] });¦2 4¦2¦4¦从原下标 1 开始，只取两项。¦Start at index one and take exactly two elements.¦1..3 包含下标 1、2。边界在编译期已知时可得到指向定长数组的指针，需要切片时能自动转换。¦The bounds select indices one and two. Compile-time bounds can produce a pointer to a fixed-size array, which coerces to a slice when needed.
字符与字节¦Text and bytes¦const word = "trail";↵try out.print("{s}\n", .{word[«2»..]});¦ail¦1¦3¦取这个 ASCII 字符串的后三个字母。¦Select the final three letters of this ASCII string.¦下标从零开始，字符串按字节切片。处理 UTF-8 文本时，要先确认切分位置处于字符边界。¦The byte indices start at zero. For general UTF-8 text, choose a split point that lies on a character boundary.
可写的循环捕获¦Writable loop captures¦var a = [_]u8{ 1, 3 };↵for («&a») |*p| p.* *= 2;↵try out.print("{d}\n", .{a[1]});¦6¦a¦a[0]¦捕获每个元素的地址并就地加倍。¦Capture each element by pointer and double it in place.¦循环接受数组的地址，|*p| 按指针捕获元素。普通值捕获适合读取，不会提供写回数组的通道。¦Passing the array by address makes pointer capture possible. The capture |*p| provides an element pointer for the update. A value capture is for reading.
解析错误的备用值¦Recover from a parse error¦const n = std.fmt.parseInt(i32, "4x", 10) «catch» 7;↵try out.print("{d}\n", .{n});¦7¦orelse¦and¦4x 不是十进制整数，需要在解析失败时返回 7。¦The text 4x is invalid in base ten. Supply seven when parsing fails.¦parseInt 返回错误联合。catch 可以把错误分支变成普通值，orelse 处理的则是可选值。把串换成 41，再看正常分支。¦parseInt returns an error union. The catch expression turns the error branch into a value. Use orelse for optionals. Try 41 to exercise the success path.
排序方向¦Sorting direction¦var a = [_]i32{ 4, 8, 2 };↵std.mem.sort(i32, &a, {}, std.sort.«asc»(i32));↵try out.print("{d}\n", .{a[0]});¦2¦desc¦heap¦按从小到大排序，让最小值排在第一项。¦Put the smallest number first with an ascending sort.¦std.sort.asc(i32) 生成符合比较接口的函数。排序原地修改数组。若还需要原顺序，先复制数组再排序。¦std.sort.asc(i32) supplies the comparison function. The sort modifies the array, so make a copy first if you also need its original order.
结构体的字段默认值¦Default struct fields¦const Point = struct { x: i32, y: i32 = 5 };↵const p = Point{ .x = 2 };↵try out.print("{d}\n", .{p.x + «p.y»});¦7¦p.x¦0¦只指定横坐标，读取未显式给出的纵坐标。¦Set just the horizontal coordinate and read the omitted vertical coordinate.¦初始化器未提供 y 时会使用字段声明里的默认值。没有默认值的 x 必须显式初始化。¦The field declaration supplies five when y is omitted. The initializer must specify x because it has no default.
先离开哪一层¦Deferred updates¦var n: i32 = 1;↵{↵    defer n *= 3;↵    «defer» n += 2;↵    n *= 2;↵}↵try out.print("{d}\n", .{n});¦12¦errdefer¦try¦先做普通的乘二操作，离开块时再加二并乘三。¦Double the number now. On leaving the block, add two and then triple it.¦defer 的顺序与登记顺序相反。n 先变成 2，退出块时变为 4，再变为 12。errdefer 只在返回错误时运行。¦Deferred statements run in reverse registration order. The value moves through two, four and twelve. An errdefer runs only when returning an error.
`,
  answers: String.raw`
return a[0] + a[1];
return a[0] * a[1] - a[2];
return a[0] * 60 + a[1];
return @divTrunc(a[0] + a[1] - 1, a[1]);
return @mod(@divTrunc(a[0], 10), 10);
return @mod(a[0] + a[1], 24);
return a[0] + a[1] + a[2] - @min(a[0], a[1], a[2]) - @max(a[0], a[1], a[2]);
return if (a[0] == 0) 0 else 8 + 3 * (a[0] - 1);
return if (a[0] > a[1]) 1 else if (a[0] == a[1]) 0 else -1;
return @divTrunc(a[0] * (a[0] + 1), 2);
return @divTrunc(a[1], a[2]) - @divTrunc(a[0] - 1, a[2]);
var x = a[0];↵var total: i32 = 0;↵while (x > 0) : (x = @divTrunc(x, 10)) total += @mod(x, 10);↵return total;
var x = a[0];↵var y = a[1];↵while (y != 0) {↵    const r = @mod(x, y);↵    x = y;↵    y = r;↵}↵return x;
const y = a[0];↵return if (@mod(y, 400) == 0 or (@mod(y, 4) == 0 and @mod(y, 100) != 0)) 29 else 28;
if (a[0] < 2) return 0;↵var i: i32 = 2;↵while (i * i <= a[0]) : (i += 1) {↵    if (@mod(a[0], i) == 0) return 0;↵}↵return 1;
return std.mem.max(i32, a) - std.mem.min(i32, a);
var best: usize = 0;↵for (a, 0..) |x, i| { if (x > a[best]) best = i; }↵return @intCast(best);
var n: i32 = 0;↵for (1..a.len) |i| { if (a[i] > a[i - 1]) n += 1; }↵return n;
var i = a.len;↵while (i > 0) {↵    i -= 1;↵    if (a[i] != 0) return @intCast(i);↵}↵return -1;
var n: i32 = 0;↵for (a) |x| { if (x < 0) n += 1; }↵return n;
var total: i32 = 0;↵for (a, 0..) |x, i| total += if (i % 2 == 0) x else -x;↵return total;
var total: i32 = 0;↵var need: i32 = 0;↵for (a) |x| {↵    total += x;↵    need = @max(need, -total);↵}↵return need;
var run: i32 = 1;↵var best: i32 = 1;↵for (1..a.len) |i| {↵    run = if (a[i] > a[i - 1]) run + 1 else 1;↵    best = @max(best, run);↵}↵return best;
var n: i32 = 0;↵for (1..a.len) |i| { if (a[i] == a[i - 1]) n += 1; }↵return n;
var seen = std.AutoHashMap(i32, void).init(std.heap.page_allocator);↵defer seen.deinit();↵for (a) |x| seen.put(x, {}) catch unreachable;↵return @intCast(seen.count());
var freq = std.AutoHashMap(i32, i32).init(std.heap.page_allocator);↵defer freq.deinit();↵var best: i32 = 0;↵for (a) |x| {↵    const count = (freq.get(x) orelse 0) + 1;↵    freq.put(x, count) catch unreachable;↵    best = @max(best, count);↵}↵return best;
var freq = std.AutoHashMap(i32, i32).init(std.heap.page_allocator);↵defer freq.deinit();↵for (a) |x| freq.put(x, (freq.get(x) orelse 0) + 1) catch unreachable;↵for (a) |x| { if (freq.get(x).? == 1) return x; }↵return -1;
var buf: [100]i32 = undefined;↵const b = buf[0..a.len];↵@memcpy(b, a);↵std.mem.sort(i32, b, {}, std.sort.asc(i32));↵return b[(b.len - 1) / 2];
var buf: [100]i32 = undefined;↵const b = buf[0..a.len];↵@memcpy(b, a);↵std.mem.sort(i32, b, {}, std.sort.asc(i32));↵var best: i32 = std.math.maxInt(i32);↵for (1..b.len) |i| best = @min(best, b[i] - b[i - 1]);↵return best;
var buf: [100]i32 = undefined;↵const b = buf[0..a.len];↵@memcpy(b, a);↵std.mem.sort(i32, b, {}, std.sort.desc(i32));↵return b[0] + b[1] + b[2];
var low = a[0];↵var gain: i32 = 0;↵for (a) |x| {↵    gain = @max(gain, x - low);↵    low = @min(low, x);↵}↵return gain;
var best = a[0];↵for (a) |x| {↵    if (@abs(x) < @abs(best) or (@abs(x) == @abs(best) and x < best)) best = x;↵}↵return best;
var total: i32 = 0;↵var freq = std.AutoHashMap(i32, i32).init(std.heap.page_allocator);↵defer freq.deinit();↵for (a) |x| {↵    total += freq.get(-x) orelse 0;↵    freq.put(x, (freq.get(x) orelse 0) + 1) catch unreachable;↵}↵return total;
var tail = a[0];↵var best = tail;↵for (a[1..]) |x| {↵    tail = @max(x, tail + x);↵    best = @max(best, tail);↵}↵return best;
var l: usize = 0;↵var r = a.len - 1;↵var best: i32 = 0;↵while (l < r) {↵    const width: i32 = @intCast(r - l);↵    best = @max(best, width * @min(a[l], a[r]));↵    if (a[l] < a[r]) l += 1 else r -= 1;↵}↵return best;
var prev: i32 = 0;↵var best: i32 = 0;↵for (a) |x| {↵    const next = @max(best, prev + x);↵    prev = best;↵    best = next;↵}↵return best;
`,
})
