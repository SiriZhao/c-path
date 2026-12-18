# 为 CodeTrail 编写课程和练习

[全部题目](exercises.md) · [English directory](exercises.en.md) · [参与贡献](../CONTRIBUTING.md) · [运行方式](runtime.md)

## 先找到值得教的一步

用一句话写下学习目标，再给出一个能暴露误解的小例子。比如“负数除法的取整方向会改变地下车位的分区”。如果输入只有非负数，向零截断和向下取整可能给出相同的答案。加入 `-13 3`，再要求学生解释余数与分区边界的关系，才能看出他们是否理解这种差异。可对照[地下车位分区](https://sirizhao.github.io/code-trail/?lang=zh#/practice/repair-python-blocks)。

先检查有没有同一学习目标的题。只改角色名、数值或编程语言的练习，优先增加为原题的边界用例或语言实现。新增题目请提供原创内容，或明确记录来源与再分发许可。

## 从哪里开始改

| 目标 | 源文件或示例 | 要一起核对的内容 |
| --- | --- | --- |
| 原始 C 题 | [src/data](../src/data)、[英文覆盖](../curriculum/english) | ID、章节、期望值、参考实现、示例与旧记录兼容 |
| 一门语言的课程 | [Python 示例](../curriculum/languages/python.mjs)、[解析器](../curriculum/language.mjs) | 12 章、示例输出、补全选项、模板及通用题参考实现 |
| 通用编程题 | [core.mjs](../curriculum/core.mjs)、[parse.mjs](../curriculum/parse.mjs) | 全部适用语言的程序、共享题键与课程顺序 |
| 修复题 | [修复数据](../curriculum/repairs)、[解析器](../curriculum/repairs.mjs) | 错误模板能够执行，首例复现错误，修正后全通过 |
| 小项目 | [项目原稿](../curriculum/projects)、[组装程序](../curriculum/workshops.mjs) | 定义模板、读入循环、函数体和六组文本用例 |
| SQL | [sql.mjs](../curriculum/sql.mjs) | 建表与插入脚本、参考查询、排序和八组数据 |
| 网页实作 | [网页原稿](../curriculum/web)、[解析器](../curriculum/web.mjs) | 页面结构、选择器、期望样式和三种浏览器的真实计算结果 |
| 算法 | [题目](../curriculum/algorithms)、[样例推导](../curriculum/walkthroughs.txt)、[解法](../curriculum/solutions) | 三层提示、复杂度、额外输入和独立朴素解 |
| 算法实验 | [实验数据](../src/data/experiments.ts)、[检查脚本](../tools/check-traces.mjs) | 原始代码、观察位置、替换示例、输入上下限及空结果 |

课程和题目 ID 是链接与学习记录的公共约定。修正文案时保留原 ID。语言课用 `¦` 分隔字段，用 `↵` 表示换行，`« »` 标记待补全的片段。小项目首行是定义模板的 JSON，`§` 和 `¶` 标记替换位置。修改前先参考同目录的相邻题和解析器。

## 双语写作

先固定问题的输入、输出和边界，再分别按中文、英文读者的表达习惯写题面。中英文要对同一输入给出同一答案。保留代码、文件名、标识符、引号内的固定输出和特殊空格。

| 位置 | 中文 | English |
| --- | --- | --- |
| 目标 | 找出第一个不小于目标值的下标。 | Find the first index whose value is at least the target. |
| 边界 | 所有元素都更小时，返回数组长度。 | If every value is smaller, return the length of the array. |
| 提示 | 中点恰好等于目标值时，左侧还可能有相同的值吗？ | You found a match in the middle. Could an earlier element match too? |

题目标题要让人看得出动作或情境。提示从观察、选用工具到关键步骤逐层推进。讲解至少指出一个容易写错的判断，说明为何正确，并给出可以自己追踪的例子。算法还要写清时间与空间成本。示例若需要多个答案，请约定排序或取舍规则。

## 怎样判断练习够好

1. 手算一个最小输入和一个典型输入，写下每一步的中间状态。让一位读者只看题面就能确定结果。
2. 找到一个会编译、会执行、却答错的实现。补上能区分它与正确答案的测试。注意相等、空集合、重复值、符号、溢出、排序平局与首尾位置。
3. 代码补全的两个干扰项都要验证。若存在多个合理答案，改示例或选项。网页题检查目标效果，保留等价实现空间。
4. 使用独立算法、枚举或手工推导核对期望值。只把参考程序的输出复制到测试里无法发现共同错误。
5. 分别用中文和英文打开课程、题面、提示和题解。运行初始模板与参考程序，检查窄屏和深色模式。测试文字题时保留原始空格。
6. 运行 `npm run guides`、`npm run audit:links`、`npm run typecheck`、`npm test` 和[对应的语言检查](../CONTRIBUTING.md)。若修改计划或总数，同步检查首页、目录、截图和发布说明。

## For exercise authors

Pick one skill and a small counterexample that reveals a likely mistake. State what to do on ties, missing values and boundary inputs. Write the Chinese and English prompts around the same contract and keep literal output unchanged. Let hints reveal the approach in stages. A worked example should show the decision that makes the algorithm correct.

Include a starter, a working solution and tests with independently checked answers. For a debugging task, the first example must expose a wrong result in code that actually runs. For a web lab, verify computed behavior in a real browser. Keep IDs stable, regenerate the guides and describe exactly which compilers or browsers you exercised.
