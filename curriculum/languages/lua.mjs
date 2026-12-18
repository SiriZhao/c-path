import { language } from '../language.mjs'
export default language({
  id: 'lua',
  name: 'Lua',
  ext: 'lua',
  group: 'data',
  summary: ['用表、闭包和迭代器组织脚本。', 'Build small programs with tables, closures and iterators.'],
  stub: 'return 0',
  template:
    'local function solve(a)\n    §\nend\n\nfor line in io.lines() do\n    local a = {}\n    for word in line:gmatch("%S+") do\n        a[#a+1] = tonumber(word)\n    end\n    if #a > 0 then print(solve(a)) end\nend',
  demo: '§',
  lessons: String.raw`
连接文本¦Joining text¦local label = "L"↵print(label «..» 3)¦L3¦+¦*¦把关卡前缀和编号拼成一个标签。¦Join a level prefix and its number into a label.¦两个点表示连接字符串，数字在这里会转换成文本。局部变量只在所在代码块中可见。¦Two dots concatenate strings, converting the number to text here. A local variable stays within its block.
向下取整¦Floor division¦print(17 «//» 5)¦3¦/¦%¦每组五人，十七人能分出几个满组？¦How many complete groups of five fit into seventeen people?¦Lua 5.3 的双斜线做向下取整除法。试试负数，观察它和向零截断的区别。¦Lua 5.3 uses double slashes for floor division. Try a negative dividend to see how flooring differs from truncation.
零值的真假¦Truthiness of zero¦local count = «0»↵if count then print("set") else print("missing") end¦set¦nil¦false¦计数为零也代表设置过。选择一个能通过条件的值。¦A count of zero is still present. Pick a value that passes the condition.¦Lua 只把 false 和 nil 视为假。空字符串和数字 0 都会进入第一个分支。¦Only false and nil are falsy in Lua. Both the empty string and zero take the first branch.
数值循环¦Numeric loops¦local s = 0↵for i = 5, 1, «-2» do s = s + i end↵print(s)¦9¦-1¦1¦从 5 倒数到 1，只把奇数加起来。¦Count down from five to one, adding only odd values.¦第三个表达式控制步长，负数表示向下。数值循环允许到达终点，所以最后的 1 也参与计算。¦The third expression gives the step. A negative step counts down. The endpoint is inclusive, so the final one contributes too.
多返回值¦Multiple return values¦local function split(n)↵    return n // 10, n % 10↵end↵local a, b = «split(38)»↵print(a + b)¦11¦split(30)¦split(11)¦把两位数拆成十位和个位，接收两个返回值。¦Collect both return values when splitting a two-digit number.¦赋值列表最后的函数调用可以展开多个结果。把调用再包一层括号只会保留第一个结果。¦A call at the end of an assignment list may supply several results. Extra parentheses around that call would keep only its first result.
序列从一开始¦One-based sequences¦local a = {4, 8, 12}↵print(a[«1»])¦4¦0¦2¦读取表字面量给出的第一个元素。¦Read the first positional field of a table literal.¦连续序列默认从 1 开始。表也允许键 0，但这里没有给它赋值，访问它会得到 nil。¦Positional fields start at one. Zero is a legal key, but it has no entry here and would return nil.
遍历连续段¦Traversing a sequence¦local a = {3, 5, nil, 9}↵local sum = 0↵for _, x in «ipairs»(a) do sum = sum + x end↵print(sum)¦8¦pairs¦next¦只累加从下标 1 开始连续存在的数值。¦Add only the uninterrupted run of values starting at index one.¦ipairs 在第一个缺失位置停止。pairs 可以访问后面的键，遍历顺序则没有保证。¦ipairs stops at the first absent index. pairs can reach keys beyond the gap and makes no ordering guarantee.
字段与键¦Fields and keys¦local t = {name = "key", key = 7}↵local name = "key"↵print(t[«name»])¦7¦"name"¦1¦变量里保存着要查询的字段名，按变量的值读取。¦Look up the field whose name is stored in a variable.¦t.name 等价于用字符串 name 作键。方括号允许求值，所以 t[name] 读取的是 key 对应的值。¦Dot notation uses the literal field name. Brackets evaluate the expression, so t[name] looks up the field called key.
模式提取¦Capturing patterns¦local s = "box:42"↵print(s:match("«%d+»"))¦42¦%a+¦%d¦从标签里提取完整的连续数字部分。¦Extract the entire run of digits inside the label.¦百分号加 d 匹配一个数字，加号让它连续匹配一次或多次。没有匹配时可以用条件分支处理 nil。¦The pattern %d matches a digit. The plus repeats it one or more times. Handle nil when the string has no match.
闭包共享状态¦Closure state¦local function counter()↵    local n = 0↵    return function() n = n + 1; return n end↵end↵local f = counter()↵f()↵print(«f()»)¦2¦counter()()¦0¦第一次调用已把计数器推到 1，再次使用同一个计数器。¦The first call advanced a counter to one. Use that same counter again.¦闭包持续引用创建它的局部变量。重新调用 counter 会创建独立的 n，首次调用总是从 1 开始。¦The closure retains its enclosing local variable. A fresh counter call creates a new n whose first increment gives one.
元表的默认值¦Metatable defaults¦local defaults = {port = 80}↵local config = setmetatable({}, {«__index» = defaults})↵print(config.port)¦80¦__newindex¦__len¦配置中缺失的字段应该从默认表中读取。¦Read missing configuration fields from a table of defaults.¦原表缺少键时会检查元表的 __index。若原表已经设置了 port，它自己的值优先。¦A missing key triggers the metatable’s __index. A port value stored on the original table takes precedence.
协程暂停与恢复¦Suspending a coroutine¦local co = coroutine.create(function()↵    coroutine.yield(3)↵    return 7↵end)↵coroutine.resume(co)↵local ok, x = coroutine.«resume»(co)↵print(x)¦7¦status¦running¦第一次恢复执行停在 yield，第二次要取得函数的最终结果。¦The first resume stops at yield. Resume once more to collect the final result.¦resume 的第一个返回值表示调用是否成功，其余值来自 yield 或 return。结束后的协程不能再继续。¦The first resume result signals success. Remaining values come from yield or return. A completed coroutine cannot be resumed again.`,
  answers: String.raw`
return a[1] + a[2]
return a[1] * a[2] - a[3]
return 60 * a[1] + a[2]
return (a[1] + a[2] - 1) // a[2]
return a[1] // 10 % 10
return (a[1] + a[2]) % 24
table.sort(a)↵return a[2]
return a[1] == 0 and 0 or 8 + 3 * (a[1]-1)
if a[1] == a[2] then return 0 end↵return a[1] < a[2] and -1 or 1
return a[1] * (a[1]+1) // 2
return a[2] // a[3] - (a[1]-1) // a[3]
local n, s = a[1], 0↵while n > 0 do s = s + n%10; n = n//10 end↵return s
local x,y = a[1],a[2]↵while y ~= 0 do x,y = y,x%y end↵return x
local y = a[1]↵return (y%400 == 0 or (y%4 == 0 and y%100 ~= 0)) and 29 or 28
local n = a[1]↵if n < 2 then return 0 end↵for d = 2, math.floor(math.sqrt(n)) do if n%d == 0 then return 0 end end↵return 1
return math.max(table.unpack(a)) - math.min(table.unpack(a))
local best = 1↵for i = 2,#a do if a[i] > a[best] then best = i end end↵return best - 1
local count = 0↵for i = 2,#a do if a[i] > a[i-1] then count = count+1 end end↵return count
for i = #a,1,-1 do if a[i] ~= 0 then return i-1 end end↵return -1
local count = 0↵for _,x in ipairs(a) do if x < 0 then count = count+1 end end↵return count
local s,sign = 0,1↵for _,x in ipairs(a) do s = s + sign*x; sign = -sign end↵return s
local s,need = 0,0↵for _,x in ipairs(a) do s = s+x; need = math.max(need,-s) end↵return need
local run,best = 1,1↵for i = 2,#a do↵    run = a[i] > a[i-1] and run+1 or 1↵    best = math.max(best,run)↵end↵return best
local count = 0↵for i = 2,#a do if a[i] == a[i-1] then count = count+1 end end↵return count
local seen,n = {},0↵for _,x in ipairs(a) do↵    if not seen[x] then seen[x] = true; n = n+1 end↵end↵return n
local f,best = {},0↵for _,x in ipairs(a) do f[x] = (f[x] or 0)+1; best = math.max(best,f[x]) end↵return best
local f = {}↵for _,x in ipairs(a) do f[x] = (f[x] or 0)+1 end↵for _,x in ipairs(a) do if f[x] == 1 then return x end end↵return -1
table.sort(a)↵return a[(#a+1)//2]
table.sort(a)↵local best = a[2]-a[1]↵for i = 3,#a do best = math.min(best,a[i]-a[i-1]) end↵return best
table.sort(a)↵return a[#a]+a[#a-1]+a[#a-2]
local low,best = a[1],0↵for _,x in ipairs(a) do best = math.max(best,x-low); low = math.min(low,x) end↵return best
local best = a[1]↵for _,x in ipairs(a) do↵    if math.abs(x) < math.abs(best) or (math.abs(x) == math.abs(best) and x < best) then best = x end↵end↵return best
local pairs,f = 0,{}↵for _,x in ipairs(a) do↵    pairs = pairs + (f[-x] or 0)↵    f[x] = (f[x] or 0)+1↵end↵return pairs
local tail,best = a[1],a[1]↵for i = 2,#a do tail = math.max(a[i], tail+a[i]); best = math.max(best,tail) end↵return best
local i,j,best = 1,#a,0↵while i < j do↵    best = math.max(best,(j-i)*math.min(a[i],a[j]))↵    if a[i] < a[j] then i=i+1 else j=j-1 end↵end↵return best
local prev,best = 0,0↵for _,x in ipairs(a) do prev,best = best,math.max(best,prev+x) end↵return best`,
})
