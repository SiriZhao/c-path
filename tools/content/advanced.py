"""Build original exercises using independent Python oracles, never a C binary.

Run with --check to detect drift between the checked-in bank and these sources.
Input encoders append the final newline. Oracles must retain significant spaces.
"""
from __future__ import annotations

import argparse
import re
from fractions import Fraction
from math import comb
from itertools import combinations, groupby
import hashlib
import json
from pathlib import Path
from textwrap import dedent, indent

ROOT = Path(__file__).resolve().parents[2]
BANK = ROOT / "src/data/originals-advanced.json"
ARRAY, MATRIX, TEXT = "一维数组", "矩阵与查找", "字符串"
POINTER, RECORD, PROJECT = "指针与内存", "结构体与枚举", "综合实践"
BASIC, MID, HARD = "基础", "进阶", "挑战"
ITEMS = []


def program(body, helper="", includes=""):
    headers = "".join(f"#include <{name}.h>\n" for name in ["stdio", *includes.split()])
    definitions = dedent(helper).strip() + "\n\n" if helper else ""
    main = indent(dedent(body).strip(), "    ")
    return f"{headers}\n{definitions}int main(void) {{\n{main}\n    return 0;\n}}\n"


def question(key, title, chapter, level, topics, task, bounds, stdin, stdout,
             teaching, body, examples, *, helper="", includes="", setup="",
             path="src/data/originals-advanced.json"):
    *hints, explanation = teaching.split("|")
    assert len(hints) == 3 and all(hints) and explanation, key
    solution = program(body, helper, includes)
    starter = program((setup + "\n" if setup else "") + "/* " + title + " */", includes=includes)
    cases = [
        dict(id=f"case-{i}", input=s + "\n", expectedOutput=str(t) + "\n")
        for i, (s, t) in enumerate(examples, 1)
    ]
    assert len(set(c["input"] for c in cases)) == len(cases) >= 5, key
    assert len(set(c["expectedOutput"] for c in cases)) >= 2, key
    return dict(
        id="orig-" + key, title=title, chapter=chapter, difficulty=level,
        topics=topics.split(), statement=task, constraints=bounds, inputFormat=stdin,
        outputFormat=stdout, hints=hints, explanation=explanation,
        starterCode=starter, referenceSolution=solution, testCases=cases,
        examples=[dict(input=c["input"], output=c["expectedOutput"]) for c in cases[:2]],
        source="C·Path Originals / 原创练习", sourceKind="original",
        author="C·Path maintainers", reviewStatus="reviewed",
        contentStatus="ready-for-local-judge", testVersion="1.0.0",
        provenance=dict(path=path, sha256=hashlib.sha256(solution.encode("utf8")).hexdigest(),
                        readmeScore="", contentStatus="C·Path authored content"),
    )


def add(*args, **kwargs):
    ITEMS.append(question(*args, **kwargs))


def row(values):
    return " ".join(map(str, values))


def lines(values):
    return "\n".join(map(str, values))


def table(rows):
    return lines(map(row, rows))


def sequence(a):
    return f"{len(a)}\n{row(a)}"


def matrix(a):
    return f"{len(a)} {len(a[0])}\n{table(a)}"


def yes(condition):
    return "yes" if condition else "no"


def cases(data, oracle, encode=str):
    return [(encode(d), oracle(d)) for d in data]


A_IN = "第一行一个整数 n，第二行 n 个整数，以空格分隔。"
A_BOUNDS = "1 ≤ n ≤ 100，元素绝对值不超过 1000。"
A_OUT = "输出一行整数，相邻两项以一个空格分隔。"
CHECK = '成立输出 yes，否则输出 no。'
READ = r"""int n, a[100];
if (scanf("%d", &n) != 1 || n < 1 || n > 100) return 1;
for (int i = 0; i < n; ++i) {
    if (scanf("%d", &a[i]) != 1) return 1;
}
"""
PRINT = r"""for (int i = 0; i < n; ++i) {
    printf("%d%c", a[i], i == n - 1 ? '\n' : ' ');
}"""
LINE = r"""char s[102];
if (!fgets(s, sizeof s, stdin)) return 1;
int n = 0;
while (s[n] && s[n] != '\n') ++n;
s[n] = '\0';
"""
M_READ = r"""int n, m, a[10][10];
if (scanf("%d%d", &n, &m) != 2 || n < 1 || n > 10 || m < 1 || m > 10) return 1;
for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
        if (scanf("%d", &a[i][j]) != 1) return 1;
    }
}
"""

# One-dimensional arrays. Keep the two first cases short enough to trace by hand.
def vector(key, title, topics, task, out, lesson, code, inputs, oracle,
           level=MID, bounds=A_BOUNDS, **kwargs):
    add(key, title, ARRAY, level, "数组 " + topics, task, bounds, A_IN, out,
        lesson, READ + code, cases(inputs, oracle, sequence), setup=READ, **kwargs)


vector("daily-change", "相邻两天的温差", "差分 下标",
       "依次记录了 n 天的气温。按时间顺序输出从第二天起每天比前一天高多少，降温记为负值。",
       "输出 n−1 个变化量，中间用空格分隔。",
       "第一天没有前一天。|从下标 1 开始向前看一格。|用今天减昨天，检查降温时符号是否正确。|两次相邻读数产生一个差值，n 个读数共有 n−1 个间隔。温度本身可以为负，不要对差取绝对值。",
       r"""for (int i = 1; i < n; ++i) {
    printf("%d%c", a[i] - a[i - 1], i == n - 1 ? '\n' : ' ');
}""",
       [[2, 5, 1], [-3, -3], [0, -4, -3, 3], [1000, -1000], list(range(100))],
       lambda a: row(y-x for x, y in zip(a, a[1:])), BASIC, "2 ≤ n ≤ 100，气温绝对值不超过 1000。")

vector("running-balance", "流水账余额", "前缀和 累加",
       "账户初始余额为 0，存入为正、支出为负。输出每笔交易结束后的余额，允许欠款。",
       A_OUT, "想象只处理了第一笔交易。|每次把本笔变动量加到上一笔的余额。|在循环内部输出更新后的数值。|第 i 笔交易后的余额就是前 i 笔变动量的和。保持一个累计值，可以避免每次从头求和。",
       r"""long balance = 0;
for (int i = 0; i < n; ++i) {
    balance += a[i];
    printf("%ld%c", balance, i == n - 1 ? '\n' : ' ');
}""",
       [[8, -3, -6], [-5], [0, 0, 7], [-1, 1, -1, 1], [1000]*100, [-1000]*100],
       lambda a: row(sum(a[:i]) for i in range(1, len(a)+1)), BASIC)

vector("count-peaks", "山路上的峰顶", "邻居 边界",
       "沿途采样的某个高度严格大于左右两邻时，记作一个峰顶。首尾都不计，统计峰顶总数。",
       "输出峰顶个数。",
       "至少三个点才可能有峰顶。|同时比较当前点和左右两侧。|让 i 从 1 开始，并确保 i+1 小于 n。|相邻等高的两个点都不是峰顶。把下标限制在中间区域，只有一两个采样点时循环自然跳过。",
       r"""int peaks = 0;
for (int i = 1; i + 1 < n; ++i) {
    if (a[i - 1] < a[i] && a[i] > a[i + 1]) ++peaks;
}
printf("%d\n", peaks);""",
       [[1, 2, 1, 3, 0], [1, 2, 2, 1], [5], [-1, -2], [-4, -3, -4], [4, 3, 2, 1]],
       lambda a: sum(x < y > z for x, y, z in zip(a, a[1:], a[2:])), BASIC)

vector("even-split", "平衡分组的位置", "前缀和 查找",
       "在相邻两项之间切一刀，使非空的左右两段元素和相等。若有多个位置，取最左边的切法。",
       "输出左段元素个数，无法切分输出 -1。",
       "先求总和，再移动分割点。|右段之和等于总和减去左段之和。|左段最多包含 n−1 项，找到相等的一刻即可结束。|维护前缀和可以在移动切口时避免重复求和。即使总和是零，也必须检查两段都非空。",
       r"""long total = 0, left = 0;
for (int i = 0; i < n; ++i) total += a[i];
for (int cut = 1; cut < n; ++cut) {
    left += a[cut - 1];
    if (left == total - left) {
        printf("%d\n", cut);
        return 0;
    }
}
puts("-1");""",
       [[1, 2, 3], [1, 2], [0], [0, 0, 0], [-2, -1, 1, -2], [1000]*100, [2, -2]],
       lambda a: next((i for i in range(1, len(a)) if sum(a[:i]) == sum(a[i:])), -1))

vector("above-mean", "超过班级均分", "整数比较 平均数",
       "求严格高于整组算术平均值的分数个数，比较时不对均值取整或舍入。",
       "输出高于平均值的人数。",
       "需要先知道总分，才方便逐个判断。|把分数与总分除以人数作比较。|人数为正，可以把两边同时乘人数。|用分数乘人数与总分比较，就能精确处理非整数平均值。先读入数组再遍历两次即可。",
       r"""int total = 0, count = 0;
for (int i = 0; i < n; ++i) total += a[i];
for (int i = 0; i < n; ++i) {
    if (a[i] * n > total) ++count;
}
printf("%d\n", count);""",
       [[98, 99, 99], [90, 90], [0, 50, 100], [100], [0]+[100]*99, [12, 33, 57, 60]],
       lambda a: sum(x > sum(a)/len(a) for x in a), BASIC, "1 ≤ n ≤ 100，分数均为 0 到 100 的整数。")

vector("count-runs", "连续色块的数量", "相邻比较 分段",
       "每个整数是一块砖的颜色编号。相邻且颜色相同的砖组成一个连续色块，求色块数量。",
       "输出色块数量。",
       "第一块砖就能形成一个色块。|每次跨过颜色变化的位置就进入新色块。|从下标 1 开始比较当前值和前一个值。|颜色在中断后再次出现要另算一段。总段数等于相邻颜色变化次数加 1。",
       r"""int blocks = 1;
for (int i = 1; i < n; ++i) {
    if (a[i] != a[i - 1]) ++blocks;
}
printf("%d\n", blocks);""",
       [[1, 1, 2, 1], [0], [4]*100, [-1, 1]*50, [2, 1, 1, 0, 0, 3]],
       lambda a: len([k for k, g in groupby(a)]), BASIC)

vector("longest-rise", "连续上涨的最长天数", "连续子段 状态更新",
       "找出最长的连续区间，使区间中后一天的读数总是严格大于前一天。长度按天数计算，单独一天也算。",
       "输出最长天数。",
       "每个新读数既可能延长一段，也可能成为新起点。|若没有严格上涨，把当前长度重置为 1。|每处理一天就和历史最长值比较。|用两个变量分别记住以今天结尾的上涨长度和全局最大长度。相等也会使连续上涨中断。",
       r"""int length = 1, best = 1;
for (int i = 1; i < n; ++i) {
    length = a[i] > a[i - 1] ? length + 1 : 1;
    if (length > best) best = length;
}
printf("%d\n", best);""",
       [[1, 4, 2, 3, 5], [5, 5, 5], [4], [1, 2, 3, 0], [-5, -5, -1], list(range(100))],
       lambda a: max(j-i for i in range(len(a)) for j in range(i+1, len(a)+1)
                     if all(a[k-1] < a[k] for k in range(i+1, j))))

vector("second-distinct", "第二大的不同数值", "去重 极值",
       "同一个数值即使多次出现也只占一个名次。找出从大到小排第二的数值。",
       "输出第二大值，只有一种数值时输出 none。",
       "先找第一名，再排除与它相等的所有元素。|在剩下的元素中找最大值。|用单独的标志记录是否出现过合格的候选。|两遍扫描可以把并列处理得很清楚。第二遍只让小于最大值的数参加比较，因此全为负数也能正常排名。",
       r"""int high = a[0], found = 0, second = 0;
for (int i = 1; i < n; ++i) {
    if (a[i] > high) high = a[i];
}
for (int i = 0; i < n; ++i) {
    if (a[i] < high && (!found || a[i] > second)) {
        second = a[i];
        found = 1;
    }
}
if (found) printf("%d\n", second);
else puts("none");""",
       [[8, 1, 8, 6], [-7, -2, -3], [0], [9, 9], [1000, -1000], [0, 9, 5, 6, 7]],
       lambda a: sorted(set(a))[-2] if len(set(a)) > 1 else "none")

vector("modal-face", "骰子点数众数", "频次表 并列",
       "给出投掷骰子的记录，找出出现次数最多的点数。若并列，选较小的点数。",
       "输出点数和出现次数，用一个空格分隔。",
       "骰子一共只有六种点数。|用点数本身当频次数组的下标，0 号位置闲置。|按点数递增扫描频次，只在次数严格更多时更新。|先统计后选取能正确处理并列。若边读边更新，先达到最高频次的点数可能更大。",
       r"""int count[7] = {0};
for (int i = 0; i < n; ++i) {
    if (a[i] < 1 || a[i] > 6) return 1;
    ++count[a[i]];
}
int best = 1;
for (int face = 2; face <= 6; ++face) {
    if (count[face] > count[best]) best = face;
}
printf("%d %d\n", best, count[best]);""",
       [[2, 2, 4], [6, 6, 1, 1], [5], [3]*100, [6, 5, 4, 3, 2, 1], [3, 6, 6, 6, 3]],
       lambda a: row(max(((x, a.count(x)) for x in set(a)), key=lambda p: (p[1], -p[0]))),
       bounds="1 ≤ n ≤ 100，每个点数在 1 到 6 之间。")

vector("pair-inversions", "数一数逆序对", "双重循环 下标",
       "若较早出现的数严格大于较晚出现的数，这两个位置就构成一个逆序对。统计所有逆序对。",
       "输出逆序对的总数。",
       "每一对都可以由两个下标表示。|固定左边的位置，只看它右边的元素。|让第二层从 i+1 开始，相同值不计。|两层循环枚举所有 i 小于 j 的位置对。n 为 100 时最多比较 4950 次，每对恰好一次。",
       r"""int pairs = 0;
for (int i = 0; i < n; ++i) {
    for (int j = i + 1; j < n; ++j) {
        if (a[i] > a[j]) ++pairs;
    }
}
printf("%d\n", pairs);""",
       [[3, 1, 2], [1, 2, 3], [1], [2, 2, 1], [-1, -2, 0, -3], list(range(100, 0, -1))],
       lambda a: sum(x > y for x, y in combinations(a, 2)))



vector("stable-unique", "保留首次签到", "去重 嵌套循环",
       "同一个编号可能多次签到。去掉每个编号后续的记录，按第一次签到的顺序输出。",
       A_OUT, "对每个编号只看更早的记录。|若前面已经出现同样的编号，就跳过本次。|用已输出的数量判断是否先写一个空格。|扫描到某个编号时，前面找不到相同值就说明这是首次出现。去重时没有排序，原有顺序得以保留。",
       r"""int written = 0;
for (int i = 0; i < n; ++i) {
    int seen = 0;
    for (int j = 0; j < i; ++j) {
        if (a[j] == a[i]) seen = 1;
    }
    if (!seen) {
        if (written) putchar(' ');
        printf("%d", a[i]);
        ++written;
    }
}
putchar('\n');""",
       [[4, 1, 4, 0, 1], [2, 2], [17], [8, 7, 6], [0, 0, 9, 0, 9, 6], [1000]*100],
       lambda a: row(dict.fromkeys(a)), bounds="1 ≤ n ≤ 100，编号为 0 到 1000 的整数。")

vector("compact-zero", "把空位移到末尾", "原地操作 双指针",
       "用 0 表示空位。把所有非零元素移到前方，保持相对次序，剩余位置补 0，尝试只使用原数组。",
       A_OUT, "分别记录正在读的位置和下一次写的位置。|读到非零元素才写，并前进写下标。|读完后把未填的尾部全部写成 0。|写下标始终不大于读下标，因此向前压缩不会破坏尚未读取的元素。最后补零可以清除残留的旧值。",
       r"""int write = 0;
for (int i = 0; i < n; ++i) {
    if (a[i]) a[write++] = a[i];
}
while (write < n) a[write++] = 0;
""" + PRINT,
       [[0, -1, 0, 3], [7], [0], [0]*100, [2, 3, -1], [1, 0, 2, 0, 0, 2]],
       lambda a: row(sorted(a, key=lambda x: x == 0)))

vector("insert-last", "把末项插回有序区", "插入排序 移位",
       "前 n−1 项已从小到大排列。将最后一项插到合适的位置，使整个序列非递减。",
       A_OUT, "先保存待插入的值。|从右向左，把大于它的数向右移一格。|检查下标大于 0 后再访问左边邻居。|每次右移都会在左侧留下一个可用位置，直到遇到不大于待插入值的元素或到达开头。这是插入排序的一轮。",
       r"""int value = a[n - 1], at = n - 1;
while (at > 0 && a[at - 1] > value) {
    a[at] = a[at - 1];
    --at;
}
a[at] = value;
""" + PRINT,
       [[1, 3, 5, 2], [2, 4, -1], [5], [0, 0, 0], [-5, 3, 5], [*range(99), -1000]],
       lambda a: row(sorted(a)))

vector("best-window", "最忙的连续三小时", "滑动窗口 区间和",
       "每个数是一小时内的订单量。找到总量最大的连续三小时，若并列选开始最早的一段。",
       "按顺序输出开始的小时编号（从 1 数）和三小时总量，中间用空格分隔。",
       "先算第一组三小时的总量。|向右移动时只需减一项、加一项。|新加入下标为 i 时，窗口起点的下标是 i−2。|滑动窗口每次移出最早的一小时，再加入新一小时。只在严格更大时替换记录，就能保留最早的最佳时间。",
       r"""int sum = a[0] + a[1] + a[2], best = sum, start = 0;
for (int i = 3; i < n; ++i) {
    sum += a[i] - a[i - 3];
    if (sum > best) {
        best = sum;
        start = i - 2;
    }
}
printf("%d %d\n", start + 1, best);""",
       [[1, 4, 3, 7, 1], [1, 2, 3], [9, 0, 0, 9], [0]*100, [1, 2, 3, 4, 5], [1000, 1000, 1000, 8]],
       lambda a: row(max(((i+1, sum(a[i:i+3])) for i in range(len(a)-2)), key=lambda p: p[1])),
       bounds="3 ≤ n ≤ 100，每小时订单量在 0 到 1000 之间。")

vector("max-subarray", "最大连续净收益", "动态规划 连续子段",
       "从每日净收益中选出连续且至少一天的一段，使这段时间的总收益最大。允许所有天都亏损。",
       "输出可获得的最大总收益。",
       "先思考必须在今天结束时的最佳收益。|以昨天结尾的最佳连续片段如果为负，就从今天重新开始。|全局答案先取第一天，不能默认为 0。|记录以当前日结尾的最佳区间和，再与历史最佳比较。只有以昨天结尾的最佳连续和为负，才需要丢弃前一段。例如 10、-1、2 中，前两天之和仍有 9，不能因为第二天亏损就从第三天重算。全负时仍会选出亏损最少的一天。",
       r"""long ending = a[0], best = a[0];
for (int i = 1; i < n; ++i) {
    ending = (ending > 0 ? ending : 0) + a[i];
    if (ending > best) best = ending;
}
printf("%ld\n", best);""",
       [[2, -1, 4, -6], [-5, -1, -2], [0], [-5, 4, -7, 6], [1000]*100, [2, -1, 3, -8, 3]],
       lambda a: max(sum(a[i:j]) for i in range(len(a)) for j in range(i+1, len(a)+1)), HARD)

vector("rain-basin", "柱间积水", "前后缀最大值 建模",
       "一排紧贴的等宽柱子，宽度均为 1。雨水可从两端溢出，求雨后柱子之间最多能留下多少单位的水（按截面积计算）。",
       "输出总蓄水量。",
       "某处水位同时受左侧和右侧最高柱限制。|可先从右往左记录每个位置及其右侧的最高柱。|向右扫描维护左边最高柱，取两侧较低者再扣掉本柱高度。|两道挡板只能把水留到较低的一侧。计算最高柱时包括当前位置，所以每项水深都非负，边上的水深自然为 0。",
       r"""int right[100], left = 0;
long water = 0;
right[n - 1] = a[n - 1];
for (int i = n - 2; i >= 0; --i) {
    right[i] = a[i] > right[i + 1] ? a[i] : right[i + 1];
}
for (int i = 0; i < n; ++i) {
    if (a[i] > left) left = a[i];
    int level = left < right[i] ? left : right[i];
    water += level - a[i];
}
printf("%ld\n", water);""",
       [[3, 0, 2, 0, 4], [1, 2, 3], [5], [9, 7], [0, 2, 0, 2, 0], [1000]+[0]*98+[1000]],
       lambda a: sum(min(max(a[:i+1]), max(a[i:]))-x for i, x in enumerate(a)),
       HARD, "1 ≤ n ≤ 100，高度在 0 到 1000 之间。")

# Matrices, grid traversal and searching.
M_IN = "第一行给出行数 n 和列数 m，随后 n 行，每行 m 个整数。"
M_BOUNDS = "1 ≤ n,m ≤ 10，元素绝对值不超过 100。"
M_OUT = "按行输出结果，同一行相邻两项以一个空格分隔。"
GRIDS = [
    [[1, 2, 3], [4, 5, 6]],
    [[1, 0, -1], [0, 7, 0], [-1, 0, 1]],
    [[-100]], [[-2, 4, -9, 8]], [[1], [3], [2]],
    [[5, 5], [5, 5]], [[i-j for j in range(10)] for i in range(10)],
]


def grid(key, title, topics, task, out, lesson, code, oracle,
         data=GRIDS, level=MID, bounds=M_BOUNDS):
    add(key, title, MATRIX, level, "二维数组 " + topics, task, bounds, M_IN, out,
        lesson, M_READ + code, cases(data, oracle, matrix), setup=M_READ)


grid("boundary-sum", "矩阵外圈之和", "边界 条件",
     "求矩阵最外一圈所有元素的和。每个位置最多计一次，即使它同时属于多条边。",
     "输出外圈元素之和。",
     "只看每个位置的行列编号。|第一行、末行、第一列和末列都属于外圈。|用逻辑或把四种情况合并为一次判断。|每个位置只访问一次，就不会把四角重复计数。单行或单列时所有位置都在外圈。",
     r"""int sum = 0;
for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
        if (i == 0 || i == n - 1 || j == 0 || j == m - 1) sum += a[i][j];
    }
}
printf("%d\n", sum);""",
     lambda g: sum(map(sum, g)) - sum(sum(r[1:-1]) for r in g[1:-1]), level=BASIC)

grid("snake-read", "蛇形抄表", "下标 遍历",
     "从左上角开始逐行抄写表格。第一行从左向右，第二行从右向左，之后交替进行。",
     "把全部数值输出在一行，相邻两项用空格分隔。",
     "行号从 0 开始，偶数行按原方向读取。|反向时第 j 步对应列号 m−1−j。|只有第一个数前面不输出空格。|行和步数仍然按从小到大推进，方向变化只影响列号的计算。单列时两种方向得到的列号都是 0。",
     r"""for (int i = 0; i < n; ++i) {
    for (int step = 0; step < m; ++step) {
        int j = i % 2 ? m - 1 - step : step;
        if (i || step) putchar(' ');
        printf("%d", a[i][j]);
    }
}
putchar('\n');""",
     lambda g: row(x for i, r in enumerate(g) for x in r[::(-1)**i]))

grid("turn-clockwise", "图块顺时针旋转", "坐标变换 矩阵",
     "把一幅用整数表示的图块顺时针旋转 90 度。旋转后原左下角成为新左上角。",
     "输出 m 行 n 列的新图块。" + M_OUT,
     "第一列旋转后变成第一行。|新行从原矩阵最下方往上读。|外层遍历原列号，内层倒序遍历原行号。|原坐标 (i,j) 旋转后位于 (j,n−1−i)。按新行列次序访问原矩阵，可直接输出而无需另存。",
     r"""for (int j = 0; j < m; ++j) {
    for (int i = n - 1; i >= 0; --i) {
        printf("%d%c", a[i][j], i == 0 ? '\n' : ' ');
    }
}""",
     lambda g: table(zip(*g[::-1])))

grid("symmetric-table", "互评是否对称", "矩阵 转置",
     "一张表若行列数相等，且每对位置 (i,j) 与 (j,i) 的数值都相同，则称为对称表。判断它是否对称。",
     CHECK, "先检查行列数。|主对角线上的数总能与自身匹配。|只需检查 j 大于 i 的那一半。|行列数不同就可以直接判为不对称。对于方阵，每个非对角元素都有且只有一个镜像位置，每对只比一次即可。",
     r"""if (n != m) {
    puts("no");
    return 0;
}
for (int i = 0; i < n; ++i) {
    for (int j = i + 1; j < n; ++j) {
        if (a[i][j] != a[j][i]) {
            puts("no");
            return 0;
        }
    }
}
puts("yes");""",
     lambda g: yes(g == list(map(list, zip(*g)))),
     GRIDS + [[[1, 2, 3], [2, 1, 4], [3, 0, 1]], [[2, 2]]])


BINARY = [[[1, 0, 1], [0, 1, 0]], [[1, 1, 0, 1]], [[1]], [[0]], [[1]*3 for _ in range(3)],
          [[1], [0], [1]], [[(r+c)%2 for c in range(10)] for r in range(10)]]
BITS = "1 ≤ n,m ≤ 10，每格为 0 或 1。"


def neighbor_counts(g):
    points = [(i, j) for i, r in enumerate(g) for j, x in enumerate(r) if x]
    return table([[sum(max(abs(i-u), abs(j-v)) == 1 for u, v in points)
                   for j in range(len(r))] for i, r in enumerate(g)])


grid("eight-neighbors", "统计邻近亮灯", "邻域 越界",
     "灯亮记 1，灯灭记 0。对每一格，统计它上、下、左、右和四个斜角位置中有几盏亮灯。范围外和自身不计。",
     M_OUT, "用两个偏移量描述邻居与当前格的行列差。|偏移量各取 −1、0、1，跳过同时为 0 的情况。|访问邻居前分别检查行号和列号。|每格最多有八个邻居。直接输出统计结果，保留原来的灯光状态，后面格子的计算就不会受影响。",
     r"""for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
        int count = 0;
        for (int r = i - 1; r <= i + 1; ++r) {
            for (int c = j - 1; c <= j + 1; ++c) {
                if (r == i && c == j) continue;
                if (r >= 0 && r < n && c >= 0 && c < m) count += a[r][c];
            }
        }
        printf("%d%c", count, j == m - 1 ? '\n' : ' ');
    }
}""",
     neighbor_counts, BINARY, HARD, BITS)


def islands(g):
    cells = {(i, j) for i, r in enumerate(g) for j, x in enumerate(r) if x}
    total = 0
    while cells:
        queue = [cells.pop()]
        total += 1
        for i, j in queue:
            for v in {(i+1, j), (i-1, j), (i, j+1), (i, j-1)} & cells:
                queue.append(v)
                cells.remove(v)
    return total


add("count-islands", "数一数小岛", MATRIX, HARD, "二维数组 递归 连通块",
    "陆地为 1，水为 0。上下左右相接的陆地属于同一座岛，只有斜角接触的陆地分开计算。求岛屿总数。",
    BITS, M_IN, "输出岛屿个数。",
    "遇到一片新陆地时先把整座岛标记掉。|把访问过的陆地改为 0，再去找周围四格。|递归先检查边界，再判断格子是不是 0。|每次从未访问的陆地出发，递归恰好覆盖这一座岛。先修改再递归可阻止相邻两格来回访问；本题最多只有 100 格。",
    M_READ + r"""int total = 0;
for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
        if (a[i][j]) {
            ++total;
            visit(a, n, m, i, j);
        }
    }
}
printf("%d\n", total);""",
    cases(BINARY + [[[1]*10 for _ in range(10)]], islands, matrix), setup=M_READ,
    helper="""void visit(int a[][10], int n, int m, int i, int j) {
    if (i < 0 || i >= n || j < 0 || j >= m || !a[i][j]) return;
    a[i][j] = 0;
    visit(a, n, m, i - 1, j);
    visit(a, n, m, i + 1, j);
    visit(a, n, m, i, j - 1);
    visit(a, n, m, i, j + 1);
}""")


def shortest(g):
    costs = []
    for down in combinations(range(len(g)+len(g[0])-2), len(g)-1):
        i = j = 0
        total = g[0][0]
        for move in range(len(g)+len(g[0])-2):
            if move in down:
                i += 1
            else:
                j += 1
            total += g[i][j]
        costs.append(total)
    return min(costs)


grid("cheapest-path", "最省力的路径", "动态规划 路径",
     "从左上角走到右下角，每步只能向右或向下。每格数值表示体力消耗，起点和终点都计入，求最小总消耗。",
     "输出最小总消耗。",
     "到达一格之前只能在其上方或左侧。|第一行和第一列只有一条到达方式。|按行推进，在当前消耗上加两个来源中较小的累计值。|把算过的格子替换为到达它所需的最小总消耗。这样计算后面的格子时，其依赖的上方和左方都已更新。",
     r"""for (int i = 1; i < n; ++i) a[i][0] += a[i - 1][0];
for (int j = 1; j < m; ++j) a[0][j] += a[0][j - 1];
for (int i = 1; i < n; ++i) {
    for (int j = 1; j < m; ++j) {
        int up = a[i - 1][j], left = a[i][j - 1];
        a[i][j] += up < left ? up : left;
    }
}
printf("%d\n", a[n - 1][m - 1]);""",
     shortest, [[[1, 9, 1], [2, 1, 4]], [[7]], [[0, 1, 0]], [[1], [2], [3]],
                [[1, 2, 1], [1, 100, 1], [8, 8, 1]], [[100]*10 for _ in range(10)]],
     HARD, "1 ≤ n,m ≤ 10，每格消耗在 0 到 100 之间。")

add("matrix-product", "两张表的乘积", MATRIX, HARD, "矩阵乘法 三重循环",
    "已知 A 有 n 行 k 列，B 有 k 行 m 列。计算矩阵积 AB，结果第 i 行第 j 列等于 A 的第 i 行和 B 的第 j 列对应项相乘后求和。",
    "1 ≤ n,k,m ≤ 5，元素为绝对值不超过 20 的整数。",
    "第一行 n k m，随后 n 行给出 A，再用 k 行给出 B。", "输出 n 行 m 列。" + M_OUT,
    "先尝试手算左上角的一个值。|固定输出行 i 和列 j，用第三个下标 t 连接两张表。|每个结果位置先将累加器清零，再累加 a[i][t] 与 b[t][j] 的积。|中间维度 k 同时是第一张表的列数和第二张表的行数，每个结果由 k 个乘积组成。外侧两个循环决定输出形状。",
    r"""int n, k, m, a[5][5], b[5][5];
if (scanf("%d%d%d", &n, &k, &m) != 3) return 1;
if (n < 1 || n > 5 || k < 1 || k > 5 || m < 1 || m > 5) return 1;
for (int i = 0; i < n; ++i) {
    for (int t = 0; t < k; ++t) {
        if (scanf("%d", &a[i][t]) != 1) return 1;
    }
}
for (int t = 0; t < k; ++t) {
    for (int j = 0; j < m; ++j) {
        if (scanf("%d", &b[t][j]) != 1) return 1;
    }
}
for (int i = 0; i < n; ++i) {
    for (int j = 0; j < m; ++j) {
        int sum = 0;
        for (int t = 0; t < k; ++t) sum += a[i][t] * b[t][j];
        printf("%d%c", sum, j == m - 1 ? '\n' : ' ');
    }
}""",
    cases([([[1, 2], [3, 4]], [[2], [1]]), ([[1], [-1]], [[3, 0, -2]]),
           ([[0]], [[7]]), ([[1, 2, 3]], [[1, 0], [0, 1], [-1, -1]]),
           ([[2, 4], [8, 16]], [[1, 0], [0, 1]]), ([[20]*5]*5, [[-20]*5]*5)],
          lambda d: table([[sum(x*y for x, y in zip(r, c)) for c in zip(*d[1])] for r in d[0]]),
          lambda d: f"{len(d[0])} {len(d[1])} {len(d[1][0])}\n{table(d[0])}\n{table(d[1])}"))

SORTED = "第一行给出 n 和 x，第二行是 n 个非递减排列的整数。"
S_BOUNDS = "1 ≤ n ≤ 100，x 和各元素绝对值不超过 1000。"
S_READ = READ.replace("int n,", "int n, x,").replace('"%d", &n) != 1', '"%d%d", &n, &x) != 2')


def query(d):
    return f"{len(d[0])} {d[1]}\n{row(d[0])}"


add("lower-bound", "第一个达标位置", MATRIX, MID, "二分查找 区间",
    "按分数从低到高排列，找到第一个大于或等于门槛 x 的位置。尝试用二分查找。",
    S_BOUNDS, SORTED, "位置从 1 开始，全部不达标时输出 n+1。",
    "前半部分不达标，后半部分达标。|待检查元素在 [lo, hi) 内，分界点可以等于 hi。初始 hi = n，覆盖无人达标的情形。|若中间值已达标则右端收至中间下标，否则左端越过中间下标。|用区间外的 n 表示没有达标者。每次依据中间值排除一部分候选，左右端重合时就找到了分界点。等于门槛时仍要向左找。",
    S_READ + r"""int lo = 0, hi = n;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (a[mid] >= x) hi = mid;
    else lo = mid + 1;
}
printf("%d\n", lo + 1);""",
    cases([([1, 3, 3, 4], 3), ([2, 4, 7], 5), ([2], 3), ([-5], -6),
           ([0]*100, 0), ([-9, -2, 0], -1)], lambda d: sum(x < d[1] for x in d[0])+1, query),
    setup=S_READ)

add("pair-total", "双人拼单", MATRIX, MID, "双指针 查找",
    "能否在有序价目表中选出两个不同位置，使两项之和恰好为 x？不同位置的值允许相同。",
    "1 ≤ n ≤ 100，价格在 1 到 1000 之间，目标价 x 在 1 到 2000 之间。",
    SORTED, CHECK,
    "第一次选最便宜和最贵的两项。|总价过小就放弃最便宜的一项，过大就放弃最贵的一项。|左右下标必须严格不同。|两端之和偏小时，左端与任何其他值配对只会更小或相等，可以排除左端。偏大时同理排除右端，两端最终相遇表示无解。",
    S_READ + r"""int i = 0, j = n - 1;
while (i < j) {
    int price = a[i] + a[j];
    if (price == x) {
        puts("yes");
        return 0;
    }
    if (price < x) ++i;
    else --j;
}
puts("no");""",
    cases([([1, 3, 4, 9], 7), ([1, 4, 9], 8), ([2, 2], 4), ([4], 8), ([1, 5, 7], 6),
           ([1]*100, 1), ([1000]*100, 2000)], lambda d: yes(any(sum(p) == d[1] for p in combinations(d[0], 2))), query),
    setup=S_READ)

add("merge-queues", "合并两条有序队列", MATRIX, MID, "归并 数组",
    "两条队列的等待时间各自从小到大排列。把它们合并为一条非递减序列，保留所有重复值。",
    "1 ≤ n,m ≤ 100，每项在 0 到 1000 之间。",
    "第一行给出 n 和 m，接下来两行分别是长度为 n 和 m 的有序序列。", A_OUT,
    "只需比较两个队首。|取走较小值后只向前移动对应的下标。|某一队耗尽时，后续值都来自另一队。|每条队列剩余的最小值都在队首。依次取两个队首中较小的一个，直到输出 n+m 项，避免了重新排序。",
    r"""int n, m, a[100], b[100];
if (scanf("%d%d", &n, &m) != 2 || n < 1 || n > 100 || m < 1 || m > 100) return 1;
for (int i = 0; i < n; ++i) {
    if (scanf("%d", &a[i]) != 1) return 1;
}
for (int i = 0; i < m; ++i) {
    if (scanf("%d", &b[i]) != 1) return 1;
}
int i = 0, j = 0;
while (i < n || j < m) {
    if (i + j > 0) putchar(' ');
    if (j == m || (i < n && a[i] <= b[j])) printf("%d", a[i++]);
    else printf("%d", b[j++]);
}
putchar('\n');""",
    cases([([1, 4, 8], [2, 4]), ([6], [1]), ([1], [1]), ([2, 3], [4, 5]), ([9], [2, 3, 4]),
           ([0]*100, [1000]*100)], lambda d: row(sorted(d[0]+d[1])),
          lambda d: f"{len(d[0])} {len(d[1])}\n{row(d[0])}\n{row(d[1])}"))

add("interval-queries", "按区间查询用量", MATRIX, MID, "前缀和 区间查询",
    "记录各天的用量后，多次查询第 l 天到第 r 天的总用量，两端均计入。天数从 1 开始。",
    "1 ≤ n,q ≤ 100，1 ≤ l ≤ r ≤ n，用量为 0 至 1000 的整数。",
    "第一行 n q，第二行 n 个用量，接着 q 行，每行 l r。", "按查询顺序输出 q 行，每行一个总量。",
    "从第 1 天起预先计算累计用量。|为第 0 天留一个元素，累计值为 0。|截止 r 的累计量减去截止 l−1 的累计量。|区间之外较早的用量在两次累计中重复出现，相减后恰好消去。预先扫描一次，每个查询只需一次减法。",
    r"""int n, q;
long prefix[101] = {0};
if (scanf("%d%d", &n, &q) != 2 || n < 1 || n > 100 || q < 1 || q > 100) return 1;
for (int i = 1; i <= n; ++i) {
    int value;
    if (scanf("%d", &value) != 1) return 1;
    prefix[i] = prefix[i - 1] + value;
}
for (int i = 0; i < q; ++i) {
    int l, r;
    if (scanf("%d%d", &l, &r) != 2 || l < 1 || r < l || r > n) return 1;
    printf("%ld\n", prefix[r] - prefix[l - 1]);
}""",
    cases([([1, 2, 3, 4], [(1, 2), (2, 4)]), ([0], [(1, 1)]), ([8, 4], [(2, 2), (1, 2)]),
           ([1, 2, 7], [(1, 1), (3, 3), (1, 1)]), ([1000]*100, [(1, 100), (4, 72)])],
          lambda d: lines(sum(d[0][l-1:r]) for l, r in d[1]),
          lambda d: f"{len(d[0])} {len(d[1])}\n{row(d[0])}\n{table(d[1])}"))


# Strings are byte sequences here. All input alphabets are explicitly ASCII.
ASCII = "0 到 100 个可打印 ASCII 字符，长度不含换行。"
WORDS = "1 到 100 个英文字母或空格，至少有一个字母。"


def string(key, title, topics, task, output, lesson, code, data, oracle,
           level=MID, bounds=ASCII, **kwargs):
    add(key, title, TEXT, level, "字符串 " + topics, task, bounds, "输入一行文本。", output,
        lesson, LINE + code, cases(data, oracle), setup=LINE, **kwargs)


string("character-mix", "一行里有哪些字符", "字符分类 标准库",
       "将每个字符分到英文字母、数字、空格、其他四类，统计每类数量。",
       "按上述顺序输出四个计数，用空格分隔。",
       "用四个变量分开计数。|可用 ctype.h 提供的 isalpha 与 isdigit。|字符分类函数接收 unsigned char 可表示的值或 EOF，先做好转换。|四类互斥，使用一串 if 和 else if 可以保证每个字符只计一次。检查四个计数的和是否等于输入长度。",
       r"""int letters = 0, digits = 0, spaces = 0, other = 0;
for (int i = 0; i < n; ++i) {
    unsigned char c = (unsigned char)s[i];
    if (isalpha(c)) ++letters;
    else if (isdigit(c)) ++digits;
    else if (c == ' ') ++spaces;
    else ++other;
}
printf("%d %d %d %d\n", letters, digits, spaces, other);""",
       ["Hi! 123", " 7 8 ", "", "_-~;", "012ABCxyz", "a"*100],
       lambda s: row([sum(c.isalpha() for c in s), sum(c.isdigit() for c in s), s.count(" "),
                      len(re.findall("[^a-zA-Z0-9 ]", s))]), BASIC, includes="ctype")

string("card-mask", "隐藏卡号中段", "下标 格式化",
       "把一串卡号的中间部分改为星号，保留前两位和最后四位。卡号可能以零开头。",
       "输出处理后的等长字符串。",
       "把卡号读成字符串才能保留开头的零。|前两位的下标是 0、1。|末四位从 n−4 开始，修改范围不包括这个位置。|在字符数组中直接改写中间区间，无需移动其他字符。长度恰好为 6 时没有需要改写的位置。",
       r"""for (int i = 2; i < n - 4; ++i) s[i] = '*';
puts(s);""",
       ["001234567", "123456", "0123456", "1234567890123456", "0"*20],
       lambda s: s[:2] + "*"*(len(s)-6) + s[-4:], BASIC, "长度为 6 到 20，只含十进制数字。")

string("rotate-letters", "字母轮换三位", "ASCII 取模",
       "把每个英文字母向后移三位，越过 Z 就从 A 继续，小写字母同理。保持大小写，其他字符不变。",
       "输出轮换后的文本。",
       "把字母先映射为 0 到 25 的编号。|编号加 3 后对 26 取余。|大小写分别选择 'A' 和 'a' 作为基准。|ASCII 中每组英文字母依次相邻。减掉起始字符可得到编号，加回起始字符就能还原，取余使最后三位回到开头。",
       r"""for (int i = 0; i < n; ++i) {
    int base;
    if (s[i] >= 'A' && s[i] <= 'Z') base = 'A';
    else if (s[i] >= 'a' && s[i] <= 'z') base = 'a';
    else continue;
    s[i] = (char)(base + (s[i] - base + 3) % 26);
}
puts(s);""",
       ["Az! 9", "xyz XYZ", "012", "", "  Hello", "vwxyZ"*20],
       lambda s: s.translate(str.maketrans("ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz",
                                           "DEFGHIJKLMNOPQRSTUVWXYZABCdefghijklmnopqrstuvwxyzabc")))

string("space-cleanup", "整理句子中的空格", "状态机 输出",
       "去除首尾空格，并把单词之间的连续空格缩成一个。单词是连续的非空格字符。",
       "输出整理后的一行。若没有单词则输出空行。",
       "不要急着把读到的空格写出去。|记录已经输出过非空格字符后是否遇到了空格。|等下一个非空格字符到了，再决定是否补一个空格。|延迟到下一个单词出现才输出分隔符，结尾自然不会多空格。开头还没有输出过单词时忽略空格。",
       r"""int started = 0, pending = 0;
for (int i = 0; i < n; ++i) {
    if (s[i] == ' ') {
        pending = started;
    } else {
        if (pending) putchar(' ');
        putchar(s[i]);
        started = 1;
        pending = 0;
    }
}
putchar('\n');""",
       [" a   b c ", "hi!", "", "   ", "  0  +  2", "x "*50], lambda s: " ".join(s.split()))

string("simple-name", "检查变量名的字符格式", "字符分类 逻辑",
       "判断一个名称是否符合这里的简化规则。首字符必须是英文字母或下划线，其余位置还允许数字。不检查 C 关键字和保留名称。",
       CHECK,
       "空串不能作名称。|先判断字母和下划线，再单独考虑数字。|只有下标大于 0 时才能接受数字。|这个规则检查每个字符以及它出现的位置。例如 int 虽然能通过格式检查，却仍是 C 关键字，不能用作变量名。",
       r"""int valid = n > 0;
for (int i = 0; i < n; ++i) {
    unsigned char c = (unsigned char)s[i];
    if (!isalpha(c) && c != '_' && !(i > 0 && isdigit(c))) valid = 0;
}
puts(valid ? "yes" : "no");""",
       ["user_1", "2nd", "a-b", "", "_", "int", "x y", "X"*100],
       lambda s: yes(re.fullmatch("[A-Za-z_][A-Za-z0-9_]*", s)), includes="ctype")

string("first-lone", "首个只出现一次的字母", "频次表 顺序",
       "从左到右找出第一个在整个字符串里只出现一次的小写字母。",
       "输出该字母，找不到输出 none。",
       "先弄清每个字母总共出现了几次。|用字母减去 'a' 得到 0 到 25 的下标。|第二遍按原串顺序检查频次，找到 1 即可停止。|频次表按字母编号存储，题目要的是文本中的首次位置。因此必须回到原字符串查找，避免按字母表顺序误选。",
       r"""int count[26] = {0};
for (int i = 0; i < n; ++i) {
    if (s[i] < 'a' || s[i] > 'z') return 1;
    ++count[s[i] - 'a'];
}
for (int i = 0; i < n; ++i) {
    if (count[s[i] - 'a'] == 1) {
        printf("%c\n", s[i]);
        return 0;
    }
}
puts("none");""",
       ["zzbac", "abba", "a", "zzxzz", "z"*99+"a", "xyz"],
       lambda s: next((c for c in s if s.count(c) == 1), "none"),
       bounds="1 到 100 个 ASCII 小写英文字母。")

string("longest-token", "找出最长单词", "分词 区间",
       "找出最长的连续字母串。多个单词并列时，选择最先出现的一个。",
       "原样输出选中的单词。",
       "遇到字母时记下本词起点。|向后读到空格或行尾，当前位置减起点就是词长。|只在严格更长时更新最佳起点和长度。|保存起点和长度就能定位原串中的单词，不需要挨个复制。内层循环也会推进同一个下标，所以每个字符只跨过一次。",
       r"""int best = 0, length = 0, i = 0;
while (i < n) {
    if (s[i] == ' ') {
        ++i;
        continue;
    }
    int start = i;
    while (i < n && s[i] != ' ') ++i;
    if (i - start > length) {
        best = start;
        length = i - start;
    }
}
for (int j = best; j < best + length; ++j) putchar(s[j]);
putchar('\n');""",
       ["A bright day", "red sun", "   a   bcd  ", "x", "one Longer", "Z"*100],
       lambda s: max(s.split(), key=len), bounds=WORDS)

string("letter-runs", "压缩重复字母", "游程编码 分段",
       "把每一段连续相同的小写字母写成一个字母加连续次数。只出现一次也要写出次数。",
       "按顺序紧挨着输出各段的编码。",
       "把相邻且相同的字母归为一段。|从段首开始找下一个不同的字符。|段尾之后的位置减去段首位置得到次数。|每处理完一段就跳到下一段开头。次数可以有多位，使用整数格式输出比把次数加到字符 '0' 更可靠。",
       r"""int start = 0;
while (start < n) {
    int end = start + 1;
    while (end < n && s[end] == s[start]) ++end;
    printf("%c%d", s[start], end - start);
    start = end;
}
putchar('\n');""",
       ["aaabbaa", "abc", "z", "a"*100, "b"*11+"aa"+"b"*10],
       lambda s: "".join(c+str(len(list(g))) for c, g in groupby(s)),
       bounds="1 到 100 个小写英文字母。")


def reduce_pairs(s):
    while "()" in s or "[]" in s:
        s = s.replace("()", "").replace("[]", "")
    return s


string("proper-brackets", "两种括号配对", "栈 嵌套",
       "一行只含圆括号和方括号。判断能否逐对匹配，要求最后打开的括号最先关闭，每一对的类型也要相同。空行视为匹配。",
       CHECK, "只统计开闭次数会漏掉交叉嵌套。|把尚未配对的左括号按顺序放入数组，使用长度表示栈顶。|遇到右括号时先检查栈是否为空，再取出最后一个左括号核对。|栈遵循后进先出。遇到的右括号必须匹配最近未配对的左括号，处理结束后栈也必须为空。",
       r"""char stack[100];
int size = 0;
for (int i = 0; i < n; ++i) {
    if (s[i] == '(' || s[i] == '[') {
        if (size == 100) return 1;
        stack[size++] = s[i];
    } else {
        char needed = s[i] == ')' ? '(' : '[';
        if (size == 0 || stack[--size] != needed) {
            puts("no");
            return 0;
        }
    }
}
puts(size == 0 ? "yes" : "no");""",
       ["([])[]", "([)]", "", ")", "[", "(]", "("*50 + ")"*50, "["*100],
       lambda s: yes(not reduce_pairs(s)), HARD, "0 到 100 个字符，每个均为 (、)、[ 或 ]。")

string("decode-hex", "把十六进制文本转成十进制", "进位制 解码",
       "给定无前缀的十六进制数，字母 A 到 F 表示 10 到 15，也允许小写。求十进制值。",
       "输出不带前导零的十进制整数。零输出 0。",
       "区分数字、大写和小写三种字符。|每多读一个数字，已有部分就左移一位十六进制位。|原值乘 16 再加新数字，用 long 容纳结果。|从高位向低位扫描，例如 1A 对应 1×16+10。每一步只需更新一个累积值，前导零不会改变它。",
       r"""long value = 0;
for (int i = 0; i < n; ++i) {
    int digit;
    if (s[i] >= '0' && s[i] <= '9') digit = s[i] - '0';
    else if (s[i] >= 'A' && s[i] <= 'F') digit = s[i] - 'A' + 10;
    else digit = s[i] - 'a' + 10;
    value = value * 16 + digit;
}
printf("%ld\n", value);""",
       ["1A", "ff", "0", "00001a", "FfFfFf", "B0c"], lambda s: int(s, 16),
       bounds="1 到 6 个 ASCII 十六进制数字。")

string("column-number", "电子表格列编号", "进位制 映射",
       "电子表格用 A 到 Z 表示第 1 到第 26 列，接下来 AA 是 27，AB 是 28。每一位取值 1 至 26，向左一位的权重乘 26。求列号。",
       "输出十进制列号。",
       "与普通的 26 进制相比，这里没有表示零的字母。|A 要映射到 1。|从左向右，每次把之前的结果乘 26 再加本位数值。|每个位置的贡献是该字母的编号乘以对应权重。例如 BA 代表 2×26+1。读到 Z 时应加 26。",
       r"""long col = 0;
for (int i = 0; i < n; ++i) {
    col = 26 * col + (s[i] - 'A' + 1);
}
printf("%ld\n", col);""",
       ["AZ", "AAA", "A", "Z", "ZZZZZ", "CAB"],
       lambda s: sum((ord(c)-64)*26**k for k, c in enumerate(reversed(s))),
       bounds="列名为 1 到 5 个 ASCII 大写英文字母。")

string("literal-slash", "还原转义文本", "转义字符 扫描",
       r"逐个读入字符，把反斜杠和紧随的 n 还原成换行，把连续两个反斜杠还原成一个反斜杠。每次从左到右消耗字符，已经输出的内容不再处理。",
       "输出还原后的文本，最后再补一个换行。",
       r"反斜杠标志着一个二字符组合。|在 C 源码里要写两个反斜杠才能表示一个反斜杠。|遇到转义标志时额外向右推进一次，跳过已经处理的第二个字符。|每次读取完整的单个字符或转义组合。连续两个反斜杠会一起消耗，因此它们后面的 n 保持原样。",
       r"""for (int i = 0; i < n; ++i) {
    if (s[i] == '\\') {
        ++i;
        if (i >= n) return 1;
        putchar(s[i] == 'n' ? '\n' : '\\');
    } else {
        putchar(s[i]);
    }
}
putchar('\n');""",
       [r"A\nB", r"C\\notes", r"\\n", r"first\n\nlast", "plain", r"end\n"],
       lambda s: re.sub(r"\\([\\n])", lambda m: "\n" if m[1] == "n" else "\\", s), HARD,
       "1 到 100 个可打印 ASCII 字符；所有反斜杠都属于题述两类合法组合。")

PAIR = r"""char a[101], b[101];
if (scanf("%100s%100s", a, b) != 2) return 1;
"""
P_IN = "输入两行，每行一个字符串，依次为 A 和 B。"
P_BOUNDS = "A 与 B 各含 1 到 100 个小写英文字母。"


def two_words(key, title, topics, task, out, lesson, code, pairs, oracle, level=MID,
              bounds=P_BOUNDS, **kwargs):
    add(key, title, TEXT, level, "字符串 " + topics, task, bounds, P_IN, out,
        lesson, PAIR + code, cases(pairs, lambda d: oracle(*d), lines),
        setup=PAIR, **kwargs)


two_words("same-letters", "重新排列字母", "频次表 配对",
          "判断能否只通过重新排列 A 的字符使它变为 B。所有字母均须保留，不能增减。",
          CHECK, "位置可以改变，同一个字母的数量不能改变。|按字母分别维护数量差。|读 A 时加一，读 B 时减一，最后检查每个差是否为零。|频次相同是能够重排的充要条件。即使字母集合相同，重复次数不同也无法配对。",
          r"""int count[26] = {0};
for (int i = 0; a[i]; ++i) {
    if (a[i] < 'a' || a[i] > 'z') return 1;
    ++count[a[i] - 'a'];
}
for (int i = 0; b[i]; ++i) {
    if (b[i] < 'a' || b[i] > 'z') return 1;
    --count[b[i] - 'a'];
}
for (int i = 0; i < 26; ++i) {
    if (count[i]) {
        puts("no");
        return 0;
    }
}
puts("yes");""",
          [("eat", "tea"), ("aab", "abb"), ("x", "x"), ("aa", "a"), ("abz", "zzz"),
           ("a"*99+"z", "z"+"a"*99)], lambda a, b: yes(sorted(a) == sorted(b)),
          bounds=P_BOUNDS + "使用 ASCII 编码。")

two_words("prefix-length", "共同开头有多长", "前缀 短路求值",
          "从字符串开头逐位比较，求 A 和 B 最长公共前缀的长度。",
          "输出相同前缀的字符数。",
          "遇到第一个不同的字符时立即停止。|任意一串到达结束符也要停止。|把成功比较的次数当作下一个比较位置的下标。|在条件中先检查两个字符串是否结束，再比较这一位。若两串完全相同，不检查结束符会继续读到数组外。",
          r"""int i = 0;
while (a[i] && b[i] && a[i] == b[i]) ++i;
printf("%d\n", i);""",
          [("cake", "camera"), ("abc", "ab"), ("x", "y"), ("abca", "axca"),
           ("go", "good"), ("x"*100, "x"*100)],
          lambda a, b: sum(a[:i] == b[:i] for i in range(1, min(len(a), len(b))+1)), BASIC)

two_words("overlap-matches", "可重叠的短语", "子串 匹配",
          "统计 B 作为连续子串在 A 中出现的次数。起点不同就分别计数，匹配范围可以重叠。",
          "输出匹配次数。",
          "每个起点都可能贡献一次。|只在剩余长度足以装下 B 时尝试。|可用 strncmp 比较指定个数的字符，匹配后仍只前进一格。|用字符串长度确定合法起点。最后一个起点也要检查，例如 aaa 里的 aa 分别从下标 0 和 1 开始。",
          r"""size_t n = strlen(a), m = strlen(b);
int count = 0;
for (size_t i = 0; i + m <= n; ++i) {
    if (strncmp(a + i, b, m) == 0) ++count;
}
printf("%d\n", count);""",
          [("ababa", "aba"), ("a", "ab"), ("abc", "abc"), ("abc", "bc"),
           ("abc", "ac"), ("z"*100, "zz")], lambda a, b: len(re.findall(f"(?={b})", a)),
          includes="string")

two_words("subsequence", "按顺序取字母", "子序列 双指针",
          "从 A 删除零个或多个字符，剩余字符保持原顺序。判断能否得到 B，保留的字符不要求相邻。",
          CHECK, "为 B 记录下一个需要的字符。|顺序扫描 A，遇到所需字符就把 B 的下标推进一格。|结束时检查 B 的下标是否已到结束符。|总是选取最早可以匹配的位置，就能为后续字符留下尽可能大的可用范围。匹配必须按顺序进行，不能只看字母数量。",
          r"""int j = 0;
for (int i = 0; a[i] && b[j]; ++i) {
    if (a[i] == b[j]) ++j;
}
puts(b[j] ? "no" : "yes");""",
          [("apple", "ape"), ("abc", "ca"), ("xyz", "xyz"), ("a", "aa"),
           ("abaa", "aaa"), ("z"*100, "x")],
          lambda a, b: yes(re.search(".*".join(b), a)))


# Address passing, pointer arithmetic, callbacks and dynamic storage.
def pointer(key, title, topics, task, bounds, stdin, stdout, lesson, code, data,
            level=MID, **kwargs):
    add(key, title, POINTER, level, "指针 " + topics, task, bounds, stdin, stdout,
        lesson, code, data, **kwargs)


pointer("transfer-beads", "在两个盒子间移动珠子", "解引用 函数参数",
        "设计一个接收两个盒中珠子数量地址的函数，从第一个盒子向第二个盒子移动 k 颗珠子。若第一个盒子数量不足，全部移过去。",
        "0 ≤ a,b,k ≤ 1000。", "输入三个整数，依次是两盒原有数量 a、b 和计划移动量 k。", "按顺序输出移动后两盒的数量，空格分隔。",
        "先确定实际能移动多少颗。|用 & 取得两个变量的地址，再在函数中用 * 访问对应值。|两边的增减量必须相同。|函数通过解引用表达式修改两个原变量。实际移动量取计划量与现有量中的较小值，移动前后两盒总数保持不变。",
        r"""int a, b, k;
if (scanf("%d%d%d", &a, &b, &k) != 3) return 1;
transfer(&a, &b, k);
printf("%d %d\n", a, b);""",
        cases([(4, 5, 2), (1, 2, 5), (0, 8, 1), (5, 0, 5), (8, 4, 0), (1000, 1000, 1000)],
              lambda t: row([max(0, t[0]-t[2]), sum(t[:2])-max(0, t[0]-t[2])]), row), BASIC,
        helper="""void transfer(int *from, int *to, int k) {
    if (k > *from) k = *from;
    *from -= k;
    *to += k;
}""")

pointer("split-measure", "一次返回米和厘米", "输出参数 函数",
        "一段长度以厘米记录，设计一个函数通过两个输出参数分别写入整米数和剩余厘米数。",
        "0 ≤ 总厘米数 ≤ 30000。", "输入总厘米数，一个整数。", "输出两个整数，依次为米和厘米，用空格分隔。",
        "每 100 厘米可以换成 1 米。|整米数用除法，剩余厘米数用取余。|调用者准备两个变量，传入它们各自的地址。|函数通过地址分别写入商和余数，即使没有返回值，也能把两个结果传回。可以用整米数乘 100 再加余数核对原数。",
        r"""int total, meters, rest;
if (scanf("%d", &total) != 1) return 1;
split(total, &meters, &rest);
printf("%d %d\n", meters, rest);""",
        cases([314, 7, 0, 100, 199, 30000], lambda x: row(divmod(x, 100))), BASIC,
        helper="""void split(int total, int *meters, int *rest) {
    *meters = total / 100;
    *rest = total % 100;
}""")

pointer("zero-span", "两个零之间有多远", "指针减法 数组",
        "在数组中找到最左边和最右边的零，输出这两个元素之间严格夹着的元素个数，中间的零也要计算。",
        A_BOUNDS, A_IN, "输出间隔中的元素个数，零不足两个时输出 -1。",
        "用两个指针记录第一次和最近一次遇到的零。|没有找到前可以用空指针表示。|两个不同指针指向同一数组时，指针差就是下标差；还要减去一个端点。|只在确定找到两个不同零后做减法。指针相减得到跨过的元素数量，无需再除以元素字节数。",
        READ + r"""int *first = NULL, *last = NULL;
for (int *p = a; p < a + n; ++p) {
    if (*p == 0) {
        if (!first) first = p;
        last = p;
    }
}
if (first == last) puts("-1");
else printf("%d\n", (int)(last - first) - 1);""",
        cases([[5, 0, -4, 0, 3], [0, 0], [1], [0], [0, 3, 0, 2, 0], [0]*100],
              lambda a: len(a) - 2 - a.index(0) - a[::-1].index(0) if a.count(0) >= 2 else -1,
              sequence), setup=READ)

pointer("reverse-segment", "原地翻转指定区间", "双指针 数组",
        "给出两个位置 l 和 r，把从第 l 项到第 r 项（包括两端）的顺序颠倒，其他项保持原样。",
        A_BOUNDS + "1 ≤ l ≤ r ≤ n。", A_IN + "第三行给出 l 和 r。", A_OUT,
        "位置从 1 数起，转换为下标需要减 1。|让两个指针先分别指向区间首尾。|当左指针仍在右指针之前，交换对应值并各自向内移动。|只在同一数组内比较和移动指针。区间长度为奇数时两个指针会相遇，中间项不用交换。",
        READ + r"""int l, r;
if (scanf("%d%d", &l, &r) != 2 || l < 1 || r > n || l > r) return 1;
int *left = a + (l - 1), *right = a + (r - 1);
while (left < right) {
    int temp = *left;
    *left++ = *right;
    *right-- = temp;
}
""" + PRINT,
        cases([([1, 2, 3, 4, 5], 2, 4), ([0, 7, 9], 1, 2), ([5], 1, 1), ([1, -1, 0, 2], 1, 4),
               ([4, 1, 2, 3], 3, 3), (list(range(100)), 97, 100)],
              lambda d: row(d[0][:d[1]-1] + d[0][d[1]-1:d[2]][::-1] + d[0][d[2]:]),
              lambda d: sequence(d[0])+"\n"+row(d[1:])), setup=READ)

pointer("last-extension", "文件名的扩展名", "字符串 strrchr 标准库",
        "查找文件名最后一个点之后的扩展名。若没有点，或最后一个点在开头或末尾，则视为没有扩展名。",
        "文件名由 1 到 100 个英文字母、数字和点组成。", "输入一行文件名，不含路径。", "输出扩展名，保留大小写；没有时输出 none。",
        "只关心最后一个点。|string.h 中的 strrchr 可以从字符串里找最后一次出现的位置。|先排除空指针，再检查该指针是不是开头、后一字符是不是结束符。|查找成功时返回的指针仍指向原数组。将它加一即可从扩展名开头输出到结束符，无需额外复制。",
        r"""char name[101];
if (scanf("%100s", name) != 1) return 1;
const char *dot = strrchr(name, '.');
if (!dot || dot == name || dot[1] == '\0') puts("none");
else puts(dot + 1);""",
        cases(["main.c", ".env", "a.b.TXT", "README", "foo.", ".x.y", "a..b"],
              lambda s: s.rpartition(".")[2] if all(s.rpartition(".")) else "none"), includes="string")

pointer("select-filter", "用回调筛选数据", "函数指针 回调",
        "根据模式统计满足条件的元素。模式 E 选偶数，模式 N 选负数，模式 S 选绝对值小于 10 的数。练习把判断函数作为参数传入计数函数。",
        A_BOUNDS + "模式是 E、N 或 S。", A_IN + "第三行给出模式。", "输出符合条件的元素个数。",
        "三个判断函数都接受一个整数并返回真假。|令计数函数的形参为 int (*test)(int)。|根据模式选取函数，把函数名传入，再用 test(a[i]) 调用它。|遍历逻辑固定，只有判断条件变化。函数指针让计数函数能复用，声明中的括号把它与返回指针的函数区分开。",
        READ + r"""char mode[2];
if (scanf("%1s", mode) != 1) return 1;
int (*test)(int) = even;
if (mode[0] == 'N') test = negative;
if (mode[0] == 'S') test = small;
printf("%d\n", count(a, n, test));""",
        cases([([1, -4, 0, 2], "E"), ([-1, 0, 1], "N"), ([-10, -9, 9, 10], "S"),
               ([0], "E"), ([1, 2], "N"), ([0, -5, 6], "S")],
              lambda d: sum({"E": x%2 == 0, "N": x < 0, "S": abs(x) < 10}[d[1]] for x in d[0]),
              lambda d: sequence(d[0])+"\n"+d[1]), HARD, setup=READ,
        helper="""int even(int x) { return x % 2 == 0; }
int negative(int x) { return x < 0; }
int small(int x) { return x > -10 && x < 10; }

int count(const int *a, int n, int (*test)(int)) {
    int result = 0;
    for (int i = 0; i < n; ++i) {
        if (test(a[i])) ++result;
    }
    return result;
}""")

ALLOC = r"""int n;
if (scanf("%d", &n) != 1 || n < 1 || n > 500) return 1;
int *a = malloc(n * sizeof *a);
if (!a) return 1;
for (int i = 0; i < n; ++i) {
    if (scanf("%d", &a[i]) != 1) {
        free(a);
        return 1;
    }
}
"""
D_BOUNDS = "1 ≤ n ≤ 500，元素绝对值不超过 1000。"

pointer("centered-smooth", "平滑传感器读数", "动态内存 malloc free",
        "按输入长度动态分配数组。首尾读数保持原值，中间每项替换为原数组中它自己和两个邻居的平均值，小数部分向零截断。",
        D_BOUNDS, A_IN, A_OUT,
        "先保留整组原始读数。|按 n 个元素申请空间，申请成功才能写入。|逐项计算后直接输出，不覆盖原值；最后释放内存。|相邻结果依赖同一份原始数据，边算边覆盖会污染后面的均值。整数除法向零截断，对负数同样适用。",
        ALLOC + r"""for (int i = 0; i < n; ++i) {
    int x = a[i];
    if (i > 0 && i + 1 < n) x = (a[i - 1] + a[i] + a[i + 1]) / 3;
    printf("%d%c", x, i == n - 1 ? '\n' : ' ');
}
free(a);""",
        cases([[1, 7, 1, 1], [8, -3], [-1], [-5, 0, 0], [0, 9, 0, 9, 0], list(range(500))],
              lambda a: row(int(sum(a[i-1:i+2])/3) if 0 < i < len(a)-1 else x
                            for i, x in enumerate(a)), sequence), includes="stdlib")

pointer("missing-tags", "哪些号码还没人领", "动态内存 calloc 标记数组",
        "共有 1 到 n 号标签。输入 m 条领取记录，重复领取同一号只算领过一次。按升序列出未领标签。",
        "1 ≤ n ≤ 500，1 ≤ m ≤ 500，所有记录在 1 到 n 之间。",
        "第一行给出 n 和 m，第二行给出 m 个领取编号。", "未领号码之间用空格分隔；全领完时输出 none。",
        "把标签号映射到一个标记数组。|使用 calloc 申请 n+1 个字节，可以让标记从全零开始。|遇到编号就标 1，读完后从 1 到 n 检查零标记。|每条记录只需设置一次标记，重复设置不会改变判断。0 号位置留空能让下标与编号一致，退出前释放空间。",
        r"""int n, m;
if (scanf("%d%d", &n, &m) != 2 || n < 1 || n > 500 || m < 1 || m > 500) return 1;
char *taken = calloc(n + 1, sizeof *taken);
if (!taken) return 1;
for (int i = 0; i < m; ++i) {
    int x;
    if (scanf("%d", &x) != 1 || x < 1 || x > n) {
        free(taken);
        return 1;
    }
    taken[x] = 1;
}
int written = 0;
for (int x = 1; x <= n; ++x) {
    if (!taken[x]) {
        if (written) putchar(' ');
        printf("%d", x);
        written = 1;
    }
}
if (!written) printf("none");
putchar('\n');
free(taken);""",
        cases([(5, [3, 1, 1]), (2, [2, 1]), (1, [1]), (3, [2]), (4, [1, 4]), (500, list(range(1, 500)))],
              lambda d: row(sorted(set(range(1, d[0]+1)) - set(d[1]))) or "none",
              lambda d: f"{d[0]} {len(d[1])}\n{row(d[1])}"), includes="stdlib")

pointer("lower-median", "排序后的下中位数", "动态内存 qsort 比较函数",
        "将读数按升序排列，取中间项。数量为偶数时取中间两项中靠左的一个。练习用标准库 qsort 排序。",
        D_BOUNDS, A_IN, "输出选中的数值。",
        "从 0 开始编号时，先推导 n 等于 3 和 4 时的位置。|比较函数要从两个 const void * 参数中分别读出整数。|用 (n−1)/2 定位左侧中项，排序完成再读取。|qsort 需要元素个数、单个元素大小和比较函数。用两个比较结果之差表示正负，可以避免直接相减在更大数据范围时溢出。",
        ALLOC + r"""qsort(a, n, sizeof *a, compare);
printf("%d\n", a[(n - 1) / 2]);
free(a);""",
        cases([[8, 3, 1, 6], [1, 8, 3], [-5], [-8, -1, -2, -3], [9, 9, 2], list(range(500, 0, -1))],
              lambda a: sorted(a)[(len(a)-1)//2], sequence), HARD, includes="stdlib",
        helper="""int compare(const void *left, const void *right) {
    int x = *(const int *)left;
    int y = *(const int *)right;
    return (x > y) - (x < y);
}""")

pointer("grow-log", "追加一批测量值", "动态内存 realloc",
        "用动态数组存储首批读数，再扩容追加第二批。已知新数组中要查询的一个位置，输出该位置上的读数。",
        "1 ≤ n,m ≤ 500，读数绝对值不超过 1000，1 ≤ k ≤ n+m。",
        "第一行 n，第二行 n 个读数，第三行 m，第四行 m 个读数，第五行查询位置 k（从 1 数）。",
        "输出追加后第 k 项的值。",
        "先根据 n 分配，读到 m 后再扩大空间。|用临时指针接收 realloc 的返回值。|扩容失败时原数组仍然有效；成功后只用新指针，从下标 n 开始写。|扩容可能移动存储位置。用临时指针能在失败时保留旧地址并释放，成功时前 n 项的内容仍保留。",
        ALLOC + r"""int m, k;
if (scanf("%d", &m) != 1 || m < 1 || m > 500) {
    free(a);
    return 1;
}
int *larger = realloc(a, (n + m) * sizeof *a);
if (!larger) {
    free(a);
    return 1;
}
a = larger;
for (int i = n; i < n + m; ++i) {
    if (scanf("%d", &a[i]) != 1) {
        free(a);
        return 1;
    }
}
if (scanf("%d", &k) != 1 || k < 1 || k > n + m) {
    free(a);
    return 1;
}
printf("%d\n", a[k - 1]);
free(a);""",
        cases([([2, 4], [9, 7], 3), ([8], [3], 1), ([-1, 0], [1], 2), ([0], [2, -4], 3),
               (list(range(500)), list(range(500, 1000)), 1000)],
              lambda d: (d[0]+d[1])[d[2]-1], lambda d: f"{sequence(d[0])}\n{sequence(d[1])}\n{d[2]}"),
        HARD, includes="stdlib")


# Structs and enums. Names in test files are invented ASCII identifiers.
def record(key, title, topics, task, bounds, stdin, stdout, lesson, code, data,
           helper, level=MID, **kwargs):
    add(key, title, RECORD, level, topics, task, bounds, stdin, stdout, lesson,
        code, data, helper=helper, **kwargs)


POINT = "typedef struct { int x, y; } Point;"
PAIR_IN = "输入四个整数 x1 y1 x2 y2。"
record("king-moves", "棋王最少走几步", "结构体 坐标 几何",
       "空棋盘上的棋王每步可向水平、竖直或斜向相邻的一格移动。给定起点 (x1,y1) 和终点 (x2,y2)，求最少步数。",
       "所有坐标均为 1 到 8 的整数。", PAIR_IN, "输出最少步数。",
       "用一个结构体把横纵坐标放在一起。|斜走一步可以同时消去两个方向各一格的距离。|先尽量走斜线，再走完剩余方向。|两个方向每步至多各缩短一格，所以较大的坐标差给出步数下界。先斜走再直走刚好可以达到这个下界。",
       r"""Point from, to;
if (scanf("%d%d%d%d", &from.x, &from.y, &to.x, &to.y) != 4) return 1;
int dx = abs(from.x - to.x), dy = abs(from.y - to.y);
printf("%d\n", dx > dy ? dx : dy);""",
       cases([(1, 1, 3, 4), (8, 8, 1, 1), (4, 5, 4, 5), (7, 1, 1, 3), (2, 1, 2, 7)],
             lambda t: max(abs(t[0]-t[2]), abs(t[1]-t[3])), row),
       POINT, BASIC, includes="stdlib")

record("complex-product", "复数乘积", "结构体 函数返回值",
       "将 a+bi 与 c+di 相乘，已知 i 的平方是 −1。把实部和虚部分别作为结构体字段，尝试从函数返回乘积。",
       "四个整数绝对值均不超过 100。", "输入 a b c d。", "依次输出乘积的实部和虚部系数，以空格分隔。",
       "展开两个括号得到四项。|含两个 i 的项合并到实部。|结果的实部是 ac−bd，虚部系数是 ad+bc。|把两个字段装在同一个返回值中，就能让乘法函数只负责计算，输出留给主函数。先分别算出两个字段可避免覆盖原输入。",
       r"""Complex x, y;
if (scanf("%d%d%d%d", &x.re, &x.im, &y.re, &y.im) != 4) return 1;
Complex z = multiply(x, y);
printf("%d %d\n", z.re, z.im);""",
       cases([(1, 2, 3, 4), (0, 1, 0, 1), (0, 0, 2, -3), (-2, 1, 3, 0), (100, -100, -100, 100)],
             lambda t: row(map(int, ((z := complex(*t[:2])*complex(*t[2:])).real, z.imag))), row),
       """typedef struct { int re, im; } Complex;

Complex multiply(Complex x, Complex y) {
    Complex result;
    result.re = x.re * y.re - x.im * y.im;
    result.im = x.re * y.im + x.im * y.re;
    return result;
}""")


def rational_sum(t):
    q = Fraction(*t[:2]) + Fraction(*t[2:])
    return f"{q.numerator}/{q.denominator}"


record("fraction-add", "最简分数相加", "结构体 最大公约数 约分",
       "计算 a/b 与 c/d 的和，化成最简分数。分母始终为正，整数也要保留分母 1。",
       "−100 ≤ a,c ≤ 100，1 ≤ b,d ≤ 100。", "输入四个整数 a b c d。",
       "按 分子/分母 输出，零写成 0/1。",
       "先通分再相加。|取分子绝对值与正分母的最大公约数。|分子为零时最大公约数就是分母。|用结构体保存分子分母，计算新分母 bd 和新分子 ad+bc 后同时除以最大公约数。全程整数运算，不引入浮点误差。",
       r"""Fraction x, y, sum;
if (scanf("%d%d%d%d", &x.num, &x.den, &y.num, &y.den) != 4) return 1;
sum.num = x.num * y.den + y.num * x.den;
sum.den = x.den * y.den;
int common = gcd(abs(sum.num), sum.den);
printf("%d/%d\n", sum.num / common, sum.den / common);""",
       cases([(1, 2, 1, 3), (-1, 2, 1, 2), (1, 4, 3, 4), (0, 1, -6, 8),
              (-3, 2, -2, 3), (100, 100, 100, 100)], rational_sum, row),
       """typedef struct { int num, den; } Fraction;

int gcd(int a, int b) {
    while (b) {
        int next = a % b;
        a = b;
        b = next;
    }
    return a;
}""", includes="stdlib")


def overlap_cells(rects):
    def cells(box):
        x1, y1, x2, y2 = box
        return {(x, y) for x in range(x1, x2) for y in range(y1, y2)}
    return len(cells(rects[0]) & cells(rects[1]))


record("overlap-area", "矩形重叠面积", "结构体 嵌套结构体 几何",
       "两个矩形的边都平行于坐标轴。由各自左下角和右上角的坐标，求公共部分的面积。只接触边或顶点时记为 0。",
       "每个坐标都是 −50 到 50 的整数，x1 < x2，y1 < y2。",
       "输入两行，各给出一个矩形的 x1 y1 x2 y2。", "输出重叠面积。",
       "先在一个方向上求公共区间。|公共左边界取两个左边界中较大的一个，右边界则取较小值。|宽或高只要有一个非正，面积就是 0。|一个矩形可以用两个点表示。沿横轴、纵轴分别求重叠长度，再相乘。先判断长度是否为正可避免两个负数相乘产生错误结果。",
       r"""Box a, b;
if (!read_box(&a) || !read_box(&b)) return 1;
int w = span(a.lo.x, a.hi.x, b.lo.x, b.hi.x);
int h = span(a.lo.y, a.hi.y, b.lo.y, b.hi.y);
printf("%d\n", w * h);""",
       cases([[(0, 0, 3, 3), (1, 2, 5, 4)], [(1, 1, 2, 2), (2, 2, 4, 4)],
              [(-3, -3, 4, 4), (-1, -1, 2, 2)], [(-3, 0, -2, 1), (8, 8, 9, 9)],
              [(0, 0, 2, 1), (2, 0, 4, 1)], [(-50, -50, 50, 50)]*2], overlap_cells, table),
       POINT+r"""
typedef struct { Point lo, hi; } Box;

int read_box(Box *b) {
    return scanf("%d%d%d%d", &b->lo.x, &b->lo.y, &b->hi.x, &b->hi.y) == 4;
}

int span(int l1, int r1, int l2, int r2) {
    int left = l1 > l2 ? l1 : l2;
    int right = r1 < r2 ? r1 : r2;
    return right > left ? right - left : 0;
}""", HARD)


def records(rows):
    return f"{len(rows)}\n{table(rows)}"


record("race-winner", "找出比赛优胜者", "结构体 多关键字 比较",
       "每名选手有编号、得分和用时。得分高者优先，同分用时短者优先，仍相同则编号小者优先。",
       "1 ≤ n ≤ 50，编号为互异的 1 到 999 的整数，得分 0 到 100，用时 1 到 300 秒。",
       "第一行 n，接下来 n 行，每行给出编号、得分、用时三个整数。", "输出优胜者编号。",
       "先把一名选手的全部数据存为一条记录。|按得分、用时、编号的顺序逐项比较。|记录更好的选手时，一次复制整个结构体。|优先级高的条件一旦分出胜负，后续条件不再影响结果。遍历时维护已读选手里的最优记录，无须给整个名单排序。",
       r"""int n;
Player best = {0, 0, 0};
if (scanf("%d", &n) != 1) return 1;
for (int i = 0; i < n; ++i) {
    Player p;
    if (scanf("%d%d%d", &p.id, &p.score, &p.time) != 3) return 1;
    if (i == 0 || better(p, best)) best = p;
}
printf("%d\n", best.id);""",
       cases([[(2, 90, 30), (3, 90, 15)], [(7, 60, 2), (5, 60, 2)], [(1, 0, 300)],
              [(9, 99, 15), (3, 100, 300), (1, 80, 5)], [(6, 10, 90), (2, 10, 100)]],
             lambda a: min(a, key=lambda p: (-p[1], p[2], p[0]))[0], records),
       """typedef struct { int id, score, time; } Player;

int better(Player a, Player b) {
    if (a.score != b.score) return a.score > b.score;
    if (a.time != b.time) return a.time < b.time;
    return a.id < b.id;
}""")

record("receipt-total", "核对购物小票", "结构体 金额 格式化",
       "每种商品有单价（分）和件数。求整张小票的总金额，用元作单位，精确到分。",
       "1 ≤ n ≤ 50，每项单价为 1 到 10000 分，件数为 1 到 100 的整数。",
       "第一行 n，接下来 n 行，每行单价和件数。", "输出总金额，固定两位小数，不带单位。",
       "先全部按分计算。|单价和数量的乘积先转成 long 范围再运算。|总分数除以 100 得到元，余数用两位补零显示。|用整数保存金额可避免重复累加小数的表示误差。转换应在乘法前进行，最大总额为 50000000 分。",
       r"""int n;
long cents = 0;
if (scanf("%d", &n) != 1) return 1;
for (int i = 0; i < n; ++i) {
    Item item;
    if (scanf("%d%d", &item.price, &item.quantity) != 2) return 1;
    cents += (long)item.price * item.quantity;
}
printf("%ld.%02ld\n", cents / 100, cents % 100);""",
       cases([[(250, 2), (5, 1)], [(9, 1)], [(100, 3)], [(6, 18), (99, 5)], [(10000, 100)]*50],
             lambda a: f"{sum(x*n for x, n in a)/100:.2f}", records),
       "typedef struct { int price, quantity; } Item;", BASIC)


def follow(instructions):
    point, direction = 0j, 1j
    for command in instructions:
        if command == "F":
            point += direction
        else:
            direction *= 1j if command == "L" else -1j
    return f"{int(point.real)} {int(point.imag)}"


record("grid-navigation", "按转向指令行走", "枚举 模拟 坐标",
       "从 (0,0) 朝北出发。L 左转 90 度，R 右转 90 度，F 前进一格。北为 y 正向，东为 x 正向，转向时位置不变。",
       "1 到 100 个指令，每个指令是大写 L、R、F 之一。",
       "输入一行连续的指令。", "输出终点的 x 和 y，空格分隔。",
       "把方向按顺时针排成四个枚举值。|右转加 1，左转等价于右转三次。|用方向编号索引坐标增量表。|枚举给四个整数方向起名。用取余实现首尾相接，左转时加 3 可避免负数取余导致负下标。",
       r"""char commands[101];
if (scanf("%100s", commands) != 1) return 1;
enum Direction dir = NORTH;
int dx[4] = {0, 1, 0, -1}, dy[4] = {1, 0, -1, 0};
int x = 0, y = 0;
for (int i = 0; commands[i]; ++i) {
    if (commands[i] == 'L') dir = (enum Direction)((dir + 3) % 4);
    else if (commands[i] == 'R') dir = (enum Direction)((dir + 1) % 4);
    else {
        x += dx[dir];
        y += dy[dir];
    }
}
printf("%d %d\n", x, y);""",
       cases(["FFRFLF", "LF", "RRFF", "LR", "FRFRFRF", "F"*100], follow),
       "enum Direction { NORTH, EAST, SOUTH, WEST };")

record("parcel-events", "检查包裹流转", "枚举 状态机",
       "包裹开始为待寄。S 从待寄变为运输中，D 从运输中变为已送达，R 从已送达退回待寄。遇到当前状态不允许的操作就停止。",
       "1 到 100 个操作，字符只可能为 S、D、R。",
       "输入一行连续的操作。", "输出第一个非法操作的位置（从 1 开始），全部合法输出 0。",
       "分别给三种状态起名。|每种状态只有一个合法的后继操作。|若当前操作不匹配，直接输出其下标加 1 并结束。|用枚举记录包裹状态，每次只执行一条合法转换。最后即使停在运输中也算合法，因为题目只检查已发生的事件。",
       r"""char log[101];
if (scanf("%100s", log) != 1) return 1;
enum Status state = WAITING;
for (int i = 0; log[i]; ++i) {
    if (state == WAITING && log[i] == 'S') state = MOVING;
    else if (state == MOVING && log[i] == 'D') state = DELIVERED;
    else if (state == DELIVERED && log[i] == 'R') state = WAITING;
    else {
        printf("%d\n", i + 1);
        return 0;
    }
}
puts("0");""",
       cases(["SDRS", "SDS", "D", "SR", "SDR"*33+"R", "SD"],
             lambda s: next((i+1 for i, c in enumerate(s) if c != "SDR"[i%3]), 0)),
       "enum Status { WAITING, MOVING, DELIVERED };")


record("inventory-report", "按货号汇总库存", "结构体 数组 查找",
       "按到货先后给出货号和件数。同一货号可能多次到货，按货号第一次出现的顺序列出每种货品的总件数。",
       "1 ≤ n ≤ 50，货号为 1 到 999 的整数，每次数量为 1 到 100 的整数。",
       "第一行 n，接着 n 行，每行是货号和件数。", "每种货品输出一行，货号和总件数之间用一个空格分隔。",
       "一个货号对应一条结构体记录。|在已有记录中线性查找当前货号。|若没有找到，就在数组尾部新增记录，再累加数量。|结构体数组只为不同货号保留一条记录。按首次出现时的顺序追加，输出时直接从前往后遍历即可。",
       r"""Stock items[50];
int n, used = 0;
if (scanf("%d", &n) != 1 || n < 1 || n > 50) return 1;
for (int i = 0; i < n; ++i) {
    int id, amount;
    if (scanf("%d%d", &id, &amount) != 2) return 1;
    int j = 0;
    while (j < used && items[j].id != id) ++j;
    if (j == used) {
        items[j].id = id;
        items[j].total = 0;
        ++used;
    }
    items[j].total += amount;
}
for (int i = 0; i < used; ++i) {
    printf("%d %d\n", items[i].id, items[i].total);
}""",
       cases([[(7, 8), (1, 2), (7, 1)], [(3, 5)], [(999, 100)]*50, [(9, 1), (5, 2), (1, 3)],
              [(3, 2), (7, 1), (7, 4), (3, 2)]],
             lambda a: table((k, sum(v for x, v in a if x == k)) for k in dict.fromkeys(x for x, _ in a)),
             records),
       "typedef struct { int id, total; } Stock;")

record("middle-node", "沿链表找中间节点", "结构体 链表 快慢指针",
       "节点编号从 1 到 n，每个节点存有一个值和后继编号，后继 0 表示结束。从头节点沿链前进，求中间节点的值。节点数为偶数时取靠后的中间节点。",
       "1 ≤ n ≤ 100，节点值绝对值不超过 1000。保证从头出发不重复地经过全部节点，最后到达 0。",
       "第一行 n 和头节点编号，接着按编号从 1 到 n 给出 n 行，每行为节点值及后继编号。",
       "输出所求节点的值。",
       "编号顺序与访问顺序可能不同。|可以用结构体数组和后继指针建立链表，编号 0 对应空指针。|慢指针走一步，快指针走两步；快指针无法再走两步时停止。|快指针每轮前进两个链接，链尾之后是空指针。慢指针共前进 n/2 步，恰落在所求节点。循环先确认快指针有效再读取它的后继。",
       r"""Node nodes[101];
int n, head;
if (scanf("%d%d", &n, &head) != 2 || n < 1 || n > 100 || head < 1 || head > n) return 1;
for (int i = 1; i <= n; ++i) {
    int next;
    if (scanf("%d%d", &nodes[i].value, &next) != 2 || next < 0 || next > n) return 1;
    nodes[i].next = next ? &nodes[next] : NULL;
}
Node *slow = &nodes[head], *fast = slow;
while (fast && fast->next) {
    slow = slow->next;
    fast = fast->next->next;
}
printf("%d\n", slow->value);""",
       [("3 2\n7 0\n8 3\n9 1", 9), ("2 2\n6 0\n5 1", 6), ("1 1\n-9 0", -9),
        ("4 1\n2 3\n7 4\n3 2\n8 0", 7), ("5 4\n5 0\n4 1\n7 2\n1 5\n0 3", 7),
        ("100 1\n"+table((i, (i+1)%101) for i in range(1, 101)), 51)],
       """typedef struct Node {
    int value;
    struct Node *next;
} Node;""", HARD)

# Small projects that combine earlier topics.
def project(key, title, topics, task, bounds, stdin, stdout, lesson, code, data,
            level=HARD, **kwargs):
    add(key, title, PROJECT, level, topics, task, bounds, stdin, stdout, lesson,
        code, data, **kwargs)


project("stream-lines", "文本流中的非空行", "标准输入 EOF getchar",
        "统计标准输入里至少含一个非空格字符的行数。空行与只含空格的行不计，最后一行也可能没有换行。",
        "总计 0 到 500 个字节，只有可打印 ASCII 字符和换行符。",
        "输入若干行文本，直到输入结束。", "输出有效行数。",
        "用 getchar 逐字符读到 EOF。|用 int 保存返回值，才能区分读到的字符和 EOF。|每行第一次遇到非空格就计数，遇到换行时清除本行标志。|按行内第一个有效字符计数，不依赖行尾换行。用 int 检查 EOF 后再处理字符，可以避免误把输入结束当作字符。",
        r"""int c, counted = 0, total = 0;
while ((c = getchar()) != EOF) {
    if (c == '\n') counted = 0;
    else if (!counted && c != ' ') {
        ++total;
        counted = 1;
    }
}
printf("%d\n", total);""",
        cases(["  Hi\n \nworld", "\n  \n", "one", "  X\nY\nZ ", "8 9", "a\n"*249],
              lambda s: sum(bool(line.strip()) for line in s.splitlines())), MID)
ITEMS[-1]["testCases"][2]["input"] = "one"  # Exercise EOF immediately after a nonempty line.

project("scratch-file", "回读临时文件中的字节", "文件流 fwrite fseek fgetc",
        "将一行文本（不含换行）写入二进制临时流，然后从文件开头偏移 k 个字节读取字符。输出它的 ASCII 码。偏移从 0 开始，若恰到文件尾则输出 -1。练习使用 tmpfile，无需访问电脑文件。",
        "文本长度为 1 到 100 个可打印 ASCII 字符，0 ≤ k ≤ 文本长度。",
        "第一行文本，第二行给出整数 k。", "输出读到的字符编号或 -1。",
        "用 tmpfile 获得可读写的临时二进制流。|写入时只写文本本身，不写结束符。|用 fseek 从 SEEK_SET 定位，再用 int 接收 fgetc 的结果。|写后定位既改变文件位置，也完成更新流从写到读所需的切换。读取文件尾返回 EOF，应按题意转成 −1；最后关闭临时流。",
        LINE + r"""long k;
if (scanf("%ld", &k) != 1) return 1;
FILE *file = tmpfile();
if (!file) return 1;
if (fwrite(s, 1, (size_t)n, file) != (size_t)n || fseek(file, k, SEEK_SET) != 0) {
    fclose(file);
    return 1;
}
int c = fgetc(file);
fclose(file);
if (c == EOF && k != n) return 1;
printf("%d\n", c == EOF ? -1 : c);""",
        cases([("abc", 1), ("hi!", 3), ("C", 0), ("a B", 1), ("xyz", 2), ("0"*100, 99)],
              lambda d: ord(d[0][d[1]]) if d[1] < len(d[0]) else -1, lines))


project("score-strips", "成绩分布条形图", "分组统计 嵌套循环 格式化",
        "把 0 到 100 分的成绩分成四段，依次是 0–59、60–79、80–89、90–100。每段输出一行，每人画一个星号。",
        "1 ≤ n ≤ 100，每项为 0 到 100 的整数。", A_IN,
        "四行依次以 0:、60:、80:、90: 开头，后面紧跟对应数量的 *。无人时只输出行首和冒号。",
        "先统计每段人数，再画图。|用三个阈值判断所在的分组。|保留四个计数，即使某组为零也输出其行首。|按分数的下界顺序编号，判断成绩跨过了几个下界就知道计数应增加在哪一组。统计和展示分开更容易处理空组。",
        READ + r"""int starts[] = {0, 60, 80, 90};
int count[4] = {0};
for (int i = 0; i < n; ++i) {
    int bucket = (a[i] >= 60) + (a[i] >= 80) + (a[i] >= 90);
    ++count[bucket];
}
for (int i = 0; i < 4; ++i) {
    printf("%d:", starts[i]);
    for (int j = 0; j < count[i]; ++j) putchar('*');
    putchar('\n');
}""",
        cases([[75, 82, 91, 91], [0, 59, 60, 79, 80, 89, 90, 100], [0], [100]*100, [60, 60, 89]],
              lambda a: lines(str(l)+":"+"*"*sum(l <= x < r for x in a)
                              for l, r in [(0, 60), (60, 80), (80, 90), (90, 101)]), sequence),
        MID, setup=READ)

project("queue-calls", "窗口叫号记录", "队列 数组 模拟",
        "有一个初始为空的队列。正整数表示该号码加入队尾，0 表示柜台呼叫队首并让其离队。空队列时呼叫得到 empty。",
        "1 ≤ n ≤ 100，号码为 1 到 1000 的整数，至少有一次呼叫。",
        "第一行 n，第二行依次给出 n 条操作。", "每次呼叫输出一行，内容是被叫号码或 empty。",
        "分别记录当前队首与下一次写入的位置。|两者相等表示队列为空。|只有成功呼叫后才将队首下标加一。|一次加入只写一个数组位置，最多加入 n 次，因而本题无需搬移元素或循环使用空间。先加入的号码总是最先离开。",
        r"""int n, line[100], head = 0, tail = 0;
if (scanf("%d", &n) != 1 || n < 1 || n > 100) return 1;
for (int i = 0; i < n; ++i) {
    int action;
    if (scanf("%d", &action) != 1) return 1;
    if (action > 0) line[tail++] = action;
    else if (head == tail) puts("empty");
    else printf("%d\n", line[head++]);
}""",
        [(sequence([8, 3, 0, 0, 0]), "8\n3\nempty"), (sequence([0, 5, 0]), "empty\n5"),
         (sequence([0]), "empty"), (sequence([4, 0, 2, 6, 0]), "4\n2"),
         (sequence([9, 9, 0, 0]), "9\n9"), (sequence(list(range(1, 51))+[0]*50), lines(range(1, 51)))],
        MID)


def library_oracle(events):
    borrowed = set()
    reports = []
    for op, book in events:
        if op == "B":
            reports.append("busy" if book in borrowed else "ok")
            borrowed.add(book)
        elif op == "R":
            reports.append("ok" if book in borrowed else "idle")
            borrowed.discard(book)
        else:
            reports.append("out" if book in borrowed else "in")
    return lines(reports)


project("borrow-menu", "图书借还菜单", "菜单 分支 状态管理",
        "每本书只有一本，开始全在馆。B 尝试借书，成功输出 ok，已借出输出 busy。R 尝试还书，成功输出 ok，本来就在馆输出 idle。Q 查询在馆输出 in，借出输出 out。失败与查询都不改变状态。",
        "1 ≤ n ≤ 100，图书编号是 1 到 50 的整数。", "第一行 n，随后 n 行，每行一个操作字母和图书编号，以空格分隔。",
        "逐条输出操作结果，每行一条。",
        "给每个编号准备一个借出标志。|在改变标志前先根据旧状态输出结果。|查询只读取当前这一本的标志。|编号范围小，可以把编号直接当作下标。借书后标志一定为 1，还书后一定为 0，即使操作原本无效，写入的状态也不变。",
        r"""int n, out[51] = {0};
if (scanf("%d", &n) != 1) return 1;
for (int i = 0; i < n; ++i) {
    char op[2];
    int id;
    if (scanf("%1s%d", op, &id) != 2 || id < 1 || id > 50) return 1;
    switch (op[0]) {
        case 'B':
            puts(out[id] ? "busy" : "ok");
            out[id] = 1;
            break;
        case 'R':
            puts(out[id] ? "ok" : "idle");
            out[id] = 0;
            break;
        case 'Q':
            puts(out[id] ? "out" : "in");
            break;
    }
}""",
        cases([[("B", 1), ("Q", 1), ("B", 1), ("R", 1)], [("R", 9), ("Q", 9)],
               [("Q", 50)], [("B", 3), ("Q", 4), ("Q", 3), ("R", 3), ("Q", 3)],
               [("B", 50), ("B", 50), ("R", 50), ("R", 50)]], library_oracle, records), MID)

project("game-board", "判断棋盘上的胜者", "二维数组 字符 判断",
        "3×3 棋盘中，X 或 O 在一行、一列或一条对角线上占满三格就获胜。点号表示空格。判断已有胜者、尚未结束，还是棋盘已满且平局。",
        "每行恰有 3 个字符，只含 X、O、.，不会同时出现两个胜者。", "输入三行棋盘。",
        "有胜者输出 X 或 O；无胜者时，有空位输出 playing，已满输出 draw。",
        "先逐行逐列检查，再检查两条对角线。|三个点号连在一起不能算获胜。|在确认没有胜者之后，再依据是否有空格决定结果。|把八条线看成三元组。把三格相同且非空的逻辑写进函数，可以在每条线上复用。满盘也要先判断获胜条件。",
        r"""char board[3][4];
int empty = 0;
for (int i = 0; i < 3; ++i) {
    if (scanf("%3s", board[i]) != 1) return 1;
    for (int j = 0; j < 3; ++j) {
        if (board[i][j] == '.') empty = 1;
    }
}
char winner = '.';
for (int i = 0; i < 3; ++i) {
    if (wins(board[i][0], board[i][1], board[i][2])) winner = board[i][0];
    if (wins(board[0][i], board[1][i], board[2][i])) winner = board[0][i];
}
if (wins(board[0][0], board[1][1], board[2][2])) winner = board[1][1];
if (wins(board[2][0], board[1][1], board[0][2])) winner = board[1][1];
if (winner != '.') printf("%c\n", winner);
else puts(empty ? "playing" : "draw");""",
        [("XXX\nOO.\n...", "X"), ("XOX\nOOX\nXXO", "draw"), ("...\n...\n...", "playing"),
         ("X.O\nXO.\nO.X", "O"), ("XOO\n.X.\n..X", "X"), ("OXX\nOX.\nO..", "O"),
         ("XOX\nOXO\nXOX", "X"), ("XOX\n.O.\n.X.", "playing")],
        helper="""int wins(char a, char b, char c) {
    return a != '.' && a == b && b == c;
}""")

project("barcode-check", "补齐条码校验位", "字符串 加权求和 取模",
        "一条 13 位条码的前 12 位已知。从左到右按 1、3、1、3 交替加权，权重乘对应数字并求和。第 13 位要使这个和加上该位后成为 10 的倍数。",
        "恰好 12 个十进制数字，可能有前导零。", "输入一行条码的前 12 位。",
        "输出完整 13 位条码，不插入空格。",
        "用字符数组保留前导零。|第一个数字下标为 0，偶数下标权重是 1。|若加权和已是 10 的倍数，末位要填 0。|把每个字符减去 '0' 得到数字。先求余数，再计算补到下个整十所需的量，最后对 10 取余就能处理已整除的情况。",
        r"""char code[13];
if (scanf("%12s", code) != 1) return 1;
int sum = 0;
for (int i = 0; i < 12; ++i) {
    int weight = i % 2 ? 3 : 1;
    sum += weight * (code[i] - '0');
}
printf("%s%d\n", code, (10 - sum % 10) % 10);""",
        cases(["123456789012", "000000000000", "000000000001", "100000000000", "999999999999", "314159265358"],
              lambda s: s + str((-sum(map(int, s[::2]))-3*sum(map(int, s[1::2])))%10)), MID)

project("postfix-value", "计算后缀表达式", "栈 表达式 运算符",
        "表达式按后缀形式给出。数字放入栈，遇到 +、- 或 * 时先取出右操作数，再取出左操作数，算出结果后放回栈。处理完输出唯一剩余值。",
        "1 到 99 个字符，只含单个十进制数字和上述运算符；保证表达式合法，各步结果绝对值不超过 30000。",
        "一行连续字符，不含空格。每个数字字符独立代表一个数。", "输出表达式的整数结果。",
        "用数组和长度实现后进先出的栈。|数字入栈时先写再增加长度，出栈时先减少长度。|用 82- 检查减法的两个操作数顺序。|每个运算符把栈顶两个数替换为一个结果。先弹出的是更靠右的操作数，因此减法要用后弹出的数减先弹出的数。",
        r"""char expr[100];
int stack[100], size = 0;
if (scanf("%99s", expr) != 1) return 1;
for (int i = 0; expr[i]; ++i) {
    char c = expr[i];
    if (c >= '0' && c <= '9') {
        stack[size++] = c - '0';
    } else {
        if (size < 2) return 1;
        int right = stack[--size], left = stack[--size];
        if (c == '+') stack[size++] = left + right;
        else if (c == '-') stack[size++] = left - right;
        else stack[size++] = left * right;
    }
}
if (size != 1) return 1;
printf("%d\n", stack[0]);""",
        [("23+4*", (2+3)*4), ("82-", 8-2), ("7", 7), ("05-2*", (0-5)*2),
         ("82-31+-", (8-2)-(3+1)), ("99*99**", 81*81), ("1"*50+"+"*49, 50)])


project("triangle-rows", "逐行构造杨辉三角", "递推 数组 嵌套循环",
        "从第一行的一个 1 开始，下一行比上一行多一个数，两端均为 1，中间第 j 个数是上一行第 j−1 和第 j 个数之和。构造前 n 行，不需要居中。",
        "1 ≤ n ≤ 15。", "输入一个整数 n。", "每行一个数列，行内相邻两项用一个空格分隔。",
        "可以用一个长度 15 的数组保存当前行。|更新某一项需要上一行该项及其左边一项。|从右往左更新，可以保留还没用到的旧值。|初始把第一个位置设为 1，其余为零。按下标递减更新，新增的最右边也会自动从 0 变成 1，左侧第一个 1 始终保留。",
        r"""int n, row[15] = {1};
if (scanf("%d", &n) != 1 || n < 1 || n > 15) return 1;
for (int i = 0; i < n; ++i) {
    for (int j = i; j > 0; --j) row[j] += row[j - 1];
    for (int j = 0; j <= i; ++j) {
        printf("%d%c", row[j], j == i ? '\n' : ' ');
    }
}""",
        cases([4, 1, 2, 6, 10, 15], lambda n: table([[comb(i, j) for j in range(i+1)] for i in range(n)])),
        MID)


def covered_minutes(periods):
    return len({minute for start, end in periods for minute in range(start, end)})


project("union-minutes", "合并设备运行时段", "排序 区间合并 结构体",
        "给出同一天设备的多个运行时段 [开始,结束)，单位为分钟。时段可能重叠、包含或乱序。求至少有一个时段覆盖的总分钟数，重叠部分只算一次。",
        "1 ≤ n ≤ 100，每段都是整数，0 ≤ 开始 < 结束 ≤ 1440。",
        "第一行 n，随后 n 行，每行两个整数，依次为开始分钟和结束分钟。", "输出总分钟数。",
        "可以先按开始时间排序。|维护当前合并段的起点和终点，遇到重叠时只延长终点。|遇到间隔时结算上一段，循环结束后别漏掉最后一段。|排序后，后续区间不会从当前段左边开始，只可能被包含、延长右边界或另起一段。使用右开区间时每一段的长度是终点减起点。",
        r"""Span a[100];
int n;
if (scanf("%d", &n) != 1 || n < 1 || n > 100) return 1;
for (int i = 0; i < n; ++i) {
    if (scanf("%d%d", &a[i].start, &a[i].end) != 2) return 1;
}
qsort(a, n, sizeof *a, compare);
Span now = a[0];
int total = 0;
for (int i = 1; i < n; ++i) {
    if (a[i].start > now.end) {
        total += now.end - now.start;
        now = a[i];
    } else if (a[i].end > now.end) {
        now.end = a[i].end;
    }
}
total += now.end - now.start;
printf("%d\n", total);""",
        cases([[(4, 8), (1, 5), (10, 15)], [(0, 1), (1, 2)], [(2, 3)], [(0, 1440), (50, 60)],
               [(1, 3), (1, 10), (3, 5), (7, 12)], [(10, 20)]*100],
              covered_minutes, records), includes="stdlib",
        helper="""typedef struct { int start, end; } Span;

int compare(const void *left, const void *right) {
    const Span *a = left, *b = right;
    return a->start - b->start;
}""")


def pack(data):
    limit, goods = data
    return max(sum(v for w, v in subset) for n in range(len(goods)+1)
               for subset in combinations(goods, n) if sum(w for w, v in subset) <= limit)


project("pack-bag", "有限背包的最佳组合", "动态规划 背包 数组",
        "每件物品只有一件，给出重量和价值。背包总承重不能超过上限 W，选择若干件使总价值最大。允许什么都不装。",
        "1 ≤ n ≤ 15，1 ≤ W ≤ 100，重量和价值都是 1 到 100 的整数。",
        "第一行 n W，接着 n 行，每行给出一件物品的重量和价值。", "输出能装下的最大总价值。",
        "用数组记录每个承重上限对应的最佳价值。|对新物品，比较不选和选它之后的总价值。|从大容量向小容量更新，避免同一件被重复装入。|对每个容量 c，若能放入当前物品，就比较旧值与较小容量 c−重量的旧值加上当前价值。倒序更新保证引用的是处理当前物品之前的结果。",
        r"""int n, limit, best[101] = {0};
if (scanf("%d%d", &n, &limit) != 2 || limit < 1 || limit > 100) return 1;
for (int i = 0; i < n; ++i) {
    int weight, value;
    if (scanf("%d%d", &weight, &value) != 2 || weight < 1) return 1;
    for (int c = limit; c >= weight; --c) {
        int take = best[c - weight] + value;
        if (take > best[c]) best[c] = take;
    }
}
printf("%d\n", best[limit]);""",
        cases([(5, [(5, 8), (2, 4), (3, 5)]), (2, [(3, 7)]), (9, [(2, 6)]),
               (4, [(2, 9), (2, 9)]), (10, [(5, 9), (6, 10), (4, 8)]), (100, [(6, 100)]*15)],
              pack, lambda d: f"{len(d[1])} {d[0]}\n{table(d[1])}"))


def dictionary(words):
    return table((word, words.count(word)) for word in sorted(set(words)))


project("word-index", "按字典序整理词频", "字符串 结构体 排序 strcmp",
        "把小写英文单词整理成一张词频表。相同单词合并，按字典序从小到大列出每个不同单词及其出现次数。前缀相同时短词在前。",
        "1 ≤ n ≤ 50，每个单词含 1 到 20 个 ASCII 小写英文字母。",
        "第一行 n，随后 n 行，每行一个单词。", "每个不同单词输出一行，单词与次数之间用一个空格分隔。",
        "可以先把所有单词排序，让相同词彼此相邻。|使用 strcmp 比较内容，不能用两个数组的地址判断相等。|从每一组的第一个词出发，查找下一个不同的词或数组末尾。|用带字符数组的结构体保存单词，排序时移动整条记录。排序之后按连续区间扫描，区间长度就是这个单词的出现次数。",
        r"""int n;
Word words[50];
if (scanf("%d", &n) != 1 || n < 1 || n > 50) return 1;
for (int i = 0; i < n; ++i) {
    if (scanf("%20s", words[i].text) != 1) return 1;
}
qsort(words, n, sizeof *words, compare);
int i = 0;
while (i < n) {
    int end = i + 1;
    while (end < n && strcmp(words[i].text, words[end].text) == 0) ++end;
    printf("%s %d\n", words[i].text, end - i);
    i = end;
}""",
        cases([["sun", "air", "sun"], ["ant", "an", "a"], ["one"], ["x"]*50,
               ["z"*20, "z", "a"*20], ["a", "b", "a", "c", "b", "c", "b"]],
              dictionary, lambda a: f"{len(a)}\n{lines(a)}"), includes="stdlib string",
        helper="""typedef struct { char text[21]; } Word;

int compare(const void *left, const void *right) {
    const Word *a = left, *b = right;
    return strcmp(a->text, b->text);
}""")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify the bank without writing it")
    args = parser.parse_args()
    if args.check:
        stored = json.loads(BANK.read_text(encoding="utf8"))
        if stored != ITEMS:
            keys = {q["id"]: q for q in ITEMS}
            changed = [q["id"] for q in stored if keys.pop(q["id"], None) != q]
            raise SystemExit(f"Advanced bank drift: {changed + list(keys) or 'order changed'}")
    else:
        with BANK.open("w", encoding="utf8", newline="\n") as out:
            json.dump(ITEMS, out, ensure_ascii=False, indent=2)
            out.write("\n")
    print(f"Advanced: {len(ITEMS)} exercises, {sum(len(q['testCases']) for q in ITEMS)} cases")


if __name__ == "__main__":
    main()
