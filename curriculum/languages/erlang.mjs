import { language } from '../language.mjs'

export default language({
  id: 'erlang',
  name: 'Erlang',
  ext: 'escript',
  group: 'functional',
  summary: [
    '通过模式匹配、递归和消息传递处理数据。',
    'Match patterns, recurse over lists and exchange messages between processes.',
  ],
  stub: String.raw`0`,
  template: String.raw`-mode(compile).

solve(A) ->
    §.

main(_) ->
    case io:get_line("") of
        eof -> ok;
        Line ->
            Numbers = [list_to_integer(X) || X <- string:tokens(Line, " \t\r\n")],
            case Numbers of
                [] -> ok;
                _ -> io:format("~B~n", [solve(Numbers)])
            end,
            main([])
    end.`,
  demo: String.raw`-mode(compile).

main(_) ->
    §.`,
  lessons: String.raw`
用模式取出金额¦Extract a price by pattern¦Item = {tea, 12},↵{tea, «Price»} = Item,↵io:format("~B~n", [Price])¦12¦12¦_¦用二元组的第一个位置核对商品，第二个位置绑定价格。¦Check the product in the first tuple slot and bind the price from the second.¦大写字母开头的是变量，tea 是原子。匹配把 12 绑定到 Price。若把模式中的 tea 改成 milk，匹配会失败。¦Price starts with a capital letter and is a variable. The atom tea must match exactly. Replacing it with milk in the pattern would make the match fail.
整数运算符¦Integer arithmetic¦io:format("~p~n", [17 «div» 5])¦3¦/¦rem¦只关心可以完整分成多少组，每组五份。¦Find the number of complete groups of five.¦div 给出整数商，rem 给出余数。普通斜线产生浮点结果。负数参与运算时，div 向零截断。¦div returns an integer quotient and rem gives the remainder. A slash produces a float. With negative operands, div truncates towards zero.
比较中的类型¦Equality and types¦io:format("~p~n", [3 «=:=» 3.0])¦false¦==¦=/=¦要判断两个数是否既同值又同类型。¦Check that two numbers match in both type and value.¦== 认为整数 3 和浮点数 3.0 的数值相同，=:= 使用精确比较。在函数头中做模式匹配时也会区分这两个数。¦Numeric equality accepts three as an integer or a float. Exact equality distinguishes them. A pattern in a function head also distinguishes these forms.
筛选列表¦Filter a comprehension¦A = [1, 2, 3, 4],↵B = [X*X || X <- A, X rem 2 «=:=» 0],↵io:format("~B~n", [lists:sum(B)])¦20¦=/=¦>=¦只把偶数的平方送入结果列表。¦Include only the squares of even numbers.¦生成器逐个提供 X，条件筛掉 1 和 3，留下的 2、4 分别产生 4 和 16。过滤条件作用在平方前的值上。¦The generator supplies one X at a time. The condition drops one and three. The remaining values produce four and sixteen. Filtering tests the original number.
匿名函数的参数¦Pass a function as a value¦Twice = fun(X) -> X * 2 end,↵Ys = lists:map(«Twice», [2, 3]),↵io:format("~B~n", [lists:sum(Ys)])¦10¦Twice(2)¦twice¦map 需要一个能接收单个元素的函数值。¦Pass map a function that can accept a single element.¦Twice 是函数值，Twice(2) 是调用产生的整数。map 依次调用函数，生成 4、6 的新列表。¦Twice holds a function. Twice(2) calls it and returns a number. map calls the function on each element, building a fresh list of four and six.
列表头和尾¦Split a list into head and tail¦[First «|» Rest] = [9, 2, 4],↵io:format("~B~n", [First - lists:sum(Rest)])¦3¦,¦++¦不论剩余元素有几个，都要把它们绑定为列表。¦Bind all remaining elements as a list, regardless of the tail length.¦竖线把首元素与剩余列表分开。[First, Rest] 则只匹配长度恰好为二的列表，此处会失败。¦The vertical bar separates the head from the remaining list. A comma would describe exactly two elements and fail on this input.
读取二进制字段¦Read a binary field¦Bytes = <<1, 2>>,↵<<N:16/«big»>> = Bytes,↵io:format("~B~n", [N])¦258¦little¦float¦第一个字节代表高八位，第二个代表低八位。¦The first byte contains the high eight bits and the second the low eight.¦大端顺序把 1 放在高位，结果为 1 乘 256 加 2。换用小端时数值变成 513，字节本身没有变化。¦Big-endian decoding gives one times 256 plus two. Little-endian decoding would give 513 from the same two bytes.
归约的参数顺序¦Read a fold callback¦F = fun(Digit, Acc) -> «Acc * 10 + Digit» end,↵io:format("~B~n", [lists:foldl(F, 0, [2, 0, 5])])¦205¦Digit * 10 + Acc¦Digit + Acc¦按输入顺序把三个数字拼成一个整数。¦Accumulate three digits into a number in their original order.¦foldl 先传当前元素，再传累计值。旧累计值先乘十腾出个位，状态依次为 2、20、205。¦foldl passes the current element first and the accumulator second. Multiplying the accumulator by ten opens a place for the next digit. The states are 2, 20 and 205.
映射中新增键¦Add a new map key¦A = #{tea => 2},↵B = A#{milk «=>» 3},↵io:format("~B~n", [map_size(B)])¦2¦:=¦=¦向映射中加入此前不存在的 milk。¦Insert milk as a new key in the map.¦=> 既可以增加键，也可以替换旧值。:= 要求键已经存在。A 不会被修改，新的关联保存在 B 中。¦The arrow inserts or replaces a key. The exact update operator requires an existing key. A remains unchanged and B holds the new association.
指定排序字段¦Sort by a tuple field¦Rows = [{z, 3}, {a, 7}, {b, 1}],↵[{_, N} | _] = lists:keysort(«2», Rows),↵io:format("~B~n", [N])¦1¦1¦0¦按第二个字段里的数字升序排列，再取第一条的数值。¦Order the rows by their numeric second field and read the first score.¦keysort 的位置从 1 开始，且相同键保持原来顺序。改用第一个位置会按原子名称排序。¦keysort numbers fields from one and preserves the order of equal keys. Sorting by field one uses the atom names instead.
具名匿名函数¦A recursive anonymous function¦Sum = fun F([]) -> 0;↵          F([X|Xs]) -> X + «F(Xs)»↵      end,↵io:format("~B~n", [Sum([1, 3, 5])])¦9¦0¦length(Xs)¦处理完首元素后，递归处理剩余列表，直到空表。¦Process the first element and call the function again on the remaining list until empty.¦F 在这个 fun 内部可见，空列表分支提供加法的单位元。每次递归都减少一个元素，所以一定到达空表。¦F is in scope within the fun. The empty case contributes zero. Removing one element at each call guarantees the recursion reaches that case.
选择性接收消息¦Receive a matching message¦self() ! {noise, 2},↵self() ! {data, 7},↵receive {«data», N} -> io:format("~B~n", [N])↵after 0 -> io:format("none~n") end¦7¦noise¦other¦邮箱里先有噪声，再有有效载荷。只取标记为 data 的消息。¦An unrelated message arrives first. Take only the message tagged data.¦receive 按到达顺序寻找匹配项，不符合模式的消息仍在邮箱。after 0 表示没有现成匹配项时立即走超时分支。¦receive scans messages in arrival order and leaves nonmatching messages in the mailbox. With after zero, the timeout branch runs immediately if no current message matches.
`,
  answers: String.raw`
lists:sum(A)
[N, P, D] = A, N*P - D
[H, M] = A, 60*H + M
[N, K] = A, (N + K - 1) div K
(hd(A) div 10) rem 10
lists:sum(A) rem 24
lists:nth(2, lists:sort(A))
case hd(A) of 0 -> 0; W -> 8 + 3*(W-1) end
[X,Y] = A, if X > Y -> 1; X < Y -> -1; true -> 0 end
N = hd(A), N*(N+1) div 2
[L,R,K] = A, R div K - (L-1) div K
lists:sum([D - $0 || D <- integer_to_list(hd(A))])
G = fun F(X,0) -> X; F(X,Y) -> F(Y,X rem Y) end,↵apply(G,A)
Y = hd(A),↵if Y rem 400 =:= 0 -> 29; Y rem 100 =:= 0 -> 28; Y rem 4 =:= 0 -> 29; true -> 28 end
N = hd(A),↵Test = fun F(D) when D*D > N -> 1; F(D) when N rem D =:= 0 -> 0; F(D) -> F(D+1) end,↵if N < 2 -> 0; true -> Test(2) end
lists:max(A) - lists:min(A)
M = lists:max(A), length(lists:takewhile(fun(X) -> X < M end, A))
Pairs = lists:zip(lists:droplast(A), tl(A)),↵length([ok || {X,Y} <- Pairs, Y > X])
{_, Last} = lists:foldl(fun(X,{I,K}) -> {I+1, if X =:= 0 -> K; true -> I end} end, {0,-1}, A), Last
length([X || X <- A, X < 0])
{Sum,_} = lists:foldl(fun(X,{S,D}) -> {S+X*D,-D} end, {0,1}, A), Sum
{_,Low} = lists:foldl(fun(X,{S,M}) -> {S+X,min(M,S+X)} end, {0,0}, A), -Low
Step = fun(X,{P,R,B}) -> K = if X > P -> R+1; true -> 1 end, {X,K,max(K,B)} end,↵{_,_,Best} = lists:foldl(Step,{hd(A),1,1},tl(A)), Best
length([ok || {X,Y} <- lists:zip(lists:droplast(A),tl(A)), X =:= Y])
length(lists:usort(A))
Freq = lists:foldl(fun(X,M) -> M#{X => maps:get(X,M,0)+1} end, #{}, A),↵lists:max(maps:values(Freq))
Freq = lists:foldl(fun(X,M) -> M#{X => maps:get(X,M,0)+1} end, #{}, A),↵case [X || X <- A, maps:get(X,Freq) =:= 1] of [] -> -1; [H|_] -> H end
lists:nth((length(A)+1) div 2,lists:sort(A))
B = lists:sort(A),↵lists:min([Y-X || {X,Y} <- lists:zip(lists:droplast(B), tl(B))])
lists:sum(lists:sublist(lists:reverse(lists:sort(A)),3))
{_,Gain} = lists:foldl(fun(X,{P,B}) -> {min(X,P),max(B,X-P)} end,{hd(A),0},A), Gain
{_,Best} = lists:min([{abs(X),X} || X <- A]), Best
Step = fun(X,{S,M}) -> {S+maps:get(-X,M,0),M#{X => maps:get(X,M,0)+1}} end,↵{Total,_} = lists:foldl(Step,{0,#{}},A), Total
Step = fun(X,{T,B}) -> K = max(X,T+X), {K,max(B,K)} end,↵{_,Best} = lists:foldl(Step,{hd(A),hd(A)},tl(A)), Best
V = list_to_tuple(A),↵Go = fun F(L,R,Best) when L >= R -> Best;↵         F(L,R,Best) ->↵            X = element(L,V), Y = element(R,V),↵            B = max(Best,(R-L)*min(X,Y)),↵            if X < Y -> F(L+1,R,B); true -> F(L,R-1,B) end↵     end,↵Go(1,tuple_size(V),0)
{_,Best} = lists:foldl(fun(X,{P,B}) -> {B,max(B,P+X)} end,{0,0},A), Best
`,
})
