import { language } from '../language.mjs'
export default language({
  id: 'ocaml',
  name: 'OCaml',
  ext: 'ml',
  group: 'functional',
  summary: [
    '用代数数据类型、模式匹配与递归处理列表。',
    'Explore algebraic types, pattern matching and recursive list processing.',
  ],
  stub: '0',
  template:
    'let solve (a : int array) =\n  §\n\nlet () =\n  try\n    while true do\n      let line = read_line () in\n      let words = String.split_on_char \' \' (String.trim line) in\n      let xs = List.filter (fun s -> s <> "") words in\n      if xs <> [] then\n        print_int (solve (Array.of_list (List.map int_of_string xs)));\n      if xs <> [] then print_newline ()\n    done\n  with End_of_file -> ()',
  demo: '§',
  lessons: String.raw`
绑定与表达式¦Bindings and expressions¦let x = 5 in↵print_endline (string_of_int (x «+» 2))¦7¦-¦*¦在局部表达式中给 5 加上 2，再把结果转成文本。¦Add two to a local binding of five and convert the result to text.¦in 后是使用 x 的表达式。函数调用用空格连接，括号确保先计算加法。¦The expression following in can refer to x. Spaces denote application and parentheses make the addition happen first.
浮点运算符¦Float operators¦Printf.printf "%.1f\n" (5.0 «/.» 2.0)¦2.5¦/¦*.¦除法要保留一位小数。两个操作数都是浮点值。¦Keep one decimal place in the quotient of two floating-point values.¦OCaml 为整数和浮点数提供不同的运算符。浮点数需要带点的除号，格式化输出中的 .1 表示一位小数。¦Integer and floating-point arithmetic have distinct operators. Use the dotted division operator for floats. The .1 in the format keeps one decimal place.
条件的分支类型¦Types across branches¦let n = 6 in↵print_endline (if n mod 2 «=» 0 then "even" else "odd")¦even¦<>¦>¦根据除以 2 的余数选择文本，两个分支的结果类型相同。¦Select a text label from the remainder modulo two. Both branches must agree on their result type.¦单等号用来比较结构相等。两个分支都给出字符串，所以条件结果能直接交给 print_endline。¦A single equals sign tests structural equality. Both branches return strings, so their result can go straight to print_endline.
引用单元¦Reference cells¦let s = ref 0 in↵for i = 1 to 4 do s «:=» !s + i done;↵Printf.printf "%d\n" !s¦10¦=¦<-¦让循环每一轮都写回新的累积值。¦Write the updated running total back on each loop iteration.¦ref 创建可变单元，感叹号读取内容，冒号等号更新内容。绑定 s 本身没有改变。¦ref creates a mutable cell. The exclamation mark reads its contents and := updates them. The binding s itself stays fixed.
部分应用¦Partial application¦let add x y = x + y in↵let inc = add «1» in↵Printf.printf "%d\n" (inc 6)¦7¦0¦2¦给二元函数固定第一个参数，得到新的加一函数。¦Fix the first argument of a two-argument function to build an increment function.¦多参数函数可以逐个接收参数。add 1 的结果仍是一个函数，应用到 6 后才得到整数。¦A curried function accepts arguments one at a time. The result of add 1 is still a function. Applying it to six gives an integer.
数组下标¦Indexing arrays¦let a = [|2; 4; 8|] in↵a.(«1») <- 7;↵Printf.printf "%d\n" a.(1)¦7¦0¦2¦改写中间元素，再从同一个位置读回。¦Replace the middle element and read it back from the same location.¦数组下标从零起，使用点和括号。数组允许就地更新，列表则通过构造新结点来表达改变。¦Arrays use zero-based indices in dot-parenthesis syntax. Arrays allow updates in place. Lists represent changes by building new nodes.
列表模式¦List patterns¦let xs = [4; 5; 6] in↵match xs with↵| [] -> print_endline "empty"↵| x :: rest -> Printf.printf "%d\n" («List.length rest»)¦2¦x¦List.length xs¦分离列表首项和尾部，打印剩余元素个数。¦Split the head from the tail and print the number of elements left.¦双冒号模式要求列表非空，rest 仍然是一个列表。单独匹配空列表可以覆盖所有情况。¦The cons pattern requires a nonempty list. rest is a list too. A separate empty branch makes the match exhaustive.
选项类型¦Optional results¦let x = «Some 8» in↵match x with↵| Some n -> Printf.printf "%d\n" (n + 1)↵| None -> print_endline "0"¦9¦None¦Some 0¦给可能缺失的数字加一。没有值时打印零。¦Increment a number when present and print zero when missing.¦Some 把实际值装入 option，None 代表缺失。匹配后分支内的 n 已经是普通整数。¦Some wraps a value in an option and None represents absence. Inside the matching branch n is a plain integer.
列表变换¦Transforming lists¦let xs = List.map (fun x -> x «*» x) [1; 2; 3] in↵Printf.printf "%d\n" (List.fold_left (+) 0 xs)¦14¦+¦-¦把每个元素替换为平方，最后统计总和。¦Square every element before summing the list.¦map 保持元素顺序并返回新列表。fold_left 用初值和二元函数把整个列表归约成单个值。¦map preserves order while building a fresh list. fold_left reduces the resulting list with a seed and a binary function.
自定义变体¦Defining variants¦let module M = struct type t = Stop | Step of int end in↵match M.Step 3 with↵| M.Stop -> print_endline "0"↵| M.Step n -> Printf.printf "%d\n" («n»)¦3¦0¦-n¦一个动作要么停止，要么前进指定距离。读取前进分支携带的整数。¦An action stops or moves a specified distance. Extract the integer carried by a move.¦变体构造器可以有不同的载荷。匹配时先辨认构造器，再为它携带的值起名。¦Variant constructors can carry different payloads. A pattern identifies the constructor and names its contents.
递归定义¦Recursive definitions¦let «rec» sum xs = match xs with↵  | [] -> 0↵  | x::tail -> x + sum tail in↵Printf.printf "%d\n" (sum [2; 5])¦7¦and¦in¦函数体需要再次调用自己，定义时要明确递归关系。¦The function calls itself. Mark the recursive binding explicitly.¦每次递归都去掉一个首项，空列表给出终点。这种写法仍需在回程做加法。¦Each recursive call removes the head. The empty list terminates recursion. This version still has additions pending on the way back.
尾递归改写¦Tail recursion¦let rec loop acc = function↵  | [] -> acc↵  | x::xs -> loop («acc + x») xs in↵Printf.printf "%d\n" (loop 0 [3; 5; 7])¦15¦x¦acc¦把加法挪到调用之前，最后一步直接返回递归结果。¦Move the addition before the call and return the recursive result directly.¦累计值沿调用一路传递，尾调用之后没有额外运算。编译器可以复用栈空间，适合处理长列表。¦The accumulator travels with the call and no work remains afterward. Tail calls let the compiler reuse stack space for long lists.`,
  answers: String.raw`
a.(0) + a.(1)
a.(0) * a.(1) - a.(2)
60 * a.(0) + a.(1)
(a.(0) + a.(1) - 1) / a.(1)
a.(0) / 10 mod 10
(a.(0) + a.(1)) mod 24
Array.sort compare a; a.(1)
if a.(0) = 0 then 0 else 8 + 3 * (a.(0)-1)
compare a.(0) a.(1)
a.(0) * (a.(0)+1) / 2
a.(1)/a.(2) - (a.(0)-1)/a.(2)
let rec digits n = if n = 0 then 0 else n mod 10 + digits (n/10) in↵digits a.(0)
let rec gcd x y = if y = 0 then x else gcd y (x mod y) in↵gcd a.(0) a.(1)
let y = a.(0) in↵if y mod 400 = 0 || (y mod 4 = 0 && y mod 100 <> 0) then 29 else 28
let n = a.(0) in↵let rec prime d = d*d > n || (n mod d <> 0 && prime (d+1)) in↵if n > 1 && prime 2 then 1 else 0
Array.fold_left max a.(0) a - Array.fold_left min a.(0) a
let i = ref 0 in↵Array.iteri (fun k x -> if x > a.(!i) then i := k) a; !i
let n = ref 0 in↵for i = 1 to Array.length a - 1 do if a.(i) > a.(i-1) then incr n done; !n
let last = ref (-1) in↵Array.iteri (fun i x -> if x <> 0 then last := i) a; !last
Array.fold_left (fun n x -> if x < 0 then n+1 else n) 0 a
let s = ref 0 in↵Array.iteri (fun i x -> s := !s + (if i mod 2 = 0 then x else -x)) a; !s
let s = ref 0 and need = ref 0 in↵Array.iter (fun x -> s := !s+x; need := max !need (- !s)) a; !need
let run = ref 1 and best = ref 1 in↵for i = 1 to Array.length a - 1 do↵  run := (if a.(i) > a.(i-1) then !run+1 else 1);↵  best := max !best !run↵done; !best
let n = ref 0 in↵for i = 1 to Array.length a - 1 do if a.(i) = a.(i-1) then incr n done; !n
List.length (List.sort_uniq compare (Array.to_list a))
let f = Hashtbl.create 16 in↵Array.iter (fun x -> Hashtbl.replace f x (1 + Option.value (Hashtbl.find_opt f x) ~default:0)) a;↵Hashtbl.fold (fun _ n best -> max best n) f 0
let f = Hashtbl.create 16 in↵Array.iter (fun x -> Hashtbl.replace f x (1 + Option.value (Hashtbl.find_opt f x) ~default:0)) a;↵try List.find (fun x -> Hashtbl.find f x = 1) (Array.to_list a) with Not_found -> -1
Array.sort compare a; a.((Array.length a - 1)/2)
Array.sort compare a;↵let gap = ref max_int in↵for i = 1 to Array.length a - 1 do gap := min !gap (a.(i)-a.(i-1)) done; !gap
Array.sort (fun x y -> compare y x) a; a.(0)+a.(1)+a.(2)
let low = ref a.(0) and best = ref 0 in↵Array.iter (fun x -> best := max !best (x - !low); low := min !low x) a; !best
Array.fold_left (fun b x -> if (abs x,x) < (abs b,b) then x else b) a.(0) a
let f = Hashtbl.create 16 and pairs = ref 0 in↵let count x = Option.value (Hashtbl.find_opt f x) ~default:0 in↵Array.iter (fun x -> pairs := !pairs + count (-x); Hashtbl.replace f x (1+count x)) a; !pairs
let tail = ref a.(0) and best = ref a.(0) in↵for i = 1 to Array.length a - 1 do↵  tail := max a.(i) (!tail+a.(i)); best := max !best !tail↵done; !best
let rec go i j best =↵  if i >= j then best else↵  let b = max best ((j-i) * min a.(i) a.(j)) in↵  if a.(i) < a.(j) then go (i+1) j b else go i (j-1) b in↵go 0 (Array.length a - 1) 0
snd (Array.fold_left (fun (p,b) x -> (b,max b (p+x))) (0,0) a)`,
})
