# 从哪道题开始练

从 [正式题库](https://sirizhao.github.io/c-path/#/bank) 的 200 道练习里挑了六条短路线。第一次写 C 就从第一条开始。已经能跑程序的话，选一条最像你最近遇到的问题的路线。

每道题先猜一次输出，再点 **运行**。有样例时点 **运行样例**，最后点 **提交本地测试**。如果结果和预想不同，展开失败的那组，找到第一个不同的字符。卡住时先看一条提示，改完再试。想隔天重做的题可以点 **标记复习**，下次从 [复习区](https://sirizhao.github.io/c-path/#/review) 找回。

下面每条路线的自测都在**该路线最后一题**里做。把数据放进「自定义输入」，点「运行」，再展开核对结果。

## 1　第一次写程序，先让屏幕显示你想要的文字

适合还没写过 C，或看到编译错误就不知道从哪里改的人。

1. [Hello, C·Path!](https://sirizhao.github.io/c-path/#/practice/orig-hello-world)　先别改代码，直接运行。哪几个字符和样例不同？引号也会出现在屏幕上吗？
2. [修好两行倒计时](https://sirizhao.github.io/c-path/#/practice/orig-repair-print)　这段起始代码故意留了错误。先让它能编译，再看输出有几行。两次修改分别解决了什么问题？
3. [打印下载百分比](https://sirizhao.github.io/c-path/#/practice/orig-progress-sign)　读取输入的部分已经写好。把输入从 7 改成 100，输出里的哪些字符应该保持不变？
4. [两个整数求和](https://sirizhao.github.io/c-path/#/practice/orig-sum-two-integers)　这次输出的是计算结果。换一组输入，你还需要改代码吗？

**过关自测**　分别运行 `21 -12` 和 `-12 21`。能解释为什么交换顺序不会改变结果，再试一组两个数都为负的输入。

<details>
<summary>核对结果</summary>

前两次都应只输出 `9`。例如 `-4 -7` 应输出 `-11`。如果多出了提示文字，即使数字正确，输出格式也会不同。

</details>

**卡住时**　换行问题回到 [第一段输出](https://sirizhao.github.io/c-path/#/courses/chapter-1)，试着删掉示例里的第一个 `\n`。分不清读入和输出时，去 [变量与表达式](https://sirizhao.github.io/c-path/#/courses/chapter-2) 改示例中的输入，观察数值去了哪里。

## 2　样例没问题，碰到特殊值就出错

适合会读整数，想学会给自己挑测试数据的人。

1. [正数、负数还是零](https://sirizhao.github.io/c-path/#/practice/orig-sign-classification)　把输入从 −1 逐步增加到 1。每次是否都刚好输出一个单词？
2. [检查整除条件](https://sirizhao.github.io/c-path/#/practice/orig-safe-quotient)　输入 `0 5` 和 `5 0`，哪个位置的零会影响能否执行取余运算？
3. [判断闰年](https://sirizhao.github.io/c-path/#/practice/orig-leap-year)　1900 和 2000 都是整百年。哪一条规则能把它们区分开？
4. [本月有几天](https://sirizhao.github.io/c-path/#/practice/orig-month-days)　如果只改年份，哪些月份的答案有可能跟着变？

**过关自测**　分别输入 `2100 2`、`2400 2`、`2100 4`。先说出三次各自用到了哪条规则，再运行。

<details>
<summary>核对结果</summary>

依次为 `28`、`29`、`30`。若前两次给出相同结果，回头检查整百年的分类。若第三次出错，单独检查月份的分类。

</details>

**卡住时**　回到 [条件与分支](https://sirizhao.github.io/c-path/#/courses/chapter-3)，把示例输入依次换成 0、1、5、6，观察端点附近走了哪条分支。

## 3　循环总是多跑或少跑一次

适合已经会写条件判断，但不确定何时停止累加的人。

1. [从 1 加到 n](https://sirizhao.github.io/c-path/#/practice/orig-sum-to-n)　当 n 为 1 时，循环体应该执行几次？打印的是哪一轮之后的和？
2. [存够车费的第一天](https://sirizhao.github.io/c-path/#/practice/orig-daily-target)　目标金额恰好存够时，还要再等一天吗？目标为 0 呢？
3. [遇零结束的账单](https://sirizhao.github.io/c-path/#/practice/orig-stop-at-zero)　把第一个 0 后面的数字换成很大的数，结果应该受影响吗？
4. [首次超出预算](https://sirizhao.github.io/c-path/#/practice/orig-first-breach)　「刚好用完」和「已经超出」相差在哪一笔？如果后面又有开销，要报告哪次超支？

**过关自测**　先输入 `12 5 5 7 0 1 9`，再只把开头的预算 12 改为 22。逐笔写出累计金额，圈出程序该报告的笔号。

<details>
<summary>核对结果</summary>

第一次输出 `4`，第二次输出 `0`。五笔累计金额依次为 5、12、12、13、22。第二次从未超支。

</details>

**卡住时**　打开 [循环与模拟](https://sirizhao.github.io/c-path/#/courses/chapter-4)，用「下一步」检查示例中的累计值。回到自己的程序，找出纸上记录与程序第一次分岔的那一轮。

## 4　能读一串数，却常把位置和数值弄混

适合会用循环，正在学习数组和查找的人。

1. [数组元素求和](https://sirizhao.github.io/c-path/#/practice/orig-array-sum)　只有一个元素时，长度、最后一个下标、元素值分别是多少？
2. [数组最大值与位置](https://sirizhao.github.io/c-path/#/practice/orig-array-max-position)　如果最大值出现两次，第一次记录的位置应不应该改变？
3. [第一次出现的位置](https://sirizhao.github.io/c-path/#/practice/orig-linear-search)　找不到目标和在第一个位置找到目标，怎样才能清楚地区分？
4. [最忙的连续三小时](https://sirizhao.github.io/c-path/#/practice/orig-best-window)　把连续三小时的范围向右挪一格，哪一小时离开了，哪一小时进来了？

**过关自测**　输入下面两行。先在纸上列出所有连续三小时的总量，再选出题目要求的起点。

```text
6
1 4 5 1 4 5
```

<details>
<summary>核对结果</summary>

应输出 `1 10`。四段的总量都等于 10。再把最后一个 5 改成 6，这次应输出 `4 11`。

</details>

**卡住时**　去 [一维数组](https://sirizhao.github.io/c-path/#/courses/chapter-7) 逐步查看示例。每走一步，先读格子上方的下标，再读格子里的值。

## 5　同一段文字，多敲一个空格结果就变了

适合开始读整行文本，想分清空格、换行和输入结束的人。

1. [字符串长度统计](https://sirizhao.github.io/c-path/#/practice/orig-string-length)　输入一行 `a b`。中间的空格、行末的换行，分别算不算在长度里？
2. [统计单词数量](https://sirizhao.github.io/c-path/#/practice/orig-word-count)　把两个单词之间的一个空格换成三个，单词数量应该变化吗？
3. [整理句子中的空格](https://sirizhao.github.io/c-path/#/practice/orig-space-cleanup)　如果一整行都只有空格，输出应该占几行？
4. [文本流中的非空行](https://sirizhao.github.io/c-path/#/practice/orig-stream-lines)　最后一行没有按回车，它还算有效的一行吗？

**过关自测**　在输入框里先打 `red` 并回车，第二行只打三个空格并回车，第三行打 `blue sky`，直接运行。再补一个末尾换行，比较两次结果。

<details>
<summary>核对结果</summary>

两次都应输出 `2`。第二行只有空格，第三行虽然有两个单词，也只算一行。

</details>

**卡住时**　去 [字符串](https://sirizhao.github.io/c-path/#/courses/chapter-9) 观察结束符对长度的影响。若只漏掉最后一行，再用 [综合实践](https://sirizhao.github.io/c-path/#/courses/chapter-12) 的示例观察程序什么时候停止读入。

## 6　函数里改了变量，回到 main 却没变

适合已经写过简单函数，刚接触地址和指针的人。

1. [找回丢失的返回值](https://sirizhao.github.io/c-path/#/practice/orig-discount-return)　先运行起始代码。折扣函数算出了新价格，调用处有没有保存它？
2. [使用指针交换两个数](https://sirizhao.github.io/c-path/#/practice/orig-pointer-swap)　画两个格子，分别写上变量名和原值。第一次写入之后，还能在哪里找到被覆盖的旧值？
3. [一次返回米和厘米](https://sirizhao.github.io/c-path/#/practice/orig-split-measure)　调用结束后，哪两个变量应该改变？能把结果重新换算成原来的总厘米数吗？
4. [在两个盒子间移动珠子](https://sirizhao.github.io/c-path/#/practice/orig-transfer-beads)　如果计划移动的数量大于第一个盒子的存量，两个盒子各会改变多少？什么量始终不变？

**过关自测**　分别运行 `3 8 5` 和 `3 8 0`。除了比对输出，再把移动前后的珠子总数各算一次。

<details>
<summary>核对结果</summary>

依次为 `0 11` 和 `3 8`。两次总数都是 11。再检查自己的函数能否通过传入的地址修改调用处的两个变量。本地测试只核对程序行为，无法替你确认是否按要求练习了指针。

</details>

**卡住时**　先看 [函数与递归](https://sirizhao.github.io/c-path/#/courses/chapter-5) 里调用前后的参数，再到 [指针与内存](https://sirizhao.github.io/c-path/#/courses/chapter-10) 逐步观察指针指向哪里、哪一格的值真的发生了变化。
