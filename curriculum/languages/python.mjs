import { language } from '../language.mjs'
export default language({
  id: 'python',
  name: 'Python',
  ext: 'py',
  group: 'data',
  summary: [
    '用列表、切片和字典整理数据，写出清楚的迭代逻辑。',
    'Work through slices, dictionaries and iteration with small data sets.',
  ],
  template: String.raw`import sys

def solve(a):
    §

for line in sys.stdin:
    if line.strip():
        print(solve(list(map(int, line.split()))))`,
  stub: 'return 0',
  lessons: String.raw`
拆开一行数据¦Unpack a line¦x, y = map(int, "7 5".«split»())↵print(x + y)¦12¦strip¦upper¦空格隔开的两段文本要分别转成整数。先看传给 map 的序列是什么。¦Convert each word to an integer. First work out what sequence map should receive.¦split() 没有参数时会合并连续空白，map 逐项调用 int。赋值时迭代器正好交出两个值。把空格换成三个再试。¦With no argument, split groups runs of whitespace. Unpacking pulls two integers from map. Try three spaces between the numbers, then add a third number.
向下取整¦Floor division¦print(-7 «//» 3)¦-3¦%¦/¦把 −7 分成若干份，每份为 3，余数必须介于 0 和 2 之间。¦Split −7 into groups of three with a remainder between zero and two.¦Python 的整除向负无穷取整。−7 等于 (−3) × 3 + 2，所以商为 −3，余数为 2。把运算符换成 % 验证余数。¦Floor division rounds down. Since −7 equals (−3) × 3 + 2, the quotient is −3 and the remainder is 2. Try % to see the remainder.
空值也有含义¦Fallbacks and zero¦score = 0↵print(9 if score «is None» else score)¦0¦== 0¦is not None¦成绩为 0 时应保留原值。只在没有成绩时才用 9 代替。¦A score of zero is valid. Use 9 only if the score is missing.¦条件表达式只计算选中的分支。用 is None 明确判断缺失，写 score or 9 会误伤零分。试着把 0 换成 None。¦Only the chosen branch runs. Checking identity with None preserves zero, whereas score or 9 would discard it. Set score to None for a second test.
区间的右端¦Where range stops¦print(sum(range(1, «6», 2)))¦9¦5¦3¦从 1 开始每次加 2，取三个数。右端点本身不会进入序列。¦Start at one and take three steps of size two, counting the starting value. The stop value is excluded.¦range(1, 6, 2) 依次产生 1、3、5。若终点是 5，循环会在产生 5 之前停止。用 list 展开就能看到实际元素。¦The values are 1, 3 and 5. A stop of 5 would exclude the last one. Wrap the range in list to inspect the exact sequence.
默认参数的寿命¦When defaults are shared¦def add(x, bag=«None»):↵    if bag is None:↵        bag = []↵    bag.append(x)↵    return len(bag)↵add(7)↵print(add(8))¦1¦[]¦[0]¦希望两次不传袋子时，各自得到一只新袋子。¦Two calls without a bag should receive fresh, independent lists.¦默认表达式在定义函数时求值一次。让 None 代表未提供参数，并在函数体内建表，第二次调用就看不到第一次添加的 7。¦Default expressions run once when the function is defined. Use None as a sentinel and allocate inside the function. Otherwise the second call also sees the first 7.
列表别名¦Aliasing a list¦a = [2, 4]↵b = «a[:]»↵b.append(8)↵print(len(a))¦2¦a¦(a)¦需要一份外层独立的列表，往 b 末尾追加元素时 a 的长度应保持不变。¦Appending to b should leave the length of a unchanged. Make an independent outer list.¦赋值只会多一个名字。完整切片复制外层列表，其内部若还有可变对象，仍会共享。用 a = [[2]] 和 b[0].append(4) 测试这层区别。¦Assignment creates another name for the same list. A full slice copies the outer list. Try a = [[2]] and b[0].append(4) to see which inner object is still shared.
反向切片¦Stepping backwards¦s = "abcdef"↵print(s[5:0:«-2»])¦fdb¦2¦-1¦从下标 5 向左跳，每次隔一个字符。终点 0 不取。¦Start at index 5 and move left, skipping every other character. Exclude index 0.¦起点和终点决定边界，步长决定方向。下标依次是 5、3、1。正步长从 5 走不到更小的界限，会得到空串。¦Start and stop define the bounds. The step sets the direction. Indices 5, 3 and 1 give fdb. A positive step would yield an empty slice here.
把相邻项配对¦Pair neighbours with zip¦a = [1, 4, 9]↵print(sum(y - x for x, y in zip(a, «a[1:]»)))¦8¦a¦a[:-1]¦让第二个序列领先第一个序列一项，再计算相邻差。¦Make the second sequence start one item ahead of the first, then sum the differences.¦zip 在较短序列耗尽时结束，形成 (1,4) 和 (4,9)。中间的 4 一加一减抵消。试加第四项，观察总和只与首尾有关。¦zip stops with the shorter input, yielding (1,4) and (4,9). The middle value cancels. Append a fourth value and see how the total depends only on the endpoints.
缺失键的初值¦Counting missing keys¦d = {}↵for ch in "level":↵    d[ch] = d.get(ch, «0») + 1↵print(d["e"])¦2¦1¦-1¦新字符还没有出现过。先确定第一次加一前应该读到的次数。¦What count should a new character have before the first increment?¦get 在键不存在时返回给定的默认值，本身不插入键。赋值才写入新次数。用 d.get("x", 0) 后再打印字典检查这一点。¦get supplies a fallback without inserting it. The assignment stores the updated count. Call d.get("x", 0) and inspect the dictionary afterwards.
多个排序条件¦Sorting with compound keys¦rows = [(3, 8), (1, 8), (2, 6)]↵print(sorted(rows, key=lambda p: «(-p[1], p[0])»)[0][0])¦1¦p[1]¦-p[1]¦先按分数从高到低，再按编号从小到大。只用分数时原顺序会打破平局。¦Rank by descending score and then ascending ID. A score-only key would preserve the original order on ties.¦元组按字典序比较。负号让高分排在前面，第二项让编号 1 在同分的 3 之前。若对整个元组使用 reverse，编号也会倒序。¦Tuple comparison is lexicographic. Negating the score brings higher scores first. The second component puts ID 1 before 3. Reversing the whole tuple would reverse the ID tie-break too.
惰性迭代器¦Consuming a generator¦g = (x*x for x in range(4))↵next(g)↵print(«sum»(g))¦14¦max¦min¦next 已经取走了第一个值。剩下的是三个平方数。¦One call to next has consumed the first value. Three squares remain.¦生成器按需计算，sum 消费 1、4、9 后迭代器耗尽。紧接着再写一次 print(sum(g)) 会看到 0。若要重复遍历，可以先存成列表。¦A generator computes on demand. After sum consumes 1, 4 and 9, a second sum returns zero. Materialize a list first when you need several passes.
缓存重叠子问题¦Memoizing overlapping calls¦from functools import lru_cache↵@lru_cache(None)↵def f(n):↵    return n if n < 2 else f(n-1) «+» f(n-2)↵print(f(8))¦21¦-¦*¦已知第 0 和第 1 项为 0、1，每个新值由前两项相加得到。¦Start with zero and one. Each new term combines the preceding two by addition.¦缓存以参数为键，同一个 n 的函数体只需执行一次。f(8) 只计算 0 到 8 这九个状态。加上 print(f.cache_info()) 查看命中数，再想想如何改为只存两项。¦The cache keys results by argument. Only nine states, 0 through 8, need evaluation. Print f.cache_info() to inspect hits, then see if two rolling values would suffice.`,
  answers: String.raw`
return sum(a)
return a[0] * a[1] - a[2]
return 60 * a[0] + a[1]
n, k = a↵return (n + k - 1) // k
return a[0] // 10 % 10
return sum(a) % 24
return sum(a) - min(a) - max(a)
n = a[0]↵return 8 + 3 * (n - 1) if n else 0
x, y = a↵return (x > y) - (x < y)
n = a[0]↵return n * (n + 1) // 2
l, r, k = a↵return r // k - (l - 1) // k
return sum(map(int, str(a[0])))
x, y = a↵while y:↵    x, y = y, x % y↵return x
y = a[0]↵return 29 if y % 400 == 0 or (y % 4 == 0 and y % 100 != 0) else 28
from math import isqrt↵n = a[0]↵return int(n > 1 and all(n % d for d in range(2, isqrt(n) + 1)))
return max(a) - min(a)
return a.index(max(a))
return sum(x < y for x, y in zip(a, a[1:]))
return next((i for i in reversed(range(len(a))) if a[i]), -1)
return sum(x < 0 for x in a)
return sum(a[::2]) - sum(a[1::2])
balance = need = 0↵for x in a:↵    balance += x↵    need = max(need, -balance)↵return need
best = length = 1↵for x, y in zip(a, a[1:]):↵    length = length + 1 if x < y else 1↵    best = max(best, length)↵return best
return sum(x == y for x, y in zip(a, a[1:]))
return len(set(a))
from collections import Counter↵return max(Counter(a).values())
from collections import Counter↵count = Counter(a)↵return next((x for x in a if count[x] == 1), -1)
return sorted(a)[(len(a) - 1) // 2]
b = sorted(a)↵return min(y - x for x, y in zip(b, b[1:]))
return sum(sorted(a)[-3:])
low, best = a[0], 0↵for x in a:↵    best = max(best, x - low)↵    low = min(low, x)↵return best
return min(a, key=lambda x: (abs(x), x))
seen = {}↵pairs = 0↵for x in a:↵    pairs += seen.get(-x, 0)↵    seen[x] = seen.get(x, 0) + 1↵return pairs
best = end = a[0]↵for x in a[1:]:↵    end = max(x, end + x)↵    best = max(best, end)↵return best
left, right, best = 0, len(a) - 1, 0↵while left < right:↵    best = max(best, (right - left) * min(a[left], a[right]))↵    if a[left] < a[right]:↵        left += 1↵    else:↵        right -= 1↵return best
prev = best = 0↵for pay in a:↵    prev, best = best, max(best, prev + pay)↵return best`,
})
