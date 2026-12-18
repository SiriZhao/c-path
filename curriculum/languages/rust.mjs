import { language } from '../language.mjs'
export default language({
  id: 'rust',
  name: 'Rust',
  ext: 'rs',
  group: 'systems',
  summary: [
    '用所有权、借用和迭代器管理数据流。',
    'Follow values through ownership, borrowing and iterators.',
  ],
  stub: '0',
  template:
    'use std::io::{self, BufRead};\n\nfn solve(a: &[i32]) -> i32 {\n    §\n}\n\nfn main() {\n    for line in io::stdin().lock().lines() {\n        let line = line.unwrap();\n        let a: Vec<i32> = line.split_whitespace()\n            .map(|s| s.parse().unwrap()).collect();\n        if !a.is_empty() { println!("{}", solve(&a)); }\n    }\n}',
  demo: 'fn main() {\n    §\n}',
  lessons: String.raw`
可变绑定¦Mutable bindings¦let «mut» score = 4;↵score += 3;↵println!("{}", score);¦7¦ref¦const¦成绩会在原值的基础上更新，声明时需要允许修改。¦The score changes after initialization. Declare a binding that can be updated.¦let 默认不可变。mut 只让这个绑定可修改。若每一步都产生新含义，可以用同名的新绑定表达。¦A let binding is immutable by default. mut permits reassignment. If the next step changes the meaning of the value, consider a new binding with the same name.
同名遮蔽¦Shadowing a binding¦let width = "0015";↵let width: i32 = width.«parse»().unwrap();↵println!("{}", width + 2);¦17¦len¦trim¦把宽度从文本变成整数，再给两边各留一个位置。¦Parse the text width into an integer, then add space on both sides.¦第二个 let 建立了新绑定，所以类型可以变化。parse 返回 Result。这里只解析已知文本，换成用户输入时应处理失败分支。¦A second let introduces a new binding with a different type. parse returns a Result. This literal is known to be valid. Handle the error branch for user input.
条件表达式¦An if expression¦let n = 7;↵let fee = if n «>=» 5 { 0 } else { 3 };↵println!("{}", fee);¦0¦<¦==¦买满五件免运费。用 if 直接计算要付的金额。¦Shipping is free for five or more items. Use if to compute the fee directly.¦两个分支都返回整数，末尾不加分号。把 n 改成 5 可以检测边界是否写成了严格大于。¦Both branches yield integers and omit trailing semicolons. Change n to five to test whether the threshold is inclusive.
区间迭代¦Range endpoints¦let mut s = 0;↵for x in 1«..=»4 { s += x; }↵println!("{}", s);¦10¦..¦+¦从 1 一直加到 4，最后一个数也要参加。¦Add the numbers one through four, including the endpoint.¦双点区间排除右端点，加上等号就包含它。反向遍历可以在整个区间上调用 rev。¦A two-dot range excludes the end. The equals sign includes it. Call rev on the parenthesized range to walk backward.
所有权转移¦Moving an owned value¦let a = String::from("go");↵let mut b = «a.clone()»;↵b.push('!');↵println!("{} {}", a, b);¦go go!¦a¦&a¦在副本尾部加标点，还要继续使用原字符串。¦Append punctuation to a separate copy and keep using the original string.¦String 直接赋值会移动所有权。clone 复制字符串数据。只读场景通常借用即可，无须分配新缓冲区。¦Assigning a String by value moves ownership. clone copies the contents. For read-only work a borrow usually avoids the allocation.
借用切片¦Borrowing a slice¦fn total(xs: &[i32]) -> i32 { xs.iter().sum() }↵let v = vec![7, 2, 3, 9];↵println!("{}", total(«&v[1..3]»));¦5¦&v[..3]¦&v[1..]¦让函数只读中间两个数，同时让向量继续持有数据。¦Let a helper read only the two middle numbers while the vector retains ownership.¦切片带有起始地址和长度。借用的半开区间 [1,3) 覆盖下标 1、2。越界切片会触发 panic。¦A slice carries a pointer and a length. The borrowed half-open range covers indices one and two. Out-of-bounds slicing panics.
可变借用¦Mutable borrows¦let mut a = [2, 8];↵for v in «&mut a» { *v += 1; }↵println!("{:?}", a);¦[3, 9]¦&a¦a¦循环要改写数组里的每个位置，迭代时需要拿到可写的引用。¦Update every slot of an array by iterating over writable references.¦v 的类型为 &mut i32，用星号改写它指向的值。循环结束后借用结束，打印时又能共享借用数组。¦v has type &mut i32. Dereference it to update the element. Once the loop ends, printing can borrow the array again.
模式匹配¦Matching an enum¦enum Event { Move(i32), Stop }↵let e = Event::Move(4);↵let dx = match e {↵    Event::Move(x) => «x»,↵    Event::Stop => 0,↵};↵println!("{}", dx);¦4¦0¦-x¦动作事件携带位移，停止事件没有数据。把位移从事件中取出来。¦A move carries a displacement while a stop carries no data. Extract the distance from the event.¦match 会检查分支是否覆盖所有变体。Move(x) 同时匹配标签并把内部数字绑定到 x。¦match checks coverage of every variant. Move(x) both matches the tag and binds the inner number to x.
可缺失的值¦Working with Option¦let a = [4, 8];↵let value = a.get(3).copied().«unwrap_or»(99);↵println!("{}", value);¦99¦unwrap¦expect¦读取可能不存在的第 4 项。没有这一项时给出备用值 99。¦Request the fourth element if it exists. Fall back to 99 when the array is shorter.¦get 返回 Option<&i32>，copied 把引用指向的整数复制出来。备用值只在没有元素时成为结果。¦get returns Option<&i32>. copied makes it an Option<i32>. The fallback becomes the result only when the element is absent.
迭代器组合¦Chaining iterators¦let a = [1, 2, 3, 4];↵let n: i32 = a.iter().copied()↵    .filter(|x| x % 2 == «0»)↵    .map(|x| x * x).sum();↵println!("{}", n);¦20¦1¦2¦筛出偶数后平方，最终只保留一个总和。¦Keep even values, square them and reduce everything to a single sum.¦filter 的闭包接收元素的引用。迭代器适配器按需工作，sum 消费整条链。给结果写明类型有助于推断。¦The filter closure sees a reference to each item. Iterator adapters run on demand. sum consumes the chain and the result annotation guides inference.
哈希表入口¦HashMap entries¦let mut counts = std::collections::HashMap::new();↵for key in ["a", "b", "a"] {↵    *counts.entry(key).or_insert(«0») += 1;↵}↵println!("{}", counts["a"]);¦2¦1¦2¦已有键在原计数上增加一，新键也要执行同一条加法。¦Increment existing counts and give new keys a starting value before the same increment.¦entry 表示一个可能为空的位置。or_insert 返回可变引用，第一次插入从 0 开始，之后保留已有计数。¦entry identifies a slot that may be vacant. or_insert yields a mutable reference. New keys start at zero and occupied entries keep their count.
用问号传播错误¦Propagating errors with ?¦fn twice(s: &str) -> Result<i32, std::num::ParseIntError> {↵    let n = s.parse::<i32>()«?»;↵    Ok(n * 2)↵}↵println!("{}", twice("12").unwrap_or(0));¦24¦.is_ok()¦.err()¦解析失败时把原错误交还调用方，成功时才对数字做运算。¦Return a parsing error to the caller and perform arithmetic only on success.¦问号在 Ok 时取出值，遇到 Err 时提前返回。把输入改成空串，观察调用处如何决定默认结果。¦The question mark unwraps Ok and returns early on Err. Try an empty string and see how the caller chooses a fallback.`,
  answers: String.raw`
a[0] + a[1]
a[0] * a[1] - a[2]
60 * a[0] + a[1]
(a[0] + a[1] - 1) / a[1]
a[0] / 10 % 10
(a[0] + a[1]) % 24
a.iter().sum::<i32>() - a.iter().min().unwrap() - a.iter().max().unwrap()
if a[0] == 0 { 0 } else { 8 + 3 * (a[0]-1) }
match a[0].cmp(&a[1]) {↵    std::cmp::Ordering::Less => -1,↵    std::cmp::Ordering::Equal => 0,↵    std::cmp::Ordering::Greater => 1,↵}
a[0] * (a[0]+1) / 2
a[1]/a[2] - (a[0]-1)/a[2]
let mut n = a[0];↵let mut sum = 0;↵while n > 0 { sum += n % 10; n /= 10; }↵sum
let (mut x, mut y) = (a[0], a[1]);↵while y != 0 { (x, y) = (y, x % y); }↵x
let y = a[0];↵if y%400 == 0 || (y%4 == 0 && y%100 != 0) { 29 } else { 28 }
let n = a[0];↵i32::from(n > 1 && (2..).take_while(|d| d*d <= n).all(|d| n%d != 0))
a.iter().max().unwrap() - a.iter().min().unwrap()
let max = a.iter().max().unwrap();↵a.iter().position(|x| x == max).unwrap() as i32
a.windows(2).filter(|w| w[1] > w[0]).count() as i32
a.iter().rposition(|&x| x != 0).map_or(-1, |i| i as i32)
a.iter().filter(|&&x| x < 0).count() as i32
a.iter().enumerate().map(|(i,&x)| if i%2 == 0 { x } else { -x }).sum()
let (mut s, mut need) = (0, 0);↵for &x in a { s += x; need = need.max(-s); }↵need
let (mut run, mut best) = (1, 1);↵for w in a.windows(2) {↵    run = if w[0] < w[1] { run+1 } else { 1 };↵    best = best.max(run);↵}↵best
a.windows(2).filter(|w| w[0] == w[1]).count() as i32
a.iter().collect::<std::collections::HashSet<_>>().len() as i32
let mut f = std::collections::HashMap::new();↵for x in a { *f.entry(x).or_insert(0) += 1; }↵*f.values().max().unwrap()
let mut f = std::collections::HashMap::new();↵for &x in a { *f.entry(x).or_insert(0) += 1; }↵a.iter().copied().find(|x| f[x] == 1).unwrap_or(-1)
let mut v = a.to_vec();↵v.sort_unstable();↵v[(v.len()-1)/2]
let mut v = a.to_vec();↵v.sort_unstable();↵v.windows(2).map(|w| w[1]-w[0]).min().unwrap()
let mut v = a.to_vec();↵v.sort_unstable();↵v.iter().rev().take(3).sum()
let (mut lo, mut best) = (a[0], 0);↵for &x in a { best = best.max(x-lo); lo = lo.min(x); }↵best
*a.iter().min_by_key(|&&x| (x.abs(), x)).unwrap()
let mut f = std::collections::HashMap::new();↵let mut pairs = 0;↵for &x in a {↵    pairs += f.get(&-x).copied().unwrap_or(0);↵    *f.entry(x).or_insert(0) += 1;↵}↵pairs
let (mut tail, mut best) = (a[0], a[0]);↵for &x in &a[1..] { tail = x.max(tail+x); best = best.max(tail); }↵best
let (mut l, mut r, mut best) = (0, a.len()-1, 0);↵while l < r {↵    best = best.max((r-l) as i32 * a[l].min(a[r]));↵    if a[l] < a[r] { l += 1; } else { r -= 1; }↵}↵best
let (mut prev, mut best) = (0, 0);↵for &x in a { (prev, best) = (best, best.max(prev+x)); }↵best`,
})
