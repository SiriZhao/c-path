# 添加一题

## 先确定学习目标

从 [章节清单](../src/data/chapters.json) 选择一个主要章节，确认前置知识已经出现。写清学生需要决定什么、哪里容易犯错、如何用小输入手算。查找相似题目的算法与边界，仅改变叙述或常量的练习不单独入库。只提交原创内容或附可核验再分发许可的材料。C_PAT 仅为独立来源档案。

## 推荐流程

1. 基础题改 [foundations.py](../tools/content/foundations.py)，数据结构与综合题改 [advanced.py](../tools/content/advanced.py)。新增一个任务定义，并在对应模块的生成入口注册。运行对应脚本更新 JSON，在提交中同时包含源定义及生成结果。
2. 先手算固定结果，或用独立 Python 规格生成期望值，然后另外编写可独立编译的 C 解。不要运行参考解回填判题数据。若新增独立集合，使用 `src/data/originals-<slug>.json`，将其独立校核接入 `tools/audit_formal_questions.py`。旧两卷由 `check_basics.py` 与 `check_advanced.py` 复核。
3. 用至少两组可读样例展示格式。样例输入须与测试逐字节一致。普通题至少五组不同输入，覆盖最小、最大、重复、零、负数、空白或精度边界中的适用项。无输入的固定输出题仅用一组。为容易漏判的错误在 [原生验证器](../tools/validate_originals.py) 中增加独立差分或变异点。变异体必须编译并正常退出，由错误输出触发判错。
4. 执行 `node tools/public-guide.mjs`，提交更新后的首页和[练习目录](exercises.md)。`node tools/public-guide.mjs --check` 会核对课程、题目深链接和本地文档路径。
5. 运行下方所有命令。检查手机与桌面题面、编辑和失败反馈。保留稳定 ID。更改测试或题意时更新 `testVersion`，避免使原有正确草稿失效。

## 字段约定

| 字段 | 内容 |
| --- | --- |
| `id` | 全局唯一，使用 `orig-` 前缀和小写字母、数字、连字符 |
| `title / chapter / topics / difficulty` | 题名、准确章节名、非空知识点列表、入门或基础或进阶或挑战 |
| `statement / inputFormat / outputFormat / constraints` | 完整任务、读取顺序、输出精度与空白、长度和数值范围 |
| `starterCode / referenceSolution` | 可编辑起点、完整 C11 参考程序，单文件，使用浏览器支持的库 |
| `examples / testCases` | 样例使用 input 和 output。测试使用唯一 id、input、expectedOutput |
| `hints / explanation` | 至少三个不同的递进提示，解释关键步骤、边界及常见错误 |
| `source / author / testVersion / provenance` | 作者及来源、内容版本、集合相对路径和参考程序 UTF-8 字节的 SHA-256 |
| `sourceKind / reviewStatus / contentStatus` | 正式题依次为 original、reviewed、ready-for-local-judge |

输出判定不约束实现路径。例如循环和递归都可能算出同一阶乘。此类已有练习保留原 ID 与输出，教学要求分别说明，并为递归提供调用过程推演。

## 验收

~~~sh
npm ci
npm run audit:bank
npm run audit:formal
npm run validate:originals
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
~~~

审计比较题面三字符片段和参考程序九字符片段的重合率，检查重复讲解、单一输出、重复输入和章节依赖。相似度只用于筛查，仍需人工判断任务是否独立。原生校核会直接执行 C 程序。请先审查投稿，或使用隔离的无凭据 CI 环境。
