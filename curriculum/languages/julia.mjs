import { language } from '../language.mjs'
export default language({
  id: 'julia',
  name: 'Julia',
  ext: 'jl',
  group: 'data',
  summary: [
    '通过广播、多重派发和数组视图学习数值编程。',
    'Learn numerical programming with broadcasting, multiple dispatch and array views.',
  ],
  stub: 'return 0',
  template:
    'function solve(a::Vector{Int})\n    §\nend\n\nfor line in eachline()\n    isempty(strip(line)) && continue\n    a = parse.(Int, split(line))\n    println(solve(a))\nend',
  demo: '§',
  lessons: String.raw`
类型与结果¦Inspecting a result type¦x = 5 «+» 2↵println(typeof(x), " ", x)¦Int64 7¦/¦*¦在 64 位环境中观察整数相加后的类型和值。¦Inspect both the type and value of integer addition on a 64-bit host.¦typeof 可以直接查看运行时类型。试着把一个操作数改成 2.0，观察结果如何提升。¦typeof reports the runtime type. Replace one operand with 2.0 and inspect the promoted result.
整数商¦Integer quotients¦println(«div»(17, 5))¦3¦rem¦max¦把十七个样本分成每组五个的满组。¦Divide seventeen samples into complete batches of five.¦div 给出向零截断的整数商。斜杠产生浮点商，rem 保留余数。¦div gives the integer quotient truncated toward zero. A slash gives a floating quotient, while rem retains the remainder.
比较链¦Chained comparisons¦x = 6↵println(2 < x «<=» 6)¦true¦<¦!=¦检测 x 是否落在左开右闭的区间里。¦Check membership in an interval open on the left and closed on the right.¦连续比较让两个端点的条件直接可见。把输入改成 2，确认左端点被排除。¦A comparison chain makes both boundaries visible. Change x to two and verify that the left endpoint is excluded.
推导式与步长¦Comprehensions and stride¦xs = [i^2 for i in 1:«2»:5]↵println(sum(xs))¦35¦1¦3¦仅生成奇数的平方并求和。¦Generate the squares of odd numbers and add them.¦三个部分依次是起点、步长与终点。这里取到 1、3、5，最后一项恰好落在终点上。¦The three parts are start, step and stop. This stride reaches one, three and five, landing exactly on the endpoint.
多重派发¦Multiple dispatch¦label(x::Int) = "whole"↵label(x::Float64) = "real"↵println(label(«3.0»))¦real¦3¦1 + 2¦同一个函数名根据参数类型选择不同方法。¦Choose between methods of the same function using the argument type.¦3 和 3.0 在数值上相等，却对应不同方法。多参数函数还能同时依据多个参数的类型选择实现。¦Three and 3.0 are numerically equal but choose different methods. With more arguments, dispatch can consider several types at once.
广播运算¦Broadcast arithmetic¦a = [1, 2, 3]↵println(sum(a «.^» 2))¦14¦.+¦.*¦把向量中的每一项平方，随后求和。¦Square each element of a vector before summing.¦在运算符前加点让它逐元素执行。连续的点运算可以融合为一次循环，减少中间数组。¦A dotted operator acts element by element. Chained broadcast operations can fuse into one loop to reduce temporary arrays.
按列重排¦Column-major reshape¦m = reshape(1:6, 2, 3)↵println(m[«2, 2»])¦4¦1, 2¦2, 3¦将序列按两行三列重排，从第二列读取第二项。¦Reshape a sequence to two rows and three columns and read the second entry of column two.¦Julia 的数组从 1 编号，按列存储。第一列为 1 和 2，第二列从 3 开始。¦Julia arrays are one-based and column-major. The first column contains one and two. Column two starts with three.
数组视图¦Array views¦a = [2, 4, 6]↵b = «view(a, 2:3)»↵b[1] = 9↵println(a[2])¦9¦a[2:3]¦copy(a)¦通过一段子数组修改原数组，让第二项变成 9。¦Change the second original item to nine through a subarray.¦普通切片通常产生副本。view 和原数组共享存储，所以给 b 的首项赋值会写到 a 的第二项。¦Ordinary slicing generally creates a copy. A view shares storage, so writing its first item updates the second slot of a.
字典的备用值¦Dictionary fallbacks¦d = Dict("east" => 5)↵println(«get»(d, "west", 0))¦0¦haskey¦length¦查询不存在的键时返回零，但不插入新条目。¦Return zero on a missing key without inserting a new entry.¦get 接受字典、键和默认值。get! 会在键缺失时还把默认值写回字典。¦get takes a dictionary, a key and a fallback. get! would also insert the fallback on a miss.
按维度归约¦Reducing along a dimension¦m = [1 2 3; 4 5 6]↵s = sum(m; dims=«1»)↵println(s[1])¦5¦2¦3¦求每一列的和，读取第一列总量。¦Sum down each column and read the first column total.¦沿第一维累加意味着行下标在变化，结果保留一行。改为第二维后得到每行的和。¦Reducing the first dimension varies the row index and leaves a single row. Reducing the second produces row sums instead.
按条件抽取¦Filtering a generator¦xs = 1:6↵println(sum(x for x in xs if «iseven»(x)))¦12¦isodd¦iszero¦在求和内部筛选偶数，无需先创建存放结果的数组。¦Filter even numbers inside a sum without first collecting a result array.¦生成器表达式按需产生数值。iseven 依次保留 2、4、6。把圆括号换成方括号可显式构造数组。¦The generator yields values on demand. iseven selects two, four and six. A bracketed comprehension would materialize the values.
映射归约¦Map and reduce¦a = [-3, 2, -5]↵println(mapreduce(«abs», +, a))¦10¦identity¦abs2¦计算到零的距离总和，每项先转换一次再归约。¦Sum distances from zero, applying a transformation before the reduction.¦mapreduce 组合了逐项转换和归约。abs 返回绝对值，abs2 返回绝对值的平方，二者对应不同的距离度量。¦mapreduce combines a per-item transformation with reduction. abs gives magnitude while abs2 gives squared magnitude, changing the quantity being measured.`,
  answers: String.raw`
sum(a)
a[1] * a[2] - a[3]
60 * a[1] + a[2]
cld(a[1],a[2])
div(a[1],10) % 10
sum(a) % 24
sort(a)[2]
a[1] == 0 ? 0 : 8 + 3 * (a[1]-1)
sign(a[1] - a[2])
div(a[1]*(a[1]+1),2)
div(a[2],a[3]) - div(a[1]-1,a[3])
sum(digits(a[1]))
gcd(a[1],a[2])
y = a[1]↵(y%400 == 0 || (y%4 == 0 && y%100 != 0)) ? 29 : 28
n = a[1]↵Int(n >= 2 && all(d -> n%d != 0, 2:isqrt(n)))
maximum(a)-minimum(a)
argmax(a)-1
count(>(0),diff(a))
something(findlast(!iszero,a),0)-1
count(<(0),a)
sum(a[1:2:end]) - sum(a[2:2:end])
max(0,-minimum(cumsum(a)))
run = best = 1↵for x in diff(a)↵    run = x > 0 ? run+1 : 1↵    best = max(best,run)↵end↵best
count(iszero,diff(a))
length(Set(a))
f = Dict{Int,Int}()↵for x in a↵    f[x] = get(f,x,0)+1↵end↵maximum(values(f))
f = Dict{Int,Int}()↵for x in a↵    f[x] = get(f,x,0)+1↵end↵for x in a↵    f[x] == 1 && return x↵end↵-1
sort(a)[cld(length(a),2)]
minimum(diff(sort(a)))
sum(sort(a)[end-2:end])
maximum(a .- accumulate(min,a))
minimum((abs(x),x) for x in a)[2]
f = Dict{Int,Int}()↵pairs = 0↵for x in a↵    pairs += get(f,-x,0)↵    f[x] = get(f,x,0)+1↵end↵pairs
maximum(accumulate((s,x) -> max(x,s+x),a))
l,r,best = 1,length(a),0↵while l < r↵    best = max(best,(r-l)*min(a[l],a[r]))↵    if a[l] < a[r]↵        l += 1↵    else↵        r -= 1↵    end↵end↵best
prev = best = 0↵for x in a↵    prev,best = best,max(best,prev+x)↵end↵best`,
})
