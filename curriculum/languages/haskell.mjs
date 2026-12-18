import { language } from '../language.mjs'
export default language({
  id: 'haskell',
  name: 'Haskell',
  ext: 'hs',
  group: 'functional',
  summary: [
    '通过模式匹配、惰性列表与高阶函数构造程序。',
    'Compose programs with patterns, lazy lists and higher-order functions.',
  ],
  stub: '0',
  template:
    'import Data.List\nimport Data.Ord (comparing)\n\nsolve :: [Int] -> Int\nsolve a = §\n\nmain :: IO ()\nmain = interact (unlines . map (show . solve . map read . words) . filter (not . null . words) . lines)',
  demo: 'import Data.List\n\nmain :: IO ()\nmain = §',
  lessons: String.raw`
函数应用¦Function application¦print («succ» (4 * 2))¦9¦pred¦negate¦先把 4 翻倍，再取结果的后继值。¦Double four and then take the successor of that result.¦函数应用用空格分隔，优先级高于中缀乘法。去掉内层括号会先计算 succ 4。¦Function application uses spaces and binds more tightly than infix multiplication. Removing the inner parentheses would evaluate succ 4 first.
商和余数¦Quotients and remainders¦print («div» 17 5)¦3¦mod¦max¦把 17 分成每组 5 个，计算完整组数。¦Split seventeen into groups of five and count complete groups.¦div 是接受两个整数的函数。负数时它向负无穷取整，quot 向零取整。¦div takes two integers. For negative quotients it rounds down, while quot truncates toward zero.
分支表达式¦Conditional expressions¦print (if 7 «>» 5 then "high" else "low")¦"high"¦<¦==¦把大于 5 的分数映射到 high 标签。¦Map a score above five to the label high.¦if 的两个分支需要给出相同类型的值。print 通过 Show 输出字符串时会保留引号，putStrLn 则只打印内容。¦Both branches of if must produce the same type. print uses Show, which includes quotes around a string. putStrLn prints only its text.
列表推导¦List comprehensions¦print [x*x | x <- [1..5], «odd» x]¦[1,9,25]¦even¦not¦只保留奇数的平方，按原顺序组成列表。¦Keep the squares of odd numbers in their original order.¦竖线后先写生成器，再写布尔条件。竖线前的表达式决定每个保留下来的值如何变换。¦The generator and predicate follow the bar. The expression before the bar transforms each surviving value.
局部函数¦Local functions¦let twice x = x «+» x in print (twice 6)¦12¦*¦-¦在一条表达式里引入局部函数，让输入加上自身。¦Introduce a local function that adds its input to itself.¦let 为 in 后的表达式提供绑定。局部函数和外层定义一样可以被当作参数传给其他函数。¦let introduces a binding for the expression after in. Like a top-level function, the helper can be passed to another function.
列表模式¦List patterns¦print (case [5,8,9] of { x:xs -> «sum xs»; [] -> 0 })¦17¦x¦sum (x:xs)¦把列表分成首项和剩余列表，只对剩余部分求和。¦Split a list into head and tail and total only the tail.¦冒号既可构造列表，也可用来拆开非空列表。空列表没有首项，必须单独匹配。¦The cons operator builds lists and also matches a nonempty list. An empty list has no head and needs its own case.
惰性序列¦Lazy sequences¦print (sum («take» 4 [1..]))¦10¦takeWhile¦replicate¦自然数列表没有尽头，先截取有限前缀再求和。¦Start with an unbounded list and take a finite prefix before summing.¦惰性求值只生成被请求的元素。take 4 限制需求量，drop 4 则仍会留下无限列表。¦Lazy evaluation generates only demanded values. take 4 bounds that demand. Dropping four values would still leave an infinite list.
用 Maybe 表示缺失¦Representing absence with Maybe¦print (maybe 0 length («Just» "path"))¦4¦Left¦Right¦给可能没有的字符串求长度，缺失时返回零。¦Measure a string that may be absent and use zero for a missing value.¦maybe 接受默认值、转换函数和可选值。Just 携带实际内容，Nothing 不带值。¦maybe takes a default, a transformation and an optional input. Just carries the value and Nothing represents absence.
映射和筛选¦Mapping after filtering¦print (map («(+1)») (filter even [1..6]))¦[3,5,7]¦(*2)¦negate¦从偶数出发，让每项增加一。¦Start with the even values and increment each one.¦括号把部分应用的运算符写成函数。filter 先决定保留哪些值，map 再逐项转换。¦A section turns a partially applied operator into a function. filter decides what survives and map transforms those survivors.
从左折叠¦Left folds¦print (foldl' (\s x -> s * 10 «+» x) 0 [2,0,7])¦207¦-¦*¦按顺序读入数位，每轮把新数位加到已有十进制前缀上。¦Accumulate decimal digits by appending each new digit to the growing prefix.¦foldl' 对每步累积值求到弱头正规形。整数累加时可避免积压一长串尚未执行的加法。¦foldl' forces each accumulator to weak head normal form. For integer sums this avoids building a long chain of pending additions.
相邻元素配对¦Pairing neighbors¦let xs = [3,5,9] in print (zipWith «(-)» (tail xs) xs)¦[2,4]¦(+)¦(*)¦把去掉首项的列表和原列表配对，计算相邻差值。¦Pair the tail with the original list to compute consecutive differences.¦zipWith 在较短列表结束时停止。这里相减顺序是后一项减去前一项。¦zipWith stops at the shorter input. The subtraction here takes the later value minus the earlier one.
函数组合¦Function composition¦print ((sum «.» map (^2)) [2,3])¦13¦+¦$¦先平方每个值，再把整个列表求和。¦Square each item and then sum the resulting list.¦组合运算符从右向左连接函数。右侧输出列表，正好符合左侧 sum 的输入要求。¦Composition connects functions from right to left. The list produced on the right is exactly the input that sum needs.`,
  answers: String.raw`
sum a
a!!0 * (a!!1) - a!!2
60 * head a + a!!1
let [n,k] = a in div (n+k-1) k
mod (div (head a) 10) 10
mod (sum a) 24
sort a !! 1
let n = head a in if n == 0 then 0 else 8 + 3*(n-1)
signum (head a - a!!1)
let n = head a in div (n*(n+1)) 2
let [l,r,k] = a in div r k - div (l-1) k
sum [read [c] | c <- show (head a)]
gcd (head a) (a!!1)
let y = head a in if mod y 400 == 0 || (mod y 4 == 0 && mod y 100 /= 0) then 29 else 28
let n = head a in fromEnum (n >= 2 && all (\d -> mod n d /= 0) (takeWhile (\d -> d*d <= n) [2..]))
maximum a - minimum a
let hi = maximum a in length (takeWhile (/= hi) a)
length (filter id (zipWith (<) a (tail a)))
maximum (-1 : [i | (i,x) <- zip [0..] a, x /= 0])
length (filter (<0) a)
sum (zipWith (*) a (cycle [1,-1]))
negate (minimum (scanl (+) 0 a))
maximum (scanl (\n up -> if up then n+1 else 1) 1 (zipWith (<) a (tail a)))
length (filter id (zipWith (==) a (tail a)))
length (group (sort a))
maximum (map length (group (sort a)))
head ([x | x <- a, length (filter (==x) a) == 1] ++ [-1])
sort a !! div (length a - 1) 2
let b = sort a in minimum (zipWith (-) (tail b) b)
sum (take 3 (reverse (sort a)))
maximum (zipWith (-) a (scanl1 min a))
minimumBy (comparing (\x -> (abs x,x))) a
length [() | x:xs <- tails a, y <- xs, x+y == 0]
maximum (scanl1 (\s x -> max x (s+x)) a)
let go 0 _ _ = 0; go w (x:xs) (y:ys) = max (w * min x y) (if x < y then go (w-1) xs (y:ys) else go (w-1) (x:xs) ys); go _ _ _ = 0 in go (length a - 1) a (reverse a)
snd (foldl' (\(p,b) x -> (b,max b (p+x))) (0,0) a)`,
})
