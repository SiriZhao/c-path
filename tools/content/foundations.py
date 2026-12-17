"""Generate original C·Path programming tasks. Run from any directory with Python 3.10+.

Keep each input list beside a separate Python specification, never run the
reference C program to obtain expected values. Fixed-output prompts declare a
single literal answer. Outputs are exact (the comparator tolerates a final LF).
"""
import argparse
import calendar
import hashlib
import itertools
import json
import math
from decimal import ROUND_HALF_UP, Decimal
from fractions import Fraction
from pathlib import Path
from textwrap import indent

ROOT = Path(__file__).resolve().parents[2]
DEST = "src/data/originals-foundations.json"
FIRST, VAR, IF, LOOP, FUNC, CHAR = ("第一段输出", "变量与表达式", "条件与分支",
                                  "循环与模拟", "函数与递归", "字符与类型")
EASY, BASIC, MORE, HARD = "入门", "基础", "进阶", "挑战"


def program(body, helpers="", extra=""):
    header = "#include <stdio.h>\n" + extra
    if helpers:
        header += "\n" + helpers.strip() + "\n"
    code = indent(body.strip("\n"), "    ")
    return f"{header}\nint main(void) {{\n{code}\n    return 0;\n}}\n"


def read(names, ctype="int", token="%d"):
    """Declare and read one group of fields, with conversion count checked."""
    values = names.split()
    fields = ", ".join(values)
    args = ", ".join("&" + v for v in values)
    fmt = " ".join([token] * len(values))
    return f'{ctype} {fields};\nif (scanf("{fmt}", {args}) != {len(values)}) return 1;\n'


def cases(data, oracle):
    result = []
    for row in data:
        fields = row if isinstance(row, tuple) else (row,)
        stdin = " ".join(map(str, fields))
        answer = str(oracle(*fields))
        result.append((stdin + "\n" if fields else "", answer + "\n"))
    return result


def make(slug, title, chapter, level, topics, prompt, inputs, outputs, bounds,
         hints, explanation, body, tests, *, helpers="", starter="", starter_helpers="", extra=""):
    steps = hints.split("|")
    assert len(set(steps)) == len(steps) == 3, slug
    assert len({i for i, _ in tests}) == len(tests), slug
    assert len(tests) >= 5 or (len(tests) == 1 and tests[0][0] == ""), slug
    ref = program(body, helpers, extra)
    return {
        "id": "orig-" + slug, "title": title, "chapter": chapter, "difficulty": level,
        "topics": topics.split("、"), "statement": prompt, "constraints": bounds,
        "inputFormat": inputs, "outputFormat": outputs, "hints": steps, "explanation": explanation,
        "starterCode": program(starter, starter_helpers, extra), "referenceSolution": ref,
        "examples": [{"input": i, "output": o} for i, o in tests[:2]],
        "testCases": [{"id": f"case-{k}", "input": i, "expectedOutput": o}
                   for k, (i, o) in enumerate(tests, 1)],
        "source": "C·Path Originals / 原创基础练习", "sourceKind": "original",
        "reviewStatus": "reviewed", "contentStatus": "ready-for-local-judge",
        "testVersion": "foundations-v1", "author": "C·Path maintainers",
        "provenance": {"path": DEST, "sha256": hashlib.sha256(ref.encode()).hexdigest(),
                        "readmeScore": "", "contentStatus": "C·Path authored content"},
    }


def introduction():
    yield make("escape-path", "把路径写进字符串", FIRST, EASY, "转义、字符串字面量、puts",
               r'输出带英文双引号的路径 "C:\new\test.c"。让反斜杠原样显示。',
               "无输入。", "一行，保留路径两侧的双引号。", "路径中的字母区分大小写。",
               r'先数一数结果里有哪些特殊字符。|字符串中的 \n 和 \t 有其他含义。|反斜杠写作 \\，英文双引号写作 \"。',
               r'编译器先解读字符串中的转义序列，puts 再打印解读后的内容并换行。若把 \new 直接写进字符串，\n 会变成换行，下一行从 ew 开始。',
               r'puts("\"C:\\new\\test.c\"");', cases([()], lambda: r'"C:\new\test.c"'))

    yield make("repair-print", "修好两行倒计时", FIRST, EASY, "编译错误、分号、换行",
               "运行起始代码，读一读编译诊断。修好语法后，把挤在一起的倒计时拆成两行。",
               "无输入。", "第一行输出 3 2 1，第二行输出 Go!。", "数字间只有一个空格，两行行末都不加空格。",
               "第一条诊断附近，上一句结束了吗？|每次函数调用后要写分号。|可在第一段文本末尾加换行符，也可使用自动换行的输出函数。",
               r'编译器有时读到下一条语句才发现前一句缺少分号。修复后若仍然只有一行，是因为源码中的换行不会变成输出中的换行，printf 需要显式的 \n。',
               'puts("3 2 1");\nputs("Go!");', cases([()], lambda: "3 2 1\nGo!"),
               starter='printf("3 2 1")\nprintf("Go!");')

    yield make("progress-sign", "打印下载百分比", FIRST, EASY, "printf、格式占位符、百分号",
               "读取一个整数进度，把它接在 Loaded 后面，并在数字后打印百分号。",
               "一个整数 p。", "一行，形如 Loaded 42%（半角百分号）。", "0 ≤ p ≤ 100。",
               "起始代码已经读入进度，先试着打印变量。|在格式字符串中用 %d 表示十进制整数。|要让 printf 输出一个百分号，在格式中写两个连续的百分号。",
               "格式字符串里的 %d 消耗一个 int 参数，%% 只输出一个符号，不会再读取参数。用 0 和 100 检查数字长度改变时格式是否仍正确。",
               read("p") + r'printf("Loaded %d%%\n", p);',
               cases([42, 0, 1, 99, 100], lambda p: f"Loaded {p}%"), starter=read("p"))

    yield make("boarding-ticket", "补齐取票号", FIRST, EASY, "字段宽度、补零、格式化输出",
               "取票机的每个取票号由前缀 T- 和四位十进制数字组成。位数不足时在左边补 0。",
               "一个整数 n。", "一行取票号。", "0 ≤ n ≤ 9999。",
               "数一数示例中前缀占几位。|字段宽度只管数字部分，%4d 会在左边补空格。|在宽度数字前加 0 就能改为补零。",
               "宽度表示最少占多少位，不是截取多少位。这里保证 n 不超过四位，因此 %04d 恰好填满四位。前缀放在占位符外。",
               read("n") + r'printf("T-%04d\n", n);',
               cases([7, 413, 0, 20, 1000, 9999], lambda n: f"T-{n:04}"), starter=read("n"))


def expressions():
    yield make("box-remainder", "装满几盒", VAR, EASY, "整数除法、取余",
               "把 n 枚棋子装进容量相同的盒子，每盒装 k 枚。只封满盒，余下的棋子留在桌上。",
               "两个整数 n 和 k。", "满盒数和剩余枚数，用一个空格分隔。", "0 ≤ n ≤ 100000，1 ≤ k ≤ 100。",
               "先拿 17 枚棋子试着每 5 枚分一组。|正整数相除时，小数部分会舍去。|余数用 % 求得，可用 满盒数 × k + 余数 检查。",
               "非负整数除法给出完整分组数。余数一定比 k 小，刚好装完时是 0。两个结果之间只输出一个空格。",
               read("n k") + r'printf("%d %d\n", n / k, n % k);',
               cases([(17, 5), (4, 6), (0, 8), (60, 10), (100000, 1), (1099, 100)], lambda n, k: "{} {}".format(*divmod(n, k))))

    yield make("sheet-count", "双面打印用纸", VAR, EASY, "向上取整、整数除法",
               "打印机一张纸的正反面各能印一页。打印 p 页文稿，最少需要多少张纸？",
               "一个整数 p。", "输出用纸张数。", "0 ≤ p ≤ 100000。",
               "分别画出 4 页和 5 页的摆放方式。|最后的单面也占用一整张纸。|先算完整的两页组，再把余下的一页算进去。",
               "p / 2 是印满两面的张数。p % 2 只能是 0 或 1，正好是最后一张单面纸是否存在。空文稿不需要纸。",
               read("p") + r'printf("%d\n", p / 2 + p % 2);',
               cases([5, 4, 1, 0, 99999, 100000], lambda p: math.ceil(p / 2)))

    yield make("duration-clock", "秒表换算", VAR, BASIC, "单位换算、整除、补零",
               "把用时秒数转换为时、分、秒。小时部分不折算成天。",
               "一个整数 s。", "按 HH:MM:SS 格式输出，三段都用两位数字。", "0 ≤ s ≤ 359999。",
               "一小时有 3600 秒。|去掉整小时之后，剩余秒数不足 3600。|从余量里再分出整分钟和不到一分钟的秒数。",
               "先除以 60 得到总分钟，再对 60 取余可得到钟面上的分钟。用 %02d 补齐每段，尤其注意整点附近的 3599 和 3600 秒。",
               read("s") + r'printf("%02d:%02d:%02d\n", s / 3600, s / 60 % 60, s % 60);',
               cases([3723, 61, 0, 59, 60, 3599, 3600, 86400, 359999],
                     lambda s: "{:02d}:{:02d}:{:02d}".format(s // 3600, *divmod(s % 3600, 60))))

    yield make("week-shift", "隔几天是星期几", VAR, BASIC, "周期、取余、编号",
               "星期一至星期日依次编号 1 到 7。已知今天的编号，计算经过 d 天后的编号。经过 0 天仍是今天。",
               "两个整数 w 和 d，分别为今天的编号和天数。", "一个 1 到 7 之间的整数。", "1 ≤ w ≤ 7，0 ≤ d ≤ 100000。",
               "思考星期日的下一天怎样回到 1。|把编号临时减 1，周期就从 0 开始。|加天数后对 7 取余，最后还原编号。",
               "对 7 取余只能得到 0 到 6。先把 1 到 7 对应到这七个值，可以避免星期日错误地显示为 0。",
               read("w d") + r'printf("%d\n", (w - 1 + d) % 7 + 1);',
               cases([(7, 1), (2, 5), (1, 0), (7, 7), (4, 15), (6, 100000)],
                     lambda w, d: (w + d) % 7 or 7))

    yield make("tens-place", "找出十位数字", VAR, EASY, "数位、整数除法",
               "读取非负整数，只输出它的十位数字。只有个位数时，把十位看作 0。",
               "一个整数 n。", "一个十进制数字。", "0 ≤ n ≤ 1000000000。",
               "用 824 举例，真正需要的是 2。|除以 10 可以丢掉原来的个位。|留下新数的个位，去掉更高位。",
               "先做整数除法，原十位移动到个位；再除以 10 求余，高位被丢弃。只有一位时，第一步已经得到 0。",
               read("n") + r'printf("%d\n", n / 10 % 10);',
               cases([824, 3, 0, 10, 99, 101, 999999991, 1000000000], lambda n: f"{n:02}"[-2]))

    yield make("balance-ledger", "修复账本更新顺序", VAR, BASIC, "赋值、复合赋值、执行顺序",
               "余额先增加一笔存款，再翻倍，最后扣除手续费。起始代码把三步顺序写错了，请修正。",
               "三个整数，初始余额 b、存款 d、手续费 f，单位为分。", "输出最终余额，允许负数。",
               "0 ≤ b, d, f ≤ 100000。",
               "先给三步标上先后顺序。|翻倍时应包括存款，不能包括手续费。|用 +=、*=、-= 各更新一次同一变量。",
               "每次复合赋值都用当前的余额计算新值。比如余额 10 分，存入 3 分后是 13，翻倍后是 26，扣 1 分还剩 25。调换两步不一定等价。",
               read("b d f") + 'b += d;\nb *= 2;\nb -= f;\n' + r'printf("%d\n", b);',
               cases([(10, 3, 1), (0, 0, 7), (0, 1, 0), (1, 0, 1), (100000, 100000, 100000), (9, 10, 38)],
                     lambda b, d, f: 2 * (b + d) - f),
               starter=read("b d f") + 'b -= f;\nb *= 2;\nb += d;\n' + r'printf("%d\n", b);')

    yield make("rotate-values", "三个变量轮流换位", VAR, BASIC, "临时变量、赋值、数据流",
               "三个座位上的编号初始为 a、b、c。所有人同时向右换一个座位，最右边的人回到最左边。尝试先更新变量，再按原顺序打印。",
               "三个整数 a、b、c。", "输出换位后的三个编号，以空格分隔。", "每个编号在 1 到 999 之间，允许重复。",
               "画箭头表示每个旧值去哪。|赋值会覆盖目标变量的旧值。|先用临时变量保存 c，再从右往左依次赋值。",
               "如果先把 a 赋给 b，就找不回原来的 b。先保存会被覆盖的 c，再让 c 接收 b、b 接收 a，最后把临时值交给 a。输出测试检查最终排列。",
               read("a b c") + 'int saved = c;\nc = b;\nb = a;\na = saved;\n' + r'printf("%d %d %d\n", a, b, c);',
               cases([(2, 5, 9), (1, 1, 3), (999, 1, 2), (5, 4, 4), (9, 7, 9), (15, 15, 15)],
                     lambda *triple: " ".join(map(str, triple[-1:] + triple[:-1]))))

    yield make("weighted-score", "按权重算总评", VAR, BASIC, "浮点除法、加权平均、printf",
               "作业占总评的 20%，实验占 30%，考试占 50%。根据三项整数成绩计算总评。",
               "按顺序输入作业、实验、考试的分数。", "输出总评，保留一位小数。", "每项均为 0 到 100 的整数。",
               "先考虑只有考试得 100 时，总评是多少。|各项乘权重后再求和。|把权重写成 2、3、5，最后除以浮点数 10.0。",
               "权重和为 10。用整数计算加权和后，只在最后一步进行浮点除法，可以避免每项单独整除带来的精度损失。",
               read("work lab exam") + 'double score = (2 * work + 3 * lab + 5 * exam) / 10.0;\n' + r'printf("%.1f\n", score);',
               cases([(80, 91, 70), (0, 0, 100), (100, 100, 100), (1, 0, 0), (0, 1, 0), (0, 0, 0)],
                     lambda *s: f"{sum(x * w for x, w in zip(s, (.2, .3, .5))):.1f}"))

    yield make("tile-border", "给照片加边框", VAR, BASIC, "括号、面积差、表达式",
               "长 w、宽 h 的照片四周向外加厚度为 t 的边框，四角补齐成矩形。只计算边框部分的面积。",
               "三个整数 w、h、t。", "输出面积整数。", "1 ≤ w, h ≤ 1000，0 ≤ t ≤ 100。",
               "先画原照片和外矩形。|水平方向有左右两条边，竖直方向同理。|从外矩形的面积中减去原面积，避免重复数角。",
               "外矩形的长和宽都增加 2t，计算乘积前要先用括号括住各自的和。t 为 0 时，内外面积相等。",
               read("w h t") + 'int outer = (w + 2 * t) * (h + 2 * t);\n' + r'printf("%d\n", outer - w * h);',
               cases([(6, 4, 1), (1, 1, 2), (8, 7, 0), (1000, 1000, 100), (2, 20, 5), (6, 9, 3)],
                     lambda w, h, t: 2 * t * (w + h + 2 * t)))

    yield make("line-midpoint", "数轴上的中点", VAR, EASY, "平均值、负数、浮点数",
               "两个路标位于数轴的整数位置 a 和 b。计算正好位于两者中间的位置。",
               "两个整数 a、b。", "输出中点坐标，保留一位小数。", "−1000000 ≤ a, b ≤ 1000000。",
               "中点到两端的距离相等。|两端相加的结果可能是奇数。|分母写成 2.0，避免先做整数除法。",
               "把和除以 2.0 时，和会转成浮点数。如果先除以整数 2，即使结果赋给 double，半个单位也已经丢掉了。",
               read("a b") + r'printf("%.1f\n", (a + b) / 2.0);',
               cases([(-3, 4), (-1, 0), (2, 2), (-9, -6), (1000000, -1000000), (0, 11)],
                     lambda a, b: f"{a + (b-a)/2:.1f}"))

    yield make("signed-division", "把负坐标向原点对齐", VAR, BASIC, "负数、整数除法、余数",
               "一条数轴上，每隔 k 个单位设一个格点，原点也是格点。将坐标 x 向原点移动到遇到的第一个格点。原本就在格点上时保持不动。",
               "两个整数 x 和 k。", "输出对齐后的坐标。", "−10000 ≤ x ≤ 10000，1 ≤ k ≤ 100。",
               "坐标为 −7、格距为 3 时应对齐到 −6。|整数除法向零截断，恰好能求出沿原点方向保留的完整格数。|从 x 减去它对 k 的余数，也能得到所需的整倍数。",
               "C 的非零余数与被除数同号。−7 除以 3，商向零截断为 −2，余数为 −1。−7 减去 −1 就回到 −6。正负坐标可以使用同一个表达式。",
               read("x k") + r'printf("%d\n", x - x % k);',
               cases([(-7, 3), (7, 3), (-9, 3), (0, 7), (-1, 100), (10000, 7), (-10000, 1)],
                     lambda x, k: math.trunc(x/k) * k))

    yield make("paint-ratio", "配出指定浓度", VAR, BASIC, "比例、浮点数、格式化输出",
               "把 a 毫升原液与 b 毫升水混合，假设体积可相加。求原液所占的百分比。",
               "两个整数 a 和 b。", "输出百分比的数值，保留两位小数，不输出百分号。",
               "0 ≤ a, b ≤ 100，a + b > 0。测试数据避开恰好位于舍入中点的值。",
               "分母是混合后的总体积。|原液量可以为 0，也可以占全部。|先乘以 100.0，再除以总体积。",
               "如果先算 a / (a + b)，当混合物含水时整数商恒为 0。乘以 100.0 能在除法开始前就让计算使用浮点数。",
               read("a b") + r'printf("%.2f\n", 100.0 * a / (a + b));',
               cases([(1, 2), (2, 1), (0, 100), (100, 0), (1, 7), (97, 4), (100, 100)],
                     lambda a, b: f"{a/(a+b):.2%}"[:-1]))

    yield make("line-intercept", "整点落在直线上吗", VAR, BASIC, "关系运算、乘法、坐标",
               "给出斜率 k、截距 b 和平面上的点 (x, y)。判断这个点是否在直线 y = kx + b 上。",
               "按顺序输入四个整数 k、b、x、y。", "在直线上输出 1，否则输出 0。", "四个整数的绝对值不超过 1000。",
               "把横坐标代入直线公式。|C 中乘法要显式写出星号。|比较相等用 ==，比较结果可以直接用 %d 输出。",
               "赋值号 = 会改写变量，关系式 == 只产生 0 或 1。先求出预测的纵坐标，再与实际纵坐标比较，可以逐步定位算错的位置。",
               read("k b x y") + 'int expected = k * x + b;\n' + r'printf("%d\n", expected == y);',
               cases([(2, 3, 4, 11), (-2, 3, 4, 11), (0, 0, -1, 0), (0, -5, 7, 5),
                      (-3, -4, -5, 11), (1000, -1000, 1000, 0)], lambda k, b, x, y: int(y-b == k*x)))


def branches():
    branch = exercise(IF, BASIC)

    yield branch("clamp-level", "把音量限制在区间内", "分支、闭区间",
                 "音量低于下限时调到下限，高于上限时调到上限，其他情况维持原值。",
                 "三个整数 x、lo、hi，分别是原音量、下限和上限。", "输出调节后的音量。",
                 "0 ≤ x ≤ 100，0 ≤ lo ≤ hi ≤ 100。",
                 "先在数轴上标出上下限。|只有落在两端外侧时才需要修改。|直接改写 x，所有分支共用一次输出。",
                 "先比较下限，再比较上限。两个端点都在允许区间内。当上下限相同时，所有音量都会被调到同一个值。",
                 read("x lo hi") + 'if (x < lo) x = lo;\nelse if (x > hi) x = hi;\n' + r'printf("%d\n", x);',
                 [(5, 8, 20), (80, 10, 40), (31, 20, 60), (0, 0, 100), (100, 8, 100), (44, 13, 13)],
                 lambda x, lo, hi: min(max(x, lo), hi), EASY)

    yield branch("meeting-overlap", "共同空闲多久", "区间交集、条件运算符",
                 "两人的空闲时间分别从 a 分到 b 分、从 c 分到 d 分。求两人同时空闲的时长。恰好首尾相接的时长为 0。",
                 "四个整数 a、b、c、d，均从当天零点起算。", "共同空闲的分钟数。",
                 "0 ≤ a < b ≤ 1440，0 ≤ c < d ≤ 1440。",
                 "画两条横线表示空闲时间。|重叠部分以较晚的开始时间为起点。|较早的结束时间若不晚于起点，则没有重叠。",
                 "两人都开始空闲后才有交集，任意一人结束时交集就结束了。用结束减去起点，如果结果为负，应改为 0。",
                 read("a b c d") + 'int start = a > c ? a : c;\nint end = b < d ? b : d;\n' + r'printf("%d\n", end > start ? end - start : 0);',
                 [(10, 23, 18, 30), (4, 10, 10, 20), (0, 1440, 100, 200), (1, 3, 6, 10),
                  (30, 90, 10, 80), (13, 50, 0, 100), (6, 9, 6, 9)],
                 lambda a, b, c, d: len(set(range(a, b)) & set(range(c, d))))

    yield branch("median-reading", "取三个读数的中间值", "比较交换、中位数",
                 "传感器连续读了三次。将三个数从小到大排列，输出排在中间的那个数，重复出现的数也分别占一个位置。",
                 "三个整数 a、b、c。", "输出中间值。", "−10000 ≤ a, b, c ≤ 10000。",
                 "如果 a 已经是最小值，只需比较哪两个数？|先让 a 和 b 有序，再用 a 与 c 比较，让最小值留在 a。|剩下两数中较小的就是中间值。",
                 "交换时用临时变量保留旧值。前两次比较确定最小值，第三次比较选择第二小的数。含相等读数时也不必单独分类。",
                 read("a b c") + '''if (a > b) {
    int t = a;
    a = b;
    b = t;
}
if (a > c) {
    int t = a;
    a = c;
    c = t;
}
''' + r'printf("%d\n", b < c ? b : c);',
                 [*itertools.permutations([0, 4, -8]), (1, 1, 2), (-8, -2, -2), (5, 5, 5)],
                 lambda *v: sorted(v)[1])

    yield branch("safe-quotient", "检查整除条件", "短路求值、除数为零、逻辑与",
                 "给定 a 和 b，只有在 b 不为 0 且 a 能被 b 整除时，才允许执行一次分组。请判断能否分组。",
                 "两个整数 a 和 b。", "允许输出 yes，否则输出 no。", "−10000 ≤ a, b ≤ 10000。",
                 "先想想对 0 取余会发生什么。|逻辑与从左到右先检查左操作数。|把 b 非零的判断放在取余之前。",
                 "对 0 取余是未定义行为。&& 的左侧为假时不会再计算右侧，因此可以先保护除数，再检查余数。按位与 & 没有这个保证。",
                 read("a b") + 'if (b != 0 && a % b == 0) puts("yes");\nelse puts("no");',
                 [(12, 3), (9, 0), (0, 0), (-10, 5), (0, -3), (7, 2), (6, -4)],
                 lambda a, b: "yes" if b and (a / b).is_integer() else "no", EASY)

    yield branch("admission-rule", "实验室准入", "逻辑或、逻辑与、括号",
                 "进入实验室必须完成培训，还需满足两个条件中的至少一个，持有预约或有老师陪同。根据三项标记判断能否进入。",
                 "三个整数 t、r、g，分别表示培训、预约、陪同。1 表示是，0 表示否。",
                 "可以进入输出 allow，否则输出 deny。", "每个标记只能是 0 或 1。",
                 "没有培训时，其他标记都不能改变结论。|预约和陪同是二选一，也可以都有。|用括号把逻辑或括起来，再与培训标记做逻辑与。",
                 "逻辑与的优先级高于逻辑或。如果省略括号，陪同可能绕过培训要求。用 t 为 0、g 为 1 的情况检查这个错误。",
                 read("t r g") + 'puts(t && (r || g) ? "allow" : "deny");',
                 list(itertools.product([1, 0], [0, 1], [1, 0])),
                 lambda t, r, g: "allow" if (t+r == 2 or t+g == 2) else "deny", EASY)

    yield branch("point-region", "坐标点的归属", "嵌套分支、坐标轴",
                 "按数学坐标系判断点属于原点、坐标轴还是象限。右上方为第 1 象限，逆时针依次编号。",
                 "两个整数 x 和 y。", "原点输出 origin，其余轴上点输出 x-axis 或 y-axis，其他点输出象限编号。",
                 "−1000 ≤ x, y ≤ 1000。",
                 "原点同时满足两条轴的条件，先处理它。|在 x 轴上的点，纵坐标为 0。|两坐标都非零时，先按横坐标分左右，再按纵坐标分上下。",
                 "先排除边界，余下的判断就无需反复检查等于 0 的情况。两坐标都为负时位于左下方，即第 3 象限。",
                 read("x y") + '''if (x == 0 && y == 0) puts("origin");
else if (y == 0) puts("x-axis");
else if (x == 0) puts("y-axis");
else if (x > 0) puts(y > 0 ? "1" : "4");
else puts(y > 0 ? "2" : "3");''',
                 [(1, -4), (0, 9), (0, 0), (1, 1), (-3, 8), (-1, -2), (-5, 0), (0, -8)],
                 lambda x, y: {0:"origin", 1:"x-axis", 2:"y-axis", 3:"1", 4:"x-axis",
                               6:"2", 8:"y-axis", 9:"4", 12:"3"}[(x > 0) + 2*(y > 0) + 4*(x < 0) + 8*(y < 0)])

    yield branch("zone-fares", "按年龄计算票价", "多路分支、折扣",
                 "全价票 20 元。未满 6 岁或年满 70 岁免票，其他未满 18 岁或年满 60 岁的乘客半价，其余乘客全价。",
                 "一个整数年龄。", "输出应付的整数元数。", "0 ≤ 年龄 ≤ 120。",
                 "先找免费年龄段。|免票的人也可能落在半价条件里。|用 else if 只在不免票的前提下判断半价。",
                 "按优惠幅度从高到低判断，避免同一人享受两次折扣。条件中的未满要写成小于，年满应包含等号。",
                 read("age") + 'if (age < 6 || age >= 70) puts("0");\nelse if (age < 18 || age >= 60) puts("10");\nelse puts("20");',
                 [5, 6, 0, 17, 18, 59, 60, 69, 70, 120],
                 lambda age: 10*((6 <= age < 70) + (18 <= age < 60)), EASY)

    yield branch("meter-charge", "分档计算电费", "分段计费、累进计算",
                 "前 100 度每度 50 分，第 101 到 200 度每度 65 分，超过 200 度的部分每度 90 分。按各档实际用量计算总费用。",
                 "一个整数 n，表示本月用电度数。", "输出总费用，单位为分。", "0 ≤ n ≤ 10000。",
                 "用 101 度做检查，只有最后一度按 65 分收费。|第二档全部用完也只有 100 度。|跨入第三档时，先加上前两档用满的费用。",
                 "分档收费只把超出的部分按新单价计算。用整数分可以精确表示金额。也可以把每个分界点前后相邻两次账单相减，核对差额。",
                 read("n") + '''int cost;
if (n <= 100) cost = n * 50;
else if (n <= 200) cost = 5000 + (n - 100) * 65;
else cost = 11500 + (n - 200) * 90;
''' + r'printf("%d\n", cost);',
                 [101, 250, 0, 99, 100, 199, 200, 201, 10000],
                 lambda n: sum(50 if i < 100 else 65 if i < 200 else 90 for i in range(n)))

    yield branch("month-days", "本月有几天", "switch、闰年、合并分支",
                 "按公历计算指定年月的天数。闰年的 2 月有 29 天，平年只有 28 天。闰年能被 400 整除，或能被 4 整除但不能被 100 整除。",
                 "两个整数，依次为年份和月份。", "输出天数。", "1 ≤ 年份 ≤ 9999，1 ≤ 月份 ≤ 12。",
                 "先将月份按 28 或 29 天、30 天、31 天分类。|只有 2 月需要检查年份。|4、6、9、11 月可以让多个 case 共用一段代码。",
                 "多个连续的 case 标签可以共用同一条输出语句。执行完一类月份的操作后，要用 break 避免继续执行其他月份的分支。",
                 read("y m") + '''switch (m) {
    case 2:
        if (y % 400 == 0 || (y % 4 == 0 && y % 100 != 0)) puts("29");
        else puts("28");
        break;
    case 4: case 6: case 9: case 11:
        puts("30");
        break;
    default:
        puts("31");
}''',
                 [(2024, 2), (1900, 2), (2000, 2), (1, 2)] + [(2023, m) for m in range(1, 13)],
                 lambda y, m: calendar.monthrange(y, m)[1])

    yield branch("cyclic-game", "石头剪刀布", "枚举情况、平局",
                 "两人同时出拳，0 表示石头，1 表示剪刀，2 表示布。石头胜剪刀，剪刀胜布，布胜石头。判断结果。",
                 "两个整数 a、b，依次表示两人的出拳。", "第一人赢输出 A，第二人赢输出 B，平局输出 draw。",
                 "a、b 只能是 0、1 或 2。",
                 "相同手势先判平局。|列出第一人获胜的三种组合。|排除平局和第一人获胜后，其余情况都是第二人获胜。",
                 "列举获胜组合比直接比较编号大小可靠。布能胜石头，而石头能胜剪刀，编号没有简单的大小关系。分支覆盖全部九种组合。",
                 read("a b") + '''if (a == b) puts("draw");
else if ((a == 0 && b == 1) || (a == 1 && b == 2) || (a == 2 && b == 0))
    puts("A");
else puts("B");''',
                 list(itertools.product(range(3), repeat=2)),
                 lambda a, b: ("draw", "A", "B")[(b-a) % 3])

    yield branch("signal-cycle", "路口信号灯", "取余、半开区间、周期",
                 "信号灯从第 0 秒起变绿。每轮先绿 30 秒，再黄 5 秒，最后红 25 秒，随后立即开始下一轮。判断第 t 秒开始时的颜色。",
                 "一个整数 t。", "输出 green、yellow 或 red。", "0 ≤ t ≤ 1000000000。",
                 "先算一轮的总长度。|对周期取余，得到本轮已经过去的秒数。|在第 30 秒已经转黄，第 35 秒已经转红。",
                 "每一段包含起点而不包含终点。先判断余数小于 30，再判断小于 35，就能把交界时刻归入新颜色。整周期的余数为 0。",
                 read("t") + 'int s = t % 60;\nif (s < 30) puts("green");\nelse if (s < 35) puts("yellow");\nelse puts("red");',
                 [34, 61, 0, 29, 30, 35, 59, 60, 95, 1000000000],
                 lambda t: (["green"]*30 + ["yellow"]*5 + ["red"]*25)[t % 60])

    yield branch("overnight-time", "跨午夜的用时", "时间差、边界",
                 "给出同一时区的开始和结束时刻。用时不超过 24 小时，结束早于开始表示跨午夜，相同时按 0 分钟处理。",
                 "四个整数 h1、m1、h2、m2，分别为开始和结束的时与分。", "输出经过的分钟数。",
                 "小时在 0 到 23 之间，分钟在 0 到 59 之间。",
                 "先把每个时刻换算成从零点起的分钟数。|结束时刻减去开始时刻，观察差值的符号。|负差值加上一天的分钟数，相等时不要加。",
                 "两个时刻都在 0 到 1439 分钟之间，一次加 1440 就可以修正负差值。比如 23:59 到 00:00，差值是 −1439，修正后刚好 1 分钟。",
                 read("h1 m1 h2 m2") + 'int diff = (h2 - h1) * 60 + m2 - m1;\nif (diff < 0) diff += 1440;\n' + r'printf("%d\n", diff);',
                 [(23, 59, 0, 0), (8, 40, 9, 10), (0, 0, 0, 0), (0, 0, 23, 59), (1, 12, 1, 11), (14, 0, 19, 0)],
                 lambda a, b, c, d: ((60*c+d)-(60*a+b)) % 1440)

    yield branch("unit-root", "一次方程的整数解", "零系数、分类讨论、整除",
                 "给定整数 a 和 b，找出满足 a × x + b = 0 的所有整数解。注意 a 也可能等于 0。",
                 "两个整数 a、b。", "有唯一整数解时输出该整数，无整数解输出 none，所有整数都符合时输出 all。",
                 "−1000 ≤ a, b ≤ 1000。",
                 "先把 a 为 0 的情况拿出来。|a 非零时，a 必须整除 b 才有整数解。|把常数项移到右边，注意变号。",
                 "a 为 0 时，等式只取决于 b 是否为 0。只有确认 a 非零后才能取余和做除法。余数非 0 时即使有实数解，也没有整数解。",
                 read("a b") + 'if (a == 0) puts(b == 0 ? "all" : "none");\nelse if (b % a != 0) puts("none");\nelse ' + r'printf("%d\n", -b / a);',
                 [(3, 9), (2, 3), (0, 0), (0, 3), (1, 0), (-2, 8), (-5, -5), (1000, 1)],
                 lambda a, b: "all" if not a and not b else next((x for x in range(-1000, 1001) if a*x+b == 0), "none"), MORE)

    yield branch("board-color", "棋盘格同色判断", "奇偶性、坐标",
                 "棋盘中上下左右相邻格子的颜色不同，共两种颜色。给出两个格子的行列编号，判断颜色是否相同。",
                 "四个整数 r1、c1、r2、c2。", "同色输出 same，异色输出 different。",
                 "行列编号都在 1 到 8 之间，可以是同一格。",
                 "沿一行走一步会换一次颜色。|再沿一列走一步就会回到原色。|把格子的行号加列号，比较两个和的奇偶性。",
                 "每横移或纵移一格，行列之和的奇偶性都翻转一次，恰好与颜色同步。无需知道左上角究竟是哪一种颜色。",
                 read("a b c d") + 'puts((a + b) % 2 == (c + d) % 2 ? "same" : "different");',
                 [(1, 1, 2, 2), (1, 1, 2, 1), (8, 8, 1, 1), (2, 5, 2, 5), (3, 2, 3, 7), (7, 6, 8, 2)],
                 lambda a, b, c, d: ("same", "different")[(abs(c-a)+abs(d-b)) % 2], EASY)

    yield branch("circle-hit", "点和圆的位置关系", "平方距离、多路分支",
                 "圆心在原点，半径为 r。判断点 (x, y) 位于圆内、圆上还是圆外。",
                 "三个整数 x、y、r。", "分别输出 inside、on 或 outside。", "−1000 ≤ x, y ≤ 1000，1 ≤ r ≤ 1000。",
                 "画出点与圆心的连线。|用勾股定理得到距离的平方。|距离和半径都非负，可以直接比较平方。",
                 "比较整数平方能避免求平方根带来的舍入误差。横纵坐标为负也不影响距离。半径与距离完全相等时要单独输出 on。",
                 read("x y r") + 'int d = x * x + y * y;\nif (d < r * r) puts("inside");\nelse if (d == r * r) puts("on");\nelse puts("outside");',
                 [(3, 4, 5), (0, 0, 1), (-4, 2, 3), (-3, -4, 6), (0, -5, 5), (1000, 1000, 1000)],
                 lambda x, y, r: "inside" if math.hypot(x, y) < r else "on" if math.hypot(x, y) == r else "outside")

    yield branch("cash-change", "找零时硬币够吗", "贪心、有限库存、条件运算符",
                 "要找回 n 元，有若干枚 5 元和 1 元硬币。每枚只能用一次。若能正好找零，求最少需要的硬币数。",
                 "三个整数 n、a、b，a 是 5 元硬币数，b 是 1 元硬币数。", "输出最少枚数，无法找零输出 -1。",
                 "0 ≤ n, a, b ≤ 1000。",
                 "一枚 5 元硬币可以替换五枚 1 元硬币。|大硬币用量既不能超过库存，也不能让金额超过 n。|剩下的钱数就是需要的 1 元硬币数，检查是否够用。",
                 "尽量多拿 5 元硬币既能减少总枚数，又能减少对 1 元硬币的需求。如果这样还缺 1 元硬币，少拿大硬币也无法解决。",
                 read("n a b") + 'int fives = n / 5;\nif (fives > a) fives = a;\nint ones = n - 5 * fives;\n' + r'printf("%d\n", ones <= b ? fives + ones : -1);',
                 [(13, 2, 5), (9, 2, 3), (0, 0, 0), (5, 0, 5), (10, 4, 1), (13, 1, 8), (1000, 1000, 1000)],
                 lambda n, a, b: min((i+n-5*i for i in range(a+1) if 0 <= n-5*i <= b), default=-1), MORE)


def exercise(chapter, default):
    def build(key, title, topics, prompt, inputs, outputs, bounds, hints, explanation,
              body, data, oracle, level=default, **kw):
        return make(key, title, chapter, level, topics, prompt, inputs, outputs, bounds,
                    hints, explanation, body, cases(data, oracle), **kw)
    return build


def loops():
    loop = exercise(LOOP, BASIC)

    yield loop("descending-clock", "倒计时到零", "for、逆序、分隔符",
               "从 n 开始逐一减 1，直到显示 0。", "整数 n。", "一行倒计时，数字间一个空格，行末无空格。",
               "0 ≤ n ≤ 50。",
               "先想想 n 为 0 时应显示什么。|循环变量每轮减小，使用有符号整数。|除最后一个数外，每次输出后加一个空格。",
               "从 n 到 0 一共输出 n + 1 个数。把空格放在相邻数字之间，最后只需补一个换行。",
               read("n") + '''for (int i = n; i >= 0; i--) {
    printf("%d", i);
    if (i > 0) putchar(' ');
}
putchar('\\n');''', [3, 0, 1, 7, 10, 50], lambda n: " ".join(map(str, reversed(range(n+1)))), EASY)

    yield loop("stride-points", "按步长取样", "for、步长、区间",
               "从起点 a 开始，每隔 d 米设置一个标记，走过 b 就停止。终点只有恰好被走到时才标记。",
               "三个整数 a、b、d。", "逐行输出标记位置。", "0 ≤ a ≤ b ≤ 100，1 ≤ d ≤ 20。",
               "第一个标记总在 a。|每轮前进 d 而非 1。|先检查当前位置是否仍在终点以内，再输出。",
               "循环的第三部分可以是任意更新表达式。d 为正，当前位置每轮都会增加，因此最终会走出区间。",
               read("a b d") + r'for (int x = a; x <= b; x += d) printf("%d\n", x);',
               [(2, 8, 3), (1, 7, 4), (0, 0, 5), (1, 2, 20), (95, 100, 1), (0, 100, 17)],
               lambda a, b, d: "\n".join(str(x) for x in range(a, b+1) if (x-a)%d == 0), EASY)

    yield loop("alternating-total", "交替加减", "累加器、奇偶",
               "从 1 写到 n，奇数前是加号，偶数前是减号。计算 1 − 2 + 3 − 4 + … 的结果。",
               "整数 n。", "输出计算结果。", "1 ≤ n ≤ 10000。",
               "用 3 和 4 分别手算一次。|循环遍历每个整数。|根据当前加数奇偶决定是加还是减。",
               "符号由每个 i 决定，不能只看 n。每一对相邻项之和都是 −1，若 n 为奇数，最后还有一个未配对的正数。",
               read("n") + '''int sum = 0;
for (int i = 1; i <= n; i++) {
    if (i % 2) sum += i;
    else sum -= i;
}
printf("%d\\n", sum);''',
               [3, 4, 1, 2, 9999, 10000], lambda n: (n+1)//2 if n % 2 else -n//2, EASY)

    yield loop("skip-seven", "跳过报数", "continue、逻辑或",
               "从 1 报到 n。遇到 7 的倍数或个位是 7 的数就跳过。其余数字都正常报出，计算正常报数的总和。",
               "整数 n。", "一个整数总和。", "1 ≤ n ≤ 10000。",
               "17 的个位是 7，14 是 7 的倍数。|满足任一条件就进入下一轮。|把累加语句放在 continue 之后。",
               "continue 让剩下的循环体不再执行，for 仍会更新计数器。7 同时满足两条规则，也只能被跳过一次。",
               read("n") + '''int sum = 0;
for (int i = 1; i <= n; i++) {
    if (i % 7 == 0 || i % 10 == 7) continue;
    sum += i;
}
printf("%d\\n", sum);''',
               [7, 17, 1, 14, 70, 77, 10000],
               lambda n: sum(i for i in range(1, n+1) if i%7 and str(i)[-1] != "7"))

    yield loop("daily-target", "存够车费的第一天", "while、累加、停止条件",
               "第 1 天存 1 元，第 2 天存 2 元，此后每天比前一天多存 1 元。从 0 元起步，到哪一天累计金额首次不低于目标？",
               "目标金额 n。", "天数，目标是 0 时输出 0。", "0 ≤ n ≤ 1000000。",
               "用 6 元和 7 元两个目标检查。|不足目标时进入下一天。|先增加天数，再把这一天的存款加入总额。",
               "循环条件表达还要继续存钱的情况。金额等于目标时已经达标，应立刻结束，避免多算一天。",
               read("n") + '''int day = 0, saved = 0;
while (saved < n) {
    day++;
    saved += day;
}
printf("%d\\n", day);''',
               [6, 7, 0, 1, 2, 3, 1000000], lambda n: math.ceil((math.sqrt(8*n+1)-1)/2))

    yield loop("stop-at-zero", "遇零结束的账单", "break、哨兵值、输入循环",
               "按顺序读取收支记录，累加第一个 0 之前的所有数。0 表示账单结束，忽略它之后的记录。",
               "一行由空格分隔的整数，至少有一个 0。", "输出收支合计。",
               "共 1 到 100 个整数，每个数的绝对值不超过 10000。",
               "记录数不固定，不需要提前知道个数。|scanf 每读到一个整数就处理一次。|若当前值为 0，立即 break。",
               "把 0 当作哨兵。循环检查读取是否成功，读取后先检查哨兵再累加。这样负数能正常计入，后面的账单不会被误加。",
               '''int x, sum = 0;
while (scanf("%d", &x) == 1) {
    if (x == 0) break;
    sum += x;
}
printf("%d\\n", sum);''',
               [(5, -2, 0, 9), (0, 1, 0), (1, 0), (0,), (-2, -3, 0), (10000,)*99 + (0,)],
               lambda *xs: sum(xs[:xs.index(0)]))

    yield loop("full-packs", "能完成几次兑换", "while、模拟、余量",
               "起初有 n 张票根。每交回 k 张票根可兑换一张新票，使用后得到 1 张票根。求最多可兑换多少张新票。",
               "两个整数 n 和 k。", "输出兑换次数。", "0 ≤ n ≤ 10000，2 ≤ k ≤ 100。",
               "一次兑换实际少了几张票根？|够 k 张才可以兑换。|每轮票根减少 k − 1，次数增加 1。",
               "使用后得到的票根可以反复参与兑换。k 至少为 2，票根每轮净减少，循环最终一定结束。起初的票根不算新票。",
               read("n k") + '''int count = 0;
while (n >= k) {
    n -= k - 1;
    count++;
}
printf("%d\\n", count);''',
               [(10, 3), (2, 3), (0, 5), (5, 5), (6, 3), (10000, 2)], lambda n, k: max(0, (n-1)//(k-1)))

    yield loop("square-floor", "铺成最大的正方形", "while、整数平方根",
               "用 n 块单位方砖铺一个实心正方形，允许有剩余。请计算最大整数边长及剩余方砖数。",
               "非负整数 n。", "边长和剩余块数，空格分隔。", "0 ≤ n ≤ 1000000。",
               "边长为 s 时要用 s 的平方块砖。|检查下一种更大的正方形能否铺成。|只在下一种仍然可行时增加边长。",
               "循环始终保存可行边长。退出时再长 1 就会超过 n，因此当前值最大。输入上界保证下一边长的平方也不会溢出。",
               read("n") + 'int s = 0;\nwhile ((s + 1) * (s + 1) <= n) s++;\n' + r'printf("%d %d\n", s, n - s * s);',
               [17, 25, 0, 1, 8, 999999, 1000000], lambda n: f"{math.isqrt(n)} {n-math.isqrt(n)**2}")

    yield loop("digit-frequency", "指定数字出现几次", "do-while、数位分解",
               "数一数非负整数 n 的标准十进制写法中数字 d 出现多少次。0 自己由一个 0 组成。",
               "整数 n、d。", "输出出现次数。", "0 ≤ n ≤ 1000000000，0 ≤ d ≤ 9。",
               "只比较当前个位和 d。|不论是否相等，都要去掉已经检查过的一位。|用先执行再判断的循环覆盖输入 0。",
               "do-while 在第一次判断前一定处理一位。每一轮都从最低位开始，去掉末尾的 0 时不要提前停止。",
               read("n d") + '''int count = 0;
do {
    if (n % 10 == d) count++;
    n /= 10;
} while (n != 0);
printf("%d\\n", count);''',
               [(1002, 0), (0, 0), (0, 1), (123, 4), (99999, 9), (1000000000, 0), (201202, 2)],
               lambda n, d: str(n).count(str(d)))

    yield loop("monotone-digits", "从左到右不下降", "相邻比较、数位、提前退出",
               "判断整数的十进制数字从左到右是否始终不下降。相邻两位相同也符合条件。",
               "非负整数 n。", "符合输出 yes，否则输出 no。", "0 ≤ n ≤ 1000000000。",
               "1129 符合，1203 不符合。|可以从右往左同时看个位和十位。|若当前十位大于个位，就已经找到反例。",
               "每轮比较一对相邻数字，然后去掉个位。只剩一位时停止，不必再和虚构的前导零比较。单个数字一定符合。",
               read("n") + '''int ok = 1;
while (n >= 10) {
    if (n / 10 % 10 > n % 10) {
        ok = 0;
        break;
    }
    n /= 10;
}
puts(ok ? "yes" : "no");''',
               [1129, 1203, 0, 9, 99, 21, 1000000000, 123456789, 2134],
               lambda n: "yes" if list(str(n)) == sorted(str(n)) else "no")

    yield loop("divisor-list", "按序列出正因数", "枚举、整除",
               "从小到大列出所有可以整除 n 的正整数，包括 1 和 n。",
               "正整数 n。", "每个正因数占一行，不能重复。", "1 ≤ n ≤ 10000。",
               "从最小的候选因数开始。|用 n 对候选数取余。|每个候选数只检查一次，余数为 0 时立即输出。",
               "递增枚举保证顺序，也避免平方数的平方根被打印两次。1 的因数只有 1，测试时应看到一行。",
               read("n") + 'for (int i = 1; i <= n; i++) {\n    ' + r'if (n % i == 0) printf("%d\n", i);' + '\n}',
               [12, 1, 13, 36, 64, 10000],
               lambda n: "\n".join(map(str, sorted({v for d in range(1, math.isqrt(n)+1) if not n%d for v in (d, n//d)}))), EASY)

    yield loop("factor-breakdown", "分解质因数", "试除、嵌套循环",
               "把 n 写成若干个素数的乘积。按从小到大的顺序输出各个因子，重复使用的素数要重复输出。",
               "整数 n。", "所有质因数，之间用 * 连接，不加空格。", "2 ≤ n ≤ 100000。",
               "先不断除以 2，再试 3。|同一因数只要还能整除就继续使用。|输出首个因数时不写星号，以后把星号写在因数之前。",
               "从 2 递增试除。某个合数的更小质因数已经被除尽，因此它不会再整除当前剩余部分。余量为 1 时分解完成。",
               read("n") + '''int first = 1;
for (int d = 2; n > 1; d++) {
    while (n % d == 0) {
        if (!first) putchar('*');
        printf("%d", d);
        first = 0;
        n /= d;
    }
}
putchar('\\n');''',
               [12, 97, 2, 64, 99, 2310, 99991, 100000],
               {12:"2*2*3", 97:"97", 2:"2", 64:"2*2*2*2*2*2", 99:"3*3*11", 2310:"2*3*5*7*11",
                99991:"99991", 100000:"2*2*2*2*2*5*5*5*5*5"}.__getitem__, MORE)

    yield loop("hollow-frame", "空心字符框", "嵌套循环、边界、字符输出",
               "打印 h 行 w 列的空心方框。边缘用 #，内部用英文句点 .。一行或一列也属于合法的框。",
               "两个整数 h、w。", "输出 h 行，每行恰好 w 个字符。", "1 ≤ h, w ≤ 20。",
               "先检查一行里要打印多少个字符。|四条边分别对应四个等号判断。|只要行或列位于边界，就打印 #，每行结束换行。",
               "外层循环控制行，内层循环控制列。把四种边界用逻辑或连接，同一个角只输出一次。高度为 1 时所有位置都在第一行。",
               read("h w") + '''for (int i = 0; i < h; i++) {
    for (int j = 0; j < w; j++) {
        int edge = i == 0 || j == 0 || i == h - 1 || j == w - 1;
        putchar(edge ? '#' : '.');
    }
    putchar('\\n');
}''',
               [(3, 5), (1, 4), (1, 1), (5, 1), (2, 3), (6, 4), (20, 20)],
               lambda h, w: "\n".join(["#"*w] + [("#" + "."*max(w-2,0) + "#")[:w]]*(h-2) + ["#"*w]*(h>1)))

    yield loop("right-stairs", "右对齐的阶梯", "嵌套循环、前导空格",
               "用星号画 n 级阶梯。第 i 行恰好有 i 个星号，各行最右边的星号在同一列。",
               "一个整数 n。", "每行恰好 n 个字符，左侧用空格补齐。", "1 ≤ n ≤ 30。",
               "最后一行有几个空格？|第 i 行先输出 n − i 个空格。|再输出 i 个星号并换行。",
               "每一行里，空格数和星号数之和恒为 n。两个内层循环先后执行，换行符只应放在这两个循环之后。",
               read("n") + '''for (int i = 1; i <= n; i++) {
    for (int j = 0; j < n - i; j++) putchar(' ');
    for (int j = 0; j < i; j++) putchar('*');
    putchar('\\n');
}''', [4, 1, 2, 5, 10, 30], lambda n: "\n".join(("*"*i).rjust(n) for i in range(1,n+1)))

    yield loop("snake-table", "蛇形编号", "嵌套循环、奇偶行、格式",
               "给 h 行 w 列的座位依次编号。第一行从左往右填 1 到 w，第二行从右往左继续填，以后每行改变方向。",
               "两个整数 h 和 w。", "从上到下逐行输出。同行相邻编号用一个空格分隔。", "1 ≤ h, w ≤ 12。",
               "先算一行里最小的编号。|从 0 开始计行，偶数行从小到大。|奇数行第一个编号最大，从右侧倒数列偏移量。",
               "第 i 行之前已有 i × w 个编号。该行内部的编号从 1 到 w 或从 w 到 1。只需根据行号奇偶选择偏移量，无需保存整张表。",
               read("h w") + '''for (int i = 0; i < h; i++) {
    for (int j = 0; j < w; j++) {
        int offset = i % 2 ? w - j : j + 1;
        if (j > 0) putchar(' ');
        printf("%d", i * w + offset);
    }
    putchar('\\n');
}''',
               [(3, 4), (2, 3), (1, 1), (4, 1), (1, 7), (5, 2), (12, 12)],
               lambda h, w: "\n".join(" ".join(map(str, list(range(i+1, i+w+1))[::(-1)**(i//w)])) for i in range(0, h*w, w)), MORE)

    yield loop("two-dice", "两枚骰子的点数", "双重枚举、计数",
               "红、蓝两枚骰子各有 n 面，每面点数分别为 1 到 n。求点数之和为 s 的有序结果数。",
               "两个整数 n、s。", "输出结果数，红蓝互换后点数不同的结果分别计数。", "1 ≤ n ≤ 100，0 ≤ s ≤ 201。",
               "固定红骰子的点数，蓝骰子可以出现哪些点数？|内外两层分别枚举蓝色和红色。|只有两个点数相加等于 s 时才增加计数。",
               "每一对点数对应唯一一次循环体执行，天然区分红蓝骰子。可用最小总点数 2 与最大总点数 2n 检查边界。",
               read("n s") + '''int count = 0;
for (int red = 1; red <= n; red++) {
    for (int blue = 1; blue <= n; blue++) {
        if (red + blue == s) count++;
    }
}
printf("%d\\n", count);''',
               [(6, 7), (6, 11), (1, 2), (4, 0), (4, 9), (4, 2), (4, 8), (100, 101)],
               lambda n, s: max(0, n-abs(n+1-s)))

    yield loop("water-tank", "水箱何时注满", "模拟、提前退出、无解判断",
               "空水箱容量为 h 升。每天先注入 a 升，若达到容量立刻停止，否则夜间漏掉 b 升，最多漏到空。求第一次注满是第几天。",
               "三个整数 h、a、b。", "输出天数，永远无法注满时输出 -1。", "1 ≤ h, a ≤ 10000，0 ≤ b ≤ 10000。",
               "第一天就可能注满。|若第一天未满且每天漏水不少于注水，则以后也不可能。|每天注水后先检查容量，再考虑漏水。",
               "不能只用容量除以每日净增量，因为最后一天不再漏水。排除无解后，每个完整的昼夜都会积累正水量，因此可以直接循环模拟。",
               read("h a b") + '''if (a < h && a <= b) {
    puts("-1");
    return 0;
}
int day = 1, water = a;
while (water < h) {
    water = water - b + a;
    day++;
}
printf("%d\\n", day);''',
               [(10, 4, 1), (10, 3, 3), (1, 3, 5), (4, 4, 4), (10000, 2, 1), (9, 4, 0), (5, 1, 2)],
               lambda h, a, b: 1 if h<=a else -1 if a<=b else 1 + math.ceil((h-a)/(a-b)), MORE)

    yield loop("fold-paper", "折纸厚度", "倍增、while、循环不变量",
               "纸张厚度为 t 微米，每对折一次厚度翻倍。要达到至少 h 微米，需要对折几次？忽略实际折叠限制。",
               "两个整数 t、h。", "输出最少对折次数。", "1 ≤ t, h ≤ 1000000000。",
               "原始厚度已经满足时无需折叠。|每次厚度乘 2。|只在厚度严格小于目标时继续对折。",
               "折 k 次后的厚度等于初始值乘以 2 的 k 次幂。每次进入循环时当前厚度小于十亿，翻倍后仍在本环境的 int 范围内。",
               read("t h") + 'int count = 0;\nwhile (t < h) {\n    t *= 2;\n    count++;\n}\n' + r'printf("%d\n", count);',
               [(3, 20), (10, 5), (8, 8), (1, 1024), (1, 1025), (1, 1000000000), (999999999, 1000000000)],
               lambda t, h: ((h-1)//t).bit_length(), EASY)

    yield loop("wind-turns", "风向改变几次", "流式处理、状态更新、continue",
               "记录风速，正数表示东风，负数表示西风，0 表示无风。忽略所有无风时刻后，每当风向与上一个有风时刻不同就计一次。求改变次数。",
               "先输入 n，随后输入 n 个整数，以空格分隔。", "输出风向改变次数。", "1 ≤ n ≤ 100，每次读数在 −1000 到 1000 之间。",
               "思考 3、0、−1 是否改变了风向。|遇到 0 时跳过，不修改上一个风向。|保存上一个非零读数，两个读数异号时乘积为负。",
               "用初值 0 表示还没有风向记录。第一个非零读数与初值相乘为 0，不会增加计数。之后每个非零值只需和前一个非零值比较一次。给定范围内相乘不会溢出。",
               read("n") + '''int prev = 0, count = 0;
for (int i = 0; i < n; i++) {
    int x;
    if (scanf("%d", &x) != 1) return 1;
    if (x == 0) continue;
    if (x * prev < 0) count++;
    prev = x;
}
printf("%d\\n", count);''',
               [(5, 1, 0, -2, 3, 4), (1, 0), (5, 1, 2, 3, 4, 1), (4, 0, 0, -2, 2), (3, 0, -1, -2),
                (4, -1000, 1000, -3, 1), (7, 1, 2, 0, 4, 5, 6, -1)],
               lambda n, *a: max(0, len(list(itertools.groupby(x>0 for x in a if x))) - 1), MORE)

    yield loop("first-breach", "首次超出预算", "前缀和、break",
               "给出预算和按时间发生的若干笔开销。找出累计开销首次严格超过预算的是第几笔。",
               "依次输入预算 b、笔数 n 和 n 个开销金额，均为空格分隔的整数。", "输出从 1 开始的笔号，从未超过输出 0。",
               "0 ≤ b ≤ 100000，1 ≤ n ≤ 100，每笔金额为 0 到 10000。",
               "预算恰好用尽不算超出。|每次读一笔并立即加到累计值。|首次超出时保存笔号并退出循环。",
               "用初值 0 表示暂时没有超支，以 1 为第一个笔号。首次超支后立即结束能保留最早的位置，后续数据不再影响答案。",
               read("b n") + '''int total = 0, index = 0;
for (int i = 1; i <= n; i++) {
    int amount;
    if (scanf("%d", &amount) != 1) return 1;
    total += amount;
    if (total > b) {
        index = i;
        break;
    }
}
printf("%d\\n", index);''',
               [(10, 4, 8, 2, 1, 9), (8, 2, 5, 3), (0, 1, 1), (0, 2, 0, 1), (8, 3, 2, 3, 4),
                (100000, 1, 10000), (10, 3, 11, 11, 11)],
               lambda b, n, *a: next((i for i in range(1,n+1) if sum(a[:i])>b),0))

    yield loop("primitive-triples", "找出整边直角三角形", "枚举、去重、剪枝",
               "周长为 p 的直角三角形有几种不同的正整数边长组合？忽略边的排列顺序，不要求互质。",
               "一个整数 p。", "输出符合的组合数。", "3 ≤ p ≤ 300。",
               "约定两条直角边 a ≤ b，斜边 c > b。|一旦定下 a 和 b，第三边就由周长唯一决定。|若 c 不大于 b，就不必再增大 b。用平方关系检验其余组合。",
               "约定顺序消除重复；周长约束省去第三层枚举。每对候选值只要验证 a² + b² = c² 即可，整数平方比较不会引入舍入误差。",
               read("p") + '''int count = 0;
for (int a = 1; a <= p / 3; a++) {
    for (int b = a; b < p; b++) {
        int c = p - a - b;
        if (c <= b) break;
        if (a * a + b * b == c * c) count++;
    }
}
printf("%d\\n", count);''',
               [12, 120, 3, 24, 25, 60, 300],
               lambda p: sum(math.hypot(a,b) == p-a-b for a,b in itertools.combinations(range(1,p),2)), HARD)


def functions():
    task = exercise(FUNC, BASIC)

    yield task("compound-call", "把结果再交给函数", "参数、返回值、嵌套调用",
               "定义 f(x) = x² − 2。输入一个整数 x，先调用一次 f，再把结果作为第二次调用的实参。输出两次结果。",
               "一个整数 x。", "一行输出 f(x) 和 f(f(x))，之间用一个空格。", "−100 ≤ x ≤ 100。",
               "先给 f 选好参数和返回值类型。|第一次调用的结果可存在局部变量里。|第二次传入这个局部变量，不要仍然传原来的 x。",
               "每次进入 f，形参都会接收本次传入的值。比如 x 为 3，第一次返回 7，接着用 7 计算得到 47。函数只负责计算，输出交给 main。",
               read("x") + 'int y = f(x);\n' + r'printf("%d %d\n", y, f(y));',
               [3, -2, 0, 1, 100, -100], lambda x: f"{x**2-2} {x**4-4*x*x+2}", EASY,
               helpers="int f(int x) {\n    return x * x - 2;\n}")

    yield task("distance-via", "绕行取件多走几步", "函数复用、绝对值、参数顺序",
               "方格路网上每步只能横移或纵移一个单位。小林从 A 出发到 B，途中必须先到 C 取件。求最短绕行路线比直接从 A 到 B 多走几步。",
               "六个整数，依次是 A、B、C 的横纵坐标。", "输出额外步数。", "每个坐标都在 −1000 到 1000 之间。",
               "两个点之间至少要走横向差和纵向差之和。|写一个求两点距离的函数供三段路线复用。|取件路线先走 A 到 C，再走 C 到 B，最后减去直接路线。",
               "每个方向的坐标差都应先取绝对值。把同一段计算封装成函数，减少坐标写错的机会。当 C 就在某条最短路线上时，额外步数是 0。",
               read("a b c d e f") + '''int via = distance(a, b, e, f) + distance(e, f, c, d);
printf("%d\\n", via - distance(a, b, c, d));''',
               [(0,0,3,4,1,1), (0,0,3,4,5,7), (-1,0,-1,0,1,1), (2,5,3,7,2,5),
                (-1000,-1000,-1000,-1000,1000,1000), (2,1,-4,0,-2,3)],
               lambda a,b,c,d,e,f: 2*sum(max(0,min(x,y)-z,z-max(x,y)) for x,y,z in ((a,c,e),(b,d,f))),
               helpers='''int distance(int x1, int y1, int x2, int y2) {
    int dx = x1 - x2, dy = y1 - y2;
    if (dx < 0) dx = -dx;
    if (dy < 0) dy = -dy;
    return dx + dy;
}''')

    yield task("reduce-fraction", "化成最简分数", "最大公约数、函数调用、符号处理",
               "把分数 a/b 约成最简分数，负号只放在分子上，0 写作 0/1。即使结果是整数也要显示分母。",
               "两个整数 a 和 b。", "按 分子/分母 的形式输出，不留空格。", "−10000 ≤ a, b ≤ 10000，b ≠ 0。",
               "先把分母变成正数，分子也同步变号。|对分子绝对值和分母求最大公约数。|两者同时除以这个公约数，分子为 0 也适用。",
               "欧几里得算法对非负整数求公约数。分子为 0 时，最大公约数正好等于分母，所以约分后得到 0/1。符号只需在调用前处理一次。",
               read("a b") + '''if (b < 0) {
    a = -a;
    b = -b;
}
int d = gcd(a < 0 ? -a : a, b);
printf("%d/%d\\n", a / d, b / d);''',
               [(6, -8), (0, -11), (7, 13), (-16, -4), (-3, 5), (10000, 10000), (121, -33)],
               lambda a, b: f"{Fraction(a,b).numerator}/{Fraction(a,b).denominator}",
               helpers='''int gcd(int a, int b) {
    if (b == 0) return a;
    return gcd(b, a % b);
}''')

    yield task("perfect-range", "区间里的完全数", "因数、判定函数、区间",
               "正整数若等于其所有小于自身的正因数之和，就称为完全数。找出闭区间内的所有完全数。例如 6 = 1 + 2 + 3。",
               "两个整数 a、b。", "按递增顺序每行输出一个完全数，若没有则只输出 none。", "1 ≤ a ≤ b ≤ 1000。",
               "先写判断一个整数的函数。|小于本身的因数最多只到它的一半。|主函数记录有没有打印过数字，以决定是否输出 none。",
               "把每个候选数的因数和放在函数局部变量中，每次调用时从 0 重新计算。1 没有小于自身的正因数，不能算完全数。",
               read("a b") + '''int found = 0;
for (int i = a; i <= b; i++) {
    if (perfect(i)) {
        printf("%d\\n", i);
        found = 1;
    }
}
if (!found) puts("none");''',
               [(1,30), (7,27), (1,1), (6,6), (28,496), (1,1000), (500,999)],
               lambda a, b: "\n".join(str(i) for i in (6,28,496) if a<=i<=b) or "none", MORE,
               helpers='''int perfect(int n) {
    int sum = 0;
    for (int i = 1; i <= n / 2; i++) {
        if (n % i == 0) sum += i;
    }
    return sum == n;
}''')

    yield task("static-number", "只给成功的操作编号", "静态局部变量、作用域、调用次数",
               "收到 n 个操作，成功记为 1，失败记为 0。只在成功时调用编号函数，按成功的先后顺序发放从 1 开始的编号。失败输出 0，不消耗编号。",
               "先输入整数 n，再输入 n 个成功标记，以空格分隔。", "每次操作输出一行编号或 0。",
               "1 ≤ n ≤ 100，标记只取 0 或 1。",
               "失败不应让编号递增。|普通局部变量每次调用都会重新初始化。|函数内用 static int 声明计数器，让下一次调用保留上一次的值。",
               "静态局部变量的名字只在函数体内可用，但对象在整个程序运行期间一直存在。计数器只初始化一次。重新运行程序时，又会从初值开始。",
               read("n") + '''for (int i = 0; i < n; i++) {
    int ok;
    if (scanf("%d", &ok) != 1) return 1;
    printf("%d\\n", ok ? next_id() : 0);
}''',
               [(5, 1, 0, 1, 1, 0), (3, 0, 0, 1), (1, 1), (1, 0), (4, 1, 1, 1, 1), (3, 0, 0, 0)],
               lambda n, *xs: "\n".join(str(sum(xs[:i+1]) if x else 0) for i,x in enumerate(xs)),
               helpers='''int next_id(void) {
    static int last = 0;
    last++;
    return last;
}''')

    yield task("discount-return", "找回丢失的返回值", "值传递、返回值、改错",
               "每件商品减免 d 元，减后最低价为 0。起始代码调用了折扣函数，输出却没有变化。修改调用处，输出原价和优惠后的价格。",
               "商品原价 p 和减免额 d，均为整数。", "原价和优惠价，用一个空格分隔。", "0 ≤ p, d ≤ 10000。",
               "运行样例，观察 p 有无变化。|形参 price 是 p 的副本。|用另一个变量接收函数返回值，保留 p 以便一起输出。",
               "调用时传给 price 的是 p 的值。函数内改写 price 不会影响 main 里的 p。把返回值存到新的局部变量，就能同时显示新旧价格。",
               read("p d") + 'int sale = discount(p, d);\n' + r'printf("%d %d\n", p, sale);',
               [(50, 8), (6, 10), (7, 7), (10000, 0), (0, 0), (10000, 9999)], lambda p, d: f"{p} {max(0,p-d)}", EASY,
               helpers=discount, starter=read("p d") + 'discount(p, d);\n' + r'printf("%d %d\n", p, p);',
               starter_helpers=discount)

    yield task("recursive-binary", "按正确顺序写出二进制", "递归、进制转换、回溯",
               "把非负整数写成二进制，不带多余的前导零。尝试用递归实现，不保存整串数字。",
               "一个整数 n。", "一行由 0 和 1 组成的数字，0 写作单个 0。", "0 ≤ n ≤ 1000000000。",
               "除以 2 的余数是最低位。|高位部分可以用 n 除以 2 的商继续转换。|先递归输出高位，返回后再打印当前余数。",
               "递归处理 6 时先走到 3，再走到 1。各层从最深处依次打印 1、1、0。外层负责换行，输入为 0 时只打印一个 0。",
               read("n") + "binary(n);\nputchar('\\n');",
               [6, 0, 1, 2, 13, 127, 128, 1000000000], lambda n: format(n, "b"), MORE,
               helpers='''void binary(int n) {
    if (n >= 2) binary(n / 2);
    putchar('0' + n % 2);
}''')

    yield task("choose-team", "有多少种选人方式", "组合数、双分支递归",
               "从 n 名不同的同学中选择 k 名参加活动，顺序不影响结果。选 0 人也算一种。求不同选择的数量。",
               "两个整数 n 和 k。", "输出方案数。", "0 ≤ k ≤ n ≤ 14。",
               "单独考虑最后一位同学是否参加。|参加时还需从 n − 1 人中选 k − 1 人，否则从中选 k 人。|k 等于 0 或 n 时只有一种选择。",
               "两类方案互不重叠，所以把两个递归调用的结果相加。每次都减少总人数，最终命中边界。朴素递归会重复求值，本题只使用小规模输入。",
               read("n k") + r'printf("%d\n", choose(n, k));',
               [(5, 2), (4, 0), (0, 0), (6, 6), (8, 1), (14, 7), (10, 8)], math.comb, MORE,
               helpers='''int choose(int n, int k) {
    if (k == 0 || k == n) return 1;
    return choose(n - 1, k - 1) + choose(n - 1, k);
}''')

    yield task("ring-removal", "围圈报数的最后一人", "递推、递归、下标映射",
               "n 个人按 1 到 n 编号围成一圈，从 1 号开始沿编号递增方向报数，报到 k 的人离开。他的下一位重新从 1 报数，直到只剩 1 人。",
               "两个整数 n 和 k。", "输出最后留下的人的原编号。", "1 ≤ n, k ≤ 100。",
               "先用 0 到 n − 1 编号来计算。|第一个离开的人后面那一位，在旧编号中是 k 对 n 取余。|递归求少一人时的结果，加上偏移量 k，再对 n 取余。",
               "把第一次离开者的下一位看成新圈的 0 号。返回旧圈时，坐标平移 k 个位置并取余。单人圈的结果是 0，最后输出时才加 1 恢复题设编号。",
               read("n k") + r'printf("%d\n", last(n, k) + 1);',
               [(5, 2), (7, 3), (1, 8), (6, 1), (4, 9), (100, 100)], survivor, HARD,
               helpers='''int last(int n, int k) {
    if (n == 1) return 0;
    return (last(n - 1, k) + k) % n;
}''')

    yield task("disk-transfer", "三根柱子上的圆盘", "递归、参数顺序、分治",
               "A 柱上有 n 个下大上小的圆盘。每次只能把一根柱子顶端的圆盘移到另一根柱子顶端，大盘不能压小盘。借助 B 柱，用最少步数全部移到 C 柱。",
               "正整数 n。", "按移动顺序每步输出一行，源柱和目标柱之间一个空格。", "1 ≤ n ≤ 7。",
               "只有一个圆盘时可直接移动。|要把最大盘移到目标柱，先把小盘全部移到备用柱。|最大盘移动后，再把小盘从备用柱移到目标柱。",
               "每一层调用都明确源柱、备用柱、目标柱。移动最大盘前后都需要完整搬运 n−1 个小盘，各需相同的最少步数。n 为 0 时无需移动。",
               read("n") + "move(n, 'A', 'B', 'C');",
               [2, 1, 3, 4, 5, 7], disk_moves, HARD,
               helpers='''void move(int n, char src, char spare, char dest) {
    if (n == 0) return;
    move(n - 1, src, dest, spare);
    printf("%c %c\\n", src, dest);
    move(n - 1, spare, src, dest);
}''')

    yield task("trim-zeros", "阶乘末尾的零", "递归、因数分解、溢出",
               "求 n! 的十进制表示中末尾连续的 0 有多少个。0! 等于 1。无需算出阶乘本身。",
               "非负整数 n。", "输出末尾零的个数。", "0 ≤ n ≤ 1000。",
               "每个末尾零对应一个因数 10。|阶乘中因数 2 总是比 5 充足，只需统计 5。|5 的倍数贡献一个 5，25 的倍数再贡献一个，按此递推。",
               "n / 5 统计了至少含一个 5 的项。剩下的贡献等于对 n / 5 再做同样统计。每次参数缩小到五分之一，不需要保存会溢出的巨大阶乘。",
               read("n") + r'printf("%d\n", zeros(n));',
               [10, 25, 0, 4, 5, 24, 125, 1000],
               lambda n: len(str(math.factorial(n))) - len(str(math.factorial(n)).rstrip("0")), MORE,
               helpers='''int zeros(int n) {
    if (n < 5) return 0;
    return n / 5 + zeros(n / 5);
}''')

    yield task("digit-cubes", "立方和等于原数", "局部变量、纯函数、数位",
               "取一个三位数的百位、十位和个位，分别求立方。如果三个立方之和等于原数，就输出 yes。",
               "一个整数 n。", "符合输出 yes，否则输出 no。", "100 ≤ n ≤ 999。",
               "先写只负责计算立方的小函数。|取出数位时保留原数。|对三个数位分别调用函数后，将和与原数比较。",
               "将重复的乘法封装为 cube，主函数就只需负责提取数位和比较。153 的三个数位分别贡献 1、125 和 27，它们相加恰好得到 153。",
               read("n") + 'int total = cube(n / 100) + cube(n / 10 % 10) + cube(n % 10);\nputs(total == n ? "yes" : "no");',
               [153, 100, 370, 371, 407, 154, 999, 333], lambda n: "yes" if sum(int(c)**3 for c in str(n)) == n else "no",
               helpers="int cube(int x) {\n    return x * x * x;\n}")


discount = '''int discount(int price, int amount) {
    price -= amount;
    return price < 0 ? 0 : price;
}'''


def survivor(n, k):
    people = list(range(1, n+1))
    index = 0
    while len(people) > 1:
        index = (index + k - 1) % len(people)
        people.pop(index)
    return people[0]


def disk_moves(n):
    # Independent iterative oracle. The least significant set bit chooses the disk.
    pegs = [0] * n
    moves = []
    for turn in range(1, 1 << n):
        disk = (turn & -turn).bit_length()-1
        direction = 1 if (disk+n)%2 == 0 else -1
        old = pegs[disk]
        pegs[disk] = (old + direction)%3
        moves.append("ABC"[old] + " " + "ABC"[pegs[disk]])
    assert all(p == 2 for p in pegs)
    return "\n".join(moves)


def characters():
    task = exercise(CHAR, BASIC)

    yield task("ascii-key", "按键对应的编码", "getchar、ASCII、字符常量",
               "读取一个可打印 ASCII 字符，显示其十进制编码。空格也算一个字符。",
               "一行中的第一个字符。", "输出字符的十进制 ASCII 编码。", "字符编码在 32 到 126 之间。本练习使用 ASCII 兼容环境。",
               "读取的是一个按键，数字键也是字符。|getchar 的返回类型是 int。|用 %d 输出读到的编码，不需要再减去字符 '0'。",
               "在本环境中，字符 '0' 的编码为 48，而整数 0 的值为 0。读取单个字符时不要跳过前导空格。C 标准没有要求所有实现都采用 ASCII。",
               'int c = getchar();\nif (c == EOF) return 1;\n' + r'printf("%d\n", c);',
               ["A", "0", " ", "~", "z", "?", "9"], ord, EASY)

    yield task("type-of-key", "区分按键类别", "字符区间、逻辑与、ASCII",
               "把输入字符分为大写字母、小写字母、数字和其他四类。",
               "一个可打印 ASCII 字符。", "分别输出 upper、lower、digit 或 other。", "字符编码在 32 到 126 之间，包含空格。",
               "有三类在 ASCII 表中各自连续。|上下界要分成两个比较式。|单引号表示字符常量，把 '0' 到 '9' 当作字符来比较。",
               "写成 'A' <= c <= 'Z' 会先产生 0 或 1，然后再和 'Z' 比较。用逻辑与连接两次比较才表达同时满足上下界。",
               '''int c = getchar();
if (c >= 'A' && c <= 'Z') puts("upper");
else if (c >= 'a' && c <= 'z') puts("lower");
else if (c >= '0' && c <= '9') puts("digit");
else puts("other");''',
               ["Z", "0", "a", " ", "A", "z", "9", "[", "/", ":", "~"],
               lambda x: "upper" if x.isupper() else "lower" if x.islower() else "digit" if x.isdigit() else "other", EASY)

    yield task("two-keys", "读出冒号两侧的字符", "scanf、%c、输入格式",
               "输入形如 A:B 的两个字符，将它们按相反顺序用连字符连接。冒号是固定分隔符，需要在读入时处理。",
               "一行两个英文字母或数字，中间为半角冒号，无空格。", "输出右字符、半角连字符、左字符，不加空格。", "每个字符都属于 ASCII 字母或数字。",
               "使用两个不同的 char 变量。|scanf 格式里的普通冒号可以匹配输入中的冒号。|读取时每个 %c 都要传入一个地址，输出时则传入字符值。",
               "scanf 读到格式中的冒号会尝试匹配并消耗它，但不增加成功赋值的计数。这里有两次字符赋值，所以返回值应为 2。",
               '''char left, right;
if (scanf("%c:%c", &left, &right) != 2) return 1;
printf("%c-%c\\n", right, left);''',
               ["A:B", "3:m", "Z:0", "1:1", "s:S", "8:9"], lambda text: text[2]+"-"+text[0], EASY)

    yield task("seat-zone", "读出座位区与排号", "混合输入、scanf、空白字符",
               "输入排号和区域字母。两项之间可以有不同数量的空格，也可以换行。将区域放在前面，排号紧随其后。",
               "正整数排号 r，接着是空白和一个大写英文字母。", "例如区域 B、排号 6 输出 B6。", "1 ≤ r ≤ 999，区域为 A 到 Z。",
               "读完排号后，换行或空格仍可能留在输入中。|%c 本身不会跳过空白。|在格式字符串的 %c 前加一个空格以消费连续空白。",
               "scanf 格式中的空白可以匹配任意数量的空白字符，包括制表符和换行。这里不需要手动猜测到底有几个空格。",
               '''int row;
char zone;
if (scanf("%d %c", &row, &zone) != 2) return 1;
printf("%c%d\\n", zone, row);''',
               ["6 B", "27\nA", "1   Z", "999\tK", "40 \n  D", "305 H"],
               lambda text: "".join(reversed(text.split())), EASY)

    yield task("truncation", "截断到整数", "强制类型转换、double、向零截断",
               "仪表收到一个实数 x，只显示整数部分。移除小数时沿着靠近 0 的方向截断。",
               "实数 x。", "输出截断后的十进制整数。", "−10000 ≤ x ≤ 10000，至多三位小数。",
               "比较 −2.9 和 2.9 截断后的结果。|用 double 保存原始输入。|在值可表示时，转换成 int 会舍弃小数部分。",
               "强制转换 (int)x 丢弃小数部分。比如 −2.9 会变为 −2，不能向下取成 −3。用 %.0f 格式会发生舍入，也和截断不同。",
               read("x", "double", "%lf") + 'int whole = (int)x;\n' + r'printf("%d\n", whole);',
               [-2.9, 2.9, 0, -0.999, 1.5, 9999.999, -10000], math.trunc, EASY)

    yield task("nearest-step", "四舍五入到最近刻度", "强制类型转换、舍入、负数",
               "把实数转换为离它最近的整数。恰好夹在两个整数中间时，选绝对值较大的那个。",
               "实数 x。", "输出舍入后的整数。", "−10000 ≤ x ≤ 10000，最多两位小数。",
               "正数 2.5 要变成 3，负数 −2.5 要变成 −3。|转换到 int 时会向 0 截断。|正数先加 0.5，负数先减 0.5，再转换。",
               "先向远离 0 的方向偏移半个刻度，再截断到整数。不能直接对所有数都加 0.5，否则负数的舍入方向会出错。这里的输入范围保证结果可由 int 表示。",
               read("x", "double", "%lf") + 'double shifted = x < 0 ? x - 0.5 : x + 0.5;\n' + r'printf("%d\n", (int)shifted);',
               [2.5, -2.5, -0.49, 0.5, -0.5, 0, 4.49, 4.99, -7.75, 10000],
               lambda x: int(Decimal(str(x)).quantize(Decimal(1), rounding=ROUND_HALF_UP)))

    yield task("large-product", "避免乘法先溢出", "long long、类型提升、整数溢出",
               "仓库有 n 箱零件，每箱 k 件，总数可能超出 32 位有符号整数。用 int 保存两个输入，再安全地算出总件数。",
               "两个整数 n 和 k。", "输出精确的总件数。", "0 ≤ n, k ≤ 1000000，本环境 int 为 32 位。",
               "先估计最大乘积有几位。|把结果存入 long long 并不会改变右侧乘法的类型。|在相乘之前将一个操作数转成 long long，输出用 %lld。",
               "即使等号左边更宽，右侧两个 int 也会先按 int 做乘法，溢出会造成未定义行为。提前转换一个操作数后，另一个操作数也会被转换，乘法就能容纳一万亿。",
               read("n k") + 'long long total = (long long)n * k;\n' + r'printf("%lld\n", total);',
               [(50000, 50000), (7, 13), (0, 1000000), (46340, 46340), (46341, 46341),
                (1000000, 1000000), (999999, 870001)], lambda a,b: a*b)

    yield task("test-bit", "检查开关位", "无符号整数、移位、按位与",
               "用一个 0 到 255 的整数记录 8 个开关。最低位编号为 0，最高位编号为 7。求指定开关是否打开。",
               "整数 mask 和位号 k。", "打开输出 on，关闭输出 off。", "0 ≤ mask ≤ 255，0 ≤ k ≤ 7。",
               "只关心第 k 位，其余位不应影响结果。|将无符号的 1 左移 k 位，得到只有目标位为 1 的数。|按位与后检查结果是否非零。",
               "1u 中的 u 代表无符号。按位与保留两个操作数都为 1 的位。结果可以是 128 等数，所以应该检查非零，不能总与 1 比较。",
               read("mask k", "unsigned", "%u") + 'unsigned bit = 1u << k;\nputs((mask & bit) ? "on" : "off");',
               [(5,2), (5,1), (1,0), (0,0), (128,7), (127,7), (255,6), (254,0)],
               lambda n,k: "on" if f"{n:08b}"[7-k]=="1" else "off", MORE)

    yield task("changed-bits", "两次状态变了几位", "异或、二进制、按位与",
               "两次读取同一组八个开关的状态值。每个二进制位表示一个开关，计算有多少个开关发生变化。",
               "两个无符号整数 a、b。", "输出改变的位数。", "0 ≤ a, b ≤ 255。",
               "同一位原来和现在不同，才需要计数。|异或把不同的位标为 1。|每次取最低位累加，再把无符号数右移一位。",
               "按位异或只在两位不同时产生 1，因此任务变成统计一个数中 1 的数量。循环把处理过的位从右侧移出，移到 0 时结束。",
               read("a b", "unsigned", "%u") + '''unsigned diff = a ^ b;
int count = 0;
while (diff != 0) {
    if (diff & 1u) count++;
    diff >>= 1;
}
printf("%d\\n", count);''',
               [(3,5), (0,255), (9,9), (128,0), (170,85), (123,45), (255,254)],
               lambda a,b: sum(x!=y for x,y in zip(f"{a:08b}", f"{b:08b}")), MORE)

    yield task("pack-color", "合成颜色编码", "移位、按位或、十六进制",
               "把红、绿、蓝三个通道打包为一个 24 位颜色值。红占最高 8 位，绿占中间 8 位，蓝占最低 8 位。输出网页颜色编码。",
               "三个十进制整数 r、g、b。", "一个 # 后接六位大写十六进制数字，不足时左侧补 0。", "各通道为 0 到 255 的整数，本环境 unsigned 为 32 位。",
               "每个通道占两个十六进制数字。|红色左移 16 位，绿色左移 8 位，蓝色保持原位。|用按位或合并，用 %06X 打印大写十六进制。",
               "每次移位都把通道放到互不重叠的位置。按位或保留各通道的所有置位。把整个值按固定宽度输出，可以保留红色分量为 0 时的前导零。",
               read("r g b", "unsigned", "%u") + 'unsigned color = (r << 16) | (g << 8) | b;\n' + r'printf("#%06X\n", color);',
               [(255, 153, 0), (0, 1, 10), (0,0,0), (255,255,255), (1,2,3), (0,255,0), (10,0,187)],
               lambda *channels: "#" + "".join(format(x, "02X") for x in channels), MORE)


def generate():
    return [question for module in (introduction, expressions, branches, loops, functions, characters) for question in module()]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify generated data without writing files")
    options = parser.parse_args()
    items = generate()
    bank = ROOT / DEST
    if options.check:
        if json.loads(bank.read_text(encoding="utf-8")) != items:
            raise SystemExit(f"{DEST} differs from the independent specifications in {Path(__file__).name}")
    else:
        bank.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(items)} tasks, {sum(len(q['testCases']) for q in items)} cases in {DEST}")
