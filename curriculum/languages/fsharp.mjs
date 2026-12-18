import { language } from '../language.mjs'
export default language({
  id: 'fsharp',
  name: 'F#',
  ext: 'fsx',
  group: 'functional',
  summary: [
    '用类型推断、管道与可辨识联合建模。',
    'Model problems with type inference, pipelines and discriminated unions.',
  ],
  stub: '0',
  template:
    "open System\n\nlet solve (a: int array) =\n    §\n\nlet rec readCases () =\n    match Console.ReadLine() with\n    | null -> ()\n    | line ->\n        let words = line.Split([|' '; '\\t'|], StringSplitOptions.RemoveEmptyEntries)\n        if words.Length > 0 then\n            words |> Array.map int |> solve |> printfn \"%d\"\n        readCases ()\n\nreadCases ()",
  demo: '§',
  lessons: String.raw`
绑定与类型推断¦Bindings and type inference¦let n = 6↵printfn "%d" (n «+» 2)¦8¦*¦-¦把两个新成员加入原来的六人小队。¦Add two newcomers to a team of six.¦let 的绑定默认不可变。整数常量和 printfn 里的格式都为编译器提供了类型信息。¦A let binding is immutable by default. Both the integer literal and the printfn format provide type information to the compiler.
数值转换¦Converting numbers¦let n = 5↵printfn "%.1f" («float n» / 2.0)¦2.5¦n¦float (n / 2)¦先把整数转换为浮点数，再除以 2。¦Convert an integer before dividing it by a floating-point two.¦F# 不会自动把整数和浮点操作数混在一起。先整除再转换就已经丢掉了小数。¦F# keeps integer and floating arithmetic distinct. Converting after integer division loses the fractional part.
表达式分支¦Branches as values¦let x = -4↵let size = if x «<» 0 then -x else x↵printfn "%d" size¦4¦>¦=¦选择能让负数翻转符号的条件。¦Choose a condition that reverses the sign of a negative input.¦if 的两个分支都产生整数。整个条件表达式就是 size 的绑定值，零经过 else 仍是零。¦Both branches yield integers. The whole expression supplies size, and zero passes through the else branch unchanged.
列表推导¦List comprehensions¦let xs = [ for i in 1 .. 4 do yield i «*» i ]↵printfn "%d" (List.sum xs)¦30¦+¦-¦生成前四个正整数的平方，最后求和。¦Build the squares of the first four positive integers and sum them.¦范围包括两端。yield 向结果列表贡献一个值，放在条件中就可以只选取部分结果。¦The range includes both endpoints. yield contributes one value to the output list and can be guarded by a condition.
柯里化函数¦Curried functions¦let scale k x = k * x↵let doubleIt = scale «2»↵printfn "%d" (doubleIt 7)¦14¦1¦3¦固定倍率，得到一个只需要输入数值的函数。¦Fix a multiplier to produce a helper that needs only an input value.¦scale 接受第一个参数后仍返回函数。这个函数记住倍率，调用时再接收第二个参数。¦After the first argument, scale returns a function. It remembers the multiplier until the remaining value arrives.
数组原地更新¦Updating an array¦let xs = [| 3; 7 |]↵xs.[0] «<-» 8↵printfn "%d" xs.[0]¦8¦=¦+¦把数组第一项替换成 8。¦Replace the first array slot with eight.¦数组元素可以更新，即便 xs 的绑定不可重新赋值。等号在表达式中做相等比较，左箭头才写入新值。¦Array entries can change even when the binding cannot. Equality tests two values, while the left arrow writes one.
Option 匹配¦Matching an option¦let xs = [2; 5; 7]↵match List.tryFind (fun x -> x «>» 3) xs with↵| Some x -> printfn "%d" x↵| None -> printfn "0"¦5¦<¦=¦检索首次大于 3 的项，同时覆盖没有匹配项的情形。¦Find the first value above three and handle the no-match case.¦tryFind 返回一个选项。Some 分支获得匹配的值，None 分支决定没有匹配时的输出。¦tryFind returns an option. The Some branch receives a match, while the None branch defines the fallback.
管道与组合¦Pipelines and composition¦let twice x = 2*x↵let inc x = x+1↵let f = twice «>>» inc↵3 |> f |> printfn "%d"¦7¦<<¦|>¦组合出先翻倍后加一的函数，再用管道输入数字。¦Compose a function that doubles before adding one, then pipe a value through it.¦双右箭头按从左到右的顺序组合函数。反向组合会先加一再翻倍，得到 8。¦The forward composition operator applies functions left to right. Reverse the composition and the increment happens first, producing eight.
模式守卫¦Pattern guards¦let classify n =↵    match n with↵    | 0 -> "zero"↵    | x when x «<» 0 -> "loss"↵    | _ -> "gain"↵printfn "%s" (classify -3)¦loss¦>¦=¦把零、负值和正值分开处理，负值对应亏损。¦Distinguish zero, loss and gain, treating a negative amount as a loss.¦模式首先绑定 x，然后检查 when 条件。通配分支接住尚未匹配的其余情况。¦The pattern binds x before checking the when clause. A wildcard handles any cases still unmatched.
可辨识联合¦Discriminated unions¦let result : Result<int,string> = Ok 6↵match result with↵| Ok n -> printfn "%d" («n + 1»)↵| Error _ -> printfn "0"¦7¦n¦n - 1¦成功时取出结果加一，失败时走另一条分支。¦Read and increment a successful payload while handling errors separately.¦Result 把成功值和错误值区分为两个带标签的分支，两种载荷可以有不同类型。¦Result distinguishes two tagged cases. A success and an error can carry payloads of different types.
折叠状态¦Folding state¦[1; 4; 2]↵|> List.fold (fun acc x -> acc * 10 «+» x) 0↵|> printfn "%d"¦142¦-¦*¦将三个数位按顺序折叠成十进制整数。¦Fold three digits into a decimal integer in order.¦List.fold 的函数先收累计值再收元素。管道最后提供列表，初始累计值在函数之后显式给出。¦List.fold gives its callback the accumulator first and the item second. The pipeline supplies the list after the seed.
惰性序列¦Lazy sequences¦Seq.initInfinite (fun i -> i + 1)↵|> Seq.take «4»↵|> Seq.sum↵|> printfn "%d"¦10¦3¦5¦从无限的正整数序列里只读取有限个元素。¦Read a finite prefix of an infinite sequence of positive integers.¦initInfinite 从下标 0 开始按需求值。take 放在 sum 前面，限定实际参与计算的元素个数。¦initInfinite computes values on demand starting at index zero. Placing take before sum bounds how much work is required.`,
  answers: String.raw`
a.[0] + a.[1]
a.[0] * a.[1] - a.[2]
60 * a.[0] + a.[1]
(a.[0] + a.[1] - 1) / a.[1]
a.[0] / 10 % 10
Array.sum a % 24
(Array.sort a).[1]
if a.[0] = 0 then 0 else 8 + 3 * (a.[0]-1)
compare a.[0] a.[1]
a.[0] * (a.[0]+1) / 2
a.[1]/a.[2] - (a.[0]-1)/a.[2]
string a.[0] |> Seq.sumBy (fun c -> int c - int '0')
let rec gcd x y = if y = 0 then x else gcd y (x % y)↵gcd a.[0] a.[1]
let y = a.[0]↵if y%400 = 0 || (y%4 = 0 && y%100 <> 0) then 29 else 28
let n = a.[0]↵let rec prime d = d*d > n || (n%d <> 0 && prime (d+1))↵if n >= 2 && prime 2 then 1 else 0
Array.max a - Array.min a
Array.findIndex ((=) (Array.max a)) a
Array.pairwise a |> Array.filter (fun (x,y) -> x < y) |> Array.length
Array.tryFindIndexBack ((<>) 0) a |> Option.defaultValue -1
a |> Array.filter (fun x -> x < 0) |> Array.length
a |> Array.mapi (fun i x -> if i%2 = 0 then x else -x) |> Array.sum
a |> Array.scan (+) 0 |> Array.min |> (~-)
let step (run,best) (x,y) =↵    let n = if x < y then run+1 else 1↵    (n,max n best)↵Array.pairwise a |> Array.fold step (1,1) |> snd
Array.pairwise a |> Array.filter (fun (x,y) -> x = y) |> Array.length
Array.distinct a |> Array.length
Array.countBy id a |> Array.map snd |> Array.max
let counts = Array.countBy id a |> Map.ofArray↵Array.tryFind (fun x -> counts.[x] = 1) a |> Option.defaultValue -1
(Array.sort a).[(a.Length-1)/2]
Array.sort a |> Array.pairwise |> Array.map (fun (x,y) -> y-x) |> Array.min
Array.sortDescending a |> Array.take 3 |> Array.sum
a |> Array.fold (fun (lo,best) x -> (min lo x,max best (x-lo))) (a.[0],0) |> snd
Array.minBy (fun x -> (abs x,x)) a
let step (f,pairs) x =↵    let count k = Map.tryFind k f |> Option.defaultValue 0↵    (Map.add x (1+count x) f, pairs + count (-x))↵a |> Array.fold step (Map.empty,0) |> snd
Array.tail a |> Array.scan (fun s x -> max x (s+x)) a.[0] |> Array.max
let rec go i j best =↵    if i >= j then best else↵    let b = max best ((j-i) * min a.[i] a.[j])↵    if a.[i] < a.[j] then go (i+1) j b else go i (j-1) b↵go 0 (a.Length-1) 0
Array.fold (fun (p,b) x -> (b,max b (p+x))) (0,0) a |> snd`,
})
