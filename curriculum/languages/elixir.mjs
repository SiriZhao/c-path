import { language } from '../language.mjs'
export default language({
  id: 'elixir',
  name: 'Elixir',
  ext: 'exs',
  group: 'functional',
  summary: ['用模式匹配、管道和不可变数据组织程序。', 'Work with patterns, pipelines and immutable data.'],
  stub: '0',
  template:
    'defmodule Main do\n  def solve(a) do\n    §\n  end\nend\n\nIO.stream(:stdio, :line)\n|> Stream.map(&String.split/1)\n|> Stream.reject(&(&1 == []))\n|> Enum.each(fn words ->\n  words |> Enum.map(&String.to_integer/1) |> Main.solve() |> IO.puts()\nend)',
  demo: '§',
  lessons: String.raw`
匹配一个元组¦Matching a tuple¦{:ok, «n»} = {:ok, 7}↵IO.puts(n + 1)¦8¦_¦7¦从成功结果里取出数字并绑定到 n。¦Extract a number from a success result and bind it to n.¦等号按左侧模式匹配右侧的值。标签 :ok 也必须匹配，若改成 :error 就会得到匹配错误。¦The equals sign matches the right value against the left pattern. The :ok tag participates too. Replacing it with :error raises a match error.
整数商与余数¦Integer division¦IO.puts(«div»(17, 5))¦3¦rem¦max¦求 17 里有多少个完整的 5。¦Count complete groups of five in seventeen.¦div 只保留整数商，斜杠返回浮点结果。rem 返回余数，这里会得到 2。¦div gives the integer quotient. A slash produces a float. rem gives the remainder, which would be two here.
分支与守卫¦Cases and guards¦x = 7↵result = case x do↵  n when n «>» 5 -> "high"↵  _ -> "low"↵end↵IO.puts(result)¦high¦<¦==¦当值超过 5 时进入第一个分支，其他情况由通配符接住。¦Use the first branch for values above five and a wildcard for the rest.¦case 按顺序尝试模式和守卫。下划线不绑定值，适合放在不再需要输入内容的兜底分支。¦case tries patterns and guards in order. The underscore ignores the value, making it a convenient final fallback.
范围推导¦Range comprehensions¦xs = for i <- 1..5, rem(i, 2) == «1», do: i * i↵IO.puts(Enum.sum(xs))¦35¦0¦2¦从 1 到 5 中保留奇数，合计它们的平方。¦Keep the odd numbers from one to five and total their squares.¦生成器按顺序提供数值，逗号后的条件过滤偶数。产生的列表是 1、9、25。¦The generator supplies values in order. The filter after the comma rejects even numbers and leaves the squares 1, 9 and 25.
匿名函数调用¦Calling a function value¦twice = fn x -> x * 2 end↵IO.puts(«twice.(5)»)¦10¦twice(5)¦twice.(2)¦把匿名函数绑定到变量，再用 5 调用它。¦Bind an anonymous function and invoke it on five.¦变量中保存的函数用点号调用。没有点号时编译器会寻找具名函数。也可以把匿名函数直接传给 Enum.map。¦Use a dot to invoke a function stored in a variable. Without the dot the compiler looks for a named function. You can also pass the value to Enum.map.
头与尾¦Head and tail¦[head | tail] = [4, 6, 9]↵IO.puts(«Enum.sum(tail)» + head)¦19¦length(tail)¦head¦把列表拆成一个元素和一个列表，再计算总和。¦Split a list into one item and a list, then reconstruct the total.¦尾部仍然是列表。头插和取头只触碰一个结点，求尾部总和则要遍历剩余结点。¦The tail is itself a list. Prepending and reading the head touch one node. Summing the tail traverses all remaining nodes.
更新映射¦Updating a map¦p = %{x: 3, y: 5}↵q = %{p | x: 9}↵IO.puts(«p.x» + q.y)¦8¦q.x¦p.y¦创建横坐标不同的新点，再取旧点的横坐标和新点的纵坐标。¦Create a point with a different x and add the original x to the new y.¦映射更新返回新值，p 的内容保持不变。竖线更新要求键已经存在，需要增加键时可用 Map.put。¦A map update produces a new value and leaves p intact. The bar syntax requires an existing key. Map.put can add one.
管道的数据流¦Pipelining values¦[1, 2, 3]↵|> Enum.«map»(&(&1 * 3))↵|> Enum.sum()↵|> IO.puts()¦18¦filter¦sort_by¦将每个数乘三，结果再送入求和与输出。¦Triple each number and feed the results into a sum and then the output function.¦管道把上一步结果插入下一个调用的第一个参数。&1 表示捕获函数的第一个实参。¦The pipe supplies the preceding result as the first argument of the next call. In a capture expression &1 refers to the first argument.
模式锁定¦Pinning an existing value¦key = :blue↵v = case {:red, 3} do↵  {«^key», n} -> n↵  _ -> 0↵end↵IO.puts(v)¦0¦key¦_¦只有元组的颜色等于已有的蓝色键时，才读取数值。¦Only accept a payload whose color matches an existing blue key.¦固定运算符要求已有值匹配。去掉它会把模式中的 key 当成新绑定，于是红色也会匹配。¦The pin operator requires the bound value. Without it, key introduces a new binding, so the red tuple would match too.
归约的参数顺序¦Reducer argument order¦v = Enum.reduce([1, 2, 3], 0, fn x, acc -> «10 * acc + x» end)↵IO.puts(v)¦123¦10 * x + acc¦acc + x¦把数位从左向右拼成整数，函数先接收当前元素。¦Build a decimal number from digits. The reducer receives the current item first.¦Enum.reduce 的第二个回调参数是累计值。每轮把它乘十，依次从 1 变成 12 再变成 123。¦The accumulator is the callback’s second parameter. Multiply it by ten before adding each digit to visit 1, 12 and 123.
惰性流¦Lazy streams¦Stream.iterate(1, &(&1 + 1))↵|> Enum.take(«4»)↵|> Enum.sum()↵|> IO.puts()¦10¦3¦5¦持续生成正整数，只取前几项让总和等于 10。¦Generate positive integers on demand and take a prefix summing to ten.¦Stream.iterate 不会提前生成全部值。Enum.take 消费有限个元素，随后求和只处理这段有限列表。¦Stream.iterate does not materialize the full sequence. Enum.take consumes a bounded prefix and leaves a finite list for summation.
进程消息¦Process messages¦parent = self()↵spawn(fn -> send(parent, {:done, 7}) end)↵receive do↵  {:done, value} -> IO.puts(«value»)↵end¦7¦0¦:done¦创建一个进程发送结果，父进程从匹配消息里取出数字。¦Spawn a process to send a result. Read the number from a matching message in the parent.¦在 spawn 之前取得父进程标识。receive 只取匹配的消息，其他消息继续留在邮箱中。¦Capture the parent’s process ID before spawning. receive takes a matching message and leaves unrelated messages in the mailbox.`,
  answers: String.raw`
Enum.sum(a)
[n, price, off] = a↵n * price - off
[h,m] = a↵60*h + m
[n,k] = a↵div(n+k-1,k)
rem(div(hd(a),10),10)
rem(Enum.sum(a),24)
Enum.at(Enum.sort(a), 1)
n = hd(a)↵if n == 0, do: 0, else: 8+3*(n-1)
[x,y] = a↵cond do↵  x > y -> 1↵  x < y -> -1↵  true -> 0↵end
n = hd(a)↵div(n*(n+1),2)
[l,r,k] = a↵div(r,k) - div(l-1,k)
hd(a) |> Integer.digits() |> Enum.sum()
[x,y] = a↵Integer.gcd(x,y)
y = hd(a)↵if rem(y,400)==0 or (rem(y,4)==0 and rem(y,100)!=0), do: 29, else: 28
n = hd(a)↵cond do↵  n < 2 -> 0↵  n < 4 -> 1↵  Enum.any?(2..trunc(:math.sqrt(n)), &(rem(n,&1)==0)) -> 0↵  true -> 1↵end
Enum.max(a) - Enum.min(a)
hi = Enum.max(a)↵Enum.find_index(a, &(&1 == hi))
Enum.zip(a,tl(a)) |> Enum.count(fn {x,y} -> x < y end)
last = Enum.find_index(Enum.reverse(a), &(&1 != 0))↵if last == nil, do: -1, else: length(a)-1-last
Enum.count(a,&(&1 < 0))
a |> Enum.with_index() |> Enum.map(fn {x,i} -> if rem(i,2)==0, do: x, else: -x end) |> Enum.sum()
a |> Enum.scan(0,&+/2) |> Enum.min() |> min(0) |> Kernel.*(-1)
Enum.zip(a,tl(a)) |> Enum.reduce({1,1},fn {x,y},{run,best} ->↵  n = if x < y, do: run+1, else: 1↵  {n,max(n,best)}↵end) |> elem(1)
Enum.zip(a,tl(a)) |> Enum.count(fn {x,y} -> x == y end)
MapSet.size(MapSet.new(a))
a |> Enum.group_by(& &1) |> Map.values() |> Enum.map(&length/1) |> Enum.max()
f = Enum.group_by(a, & &1)↵Enum.find(a,-1,fn x -> length(f[x]) == 1 end)
Enum.at(Enum.sort(a), div(length(a)-1,2))
b = Enum.sort(a)↵Enum.zip(b,tl(b)) |> Enum.map(fn {x,y} -> y-x end) |> Enum.min()
a |> Enum.sort() |> Enum.take(-3) |> Enum.sum()
Enum.reduce(a,{hd(a),0},fn x,{low,best} -> {min(low,x),max(best,x-low)} end) |> elem(1)
Enum.min_by(a, &{abs(&1),&1})
Enum.reduce(a,{%{},0},fn x,{f,count} ->↵  {Map.update(f,x,1,&(&1+1)),count + Map.get(f,-x,0)}↵end) |> elem(1)
a |> Enum.scan(fn x,s -> max(x,x+s) end) |> Enum.max()
b = List.to_tuple(a)↵walk = fn go,i,j,best ->↵  if i >= j do↵    best↵  else↵    x = elem(b,i)↵    y = elem(b,j)↵    v = max(best,(j-i)*min(x,y))↵    if x < y, do: go.(go,i+1,j,v), else: go.(go,i,j-1,v)↵  end↵end↵walk.(walk,0,tuple_size(b)-1,0)
Enum.reduce(a,{0,0},fn x,{prev,best} -> {best,max(best,prev+x)} end) |> elem(1)`,
})
