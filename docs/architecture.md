# CodeTrail 系统结构

[仓库首页](../README.md) · [课程目录](exercises.md) · [题目写作](question-authoring.md) · [运行工具](runtime.md)

CodeTrail 是一个可静态托管的 React 与 TypeScript 应用。默认使用中文。课程和题目按路径拆分，编译器、解释器和文件系统只在执行相应语言时请求。部署目录为 `/code-trail/`。

## 从文件到题面

| 阶段 | 入口 | 责任 |
| --- | --- | --- |
| C 课程 | [chapters.json](../src/data/chapters.json)、[中文课程](../src/ui/lessons.ts)、[英文课程](../src/ui/lessons.en.ts) | 复用原 12 章、题号和章节顺序 |
| C 练习 | [catalog.mjs](../tools/catalog.mjs)、[英文题面](../curriculum/english.mjs) | 收集原题，按 ID 对齐英文内容，将历史来源单列 |
| 语言课程 | [language.mjs](../curriculum/language.mjs)、[语言模块](../curriculum/languages) | 解析课程、补全片段、输入循环与当前语言的实现 |
| 专项练习 | [共享题](../curriculum/core.mjs)、[修复题](../curriculum/repairs.mjs)、[小项目](../curriculum/workshops.mjs)、[SQL](../curriculum/sql.mjs) | 为同一学习目标提供题面、提示、示例和可核对的结果 |
| 算法 | [algorithms.mjs](../curriculum/algorithms.mjs)、[solutions.mjs](../curriculum/solutions.mjs) | 提供逐步推演、样例讲解、100 道算法题和参考程序 |
| 网页实作 | [web.mjs](../curriculum/web.mjs)、[网页数据](../curriculum/web) | 组织待编辑源码、固定页面、检查规则与参考页面 |
| 生成 | [library.mjs](../tools/library.mjs) | 检查重复 ID、题目与章节关系、双语字段和输入输出约定，生成轻量索引和分包 |
| 展示 | [library.ts](../src/data/library.ts)、[plans.ts](../src/data/plans.ts) | 连接路径、章节、练习的语言版本、进度与每日计划 |

`npm run catalog` 在 `src/data/generated` 重建索引。CI 和本地开发都从相同源文件生成。仓库中的 86 份[双语目录](exercises.md)由 [public-guide.mjs](../tools/public-guide.mjs) 通过 Vite 加载前端使用的数据层生成，`npm run audit:links` 再检查相对文件路径和站点路由。

## 为什么有两种题目 ID

一道题可以有多份草稿。以两站客流为例，`core-join` 标识学习目标，`python-join` 与 `java-join` 各自标识一份实现。前者用于统计去重，后者用于保存草稿、运行状态和链接。选择某门语言时会显示该语言的练习进度。

算法题沿用简短的 Python 链接，例如 `dsa-slice`。其他语言的链接带有后缀，例如 `dsa-slice--cpp`。任一版本通过即可完成对应算法题。十种参考解法可以独立切换，查看另一门语言的解法不会改写编辑器里的草稿。

`orig-*` 是原 C 练习。38 条 C_PAT 来源档案只支持查看来源和自由运行。站点生成时清除第三方参考源码，档案不进入正式题量、测试通过数或学习计划。

## 路由与界面语言

[main.tsx](../src/main.tsx) 使用哈希路由，直接刷新题目地址仍从静态入口加载。`?lang=en` 或 `?lang=zh` 位于井号前，学习筛选参数位于井号后。例子见[英文版 C++ 面试计划](https://sirizhao.github.io/code-trail/?lang=en#/plans/interview?language=cpp)。

[i18n.ts](../src/i18n.ts) 优先读取网址语言，然后读取浏览器偏好，初次访问默认为中文。切换语言会保留当前地址中的章节、题号或计划。中英文题面与提示共用测试输入、标准输出和参考程序，避免同一题在不同界面下出现不同答案。

## 从一次编辑到一次通过

1. [PracticeRoute](../src/ui/PracticeRoute.tsx) 并行加载工作台与题目数据。按题号切换后，旧请求的结果不会替换新页面。
2. [useDraft](../src/ui/useDraft.ts) 管理编辑草稿。[usePractice](../src/ui/usePractice.ts) 取本次运行的代码和输入，按模式创建样例或完整用例列表。
3. [session](../src/lib/runtime/session.ts) 选择浏览器 Worker 或用户确认的在线服务。[comparator](../src/lib/comparator.ts) 逐组比较结果，并记录首个不同字符的位置。
4. [storage](../src/lib/storage.ts) 区分打开、尝试、样例通过、正式测试通过和其他练习事件。首页、计划与复习列表读取同一份记录。

代码补全题由 [Study](../src/ui/Study.tsx) 根据当前章节的缺失片段检查。HTML 与 CSS 练习通过 [WebLab](../src/ui/WebLab.tsx) 和 [WebPreview](../src/ui/WebPreview.tsx) 在隔离页面中检查实际元素与计算样式。

## 算法实验如何记录状态

初次打开时展示随课编写的推演。点击“换组数据”后，[experiments.ts](../src/data/experiments.ts) 先解析范围受限的数字或字母串，再根据算法检查前置条件。例如二分查找要求数组非递减，链表需要每个节点恰好出现一次。

生成器从同一份示例得到可编辑的 Python 和加入观察点的副本。后者在本地 Python 中执行，[TraceLab](../src/ui/TraceLab.tsx) 将观察记录与标准输出分开。修改示例源码会隐藏不再匹配的推演。测试脚本 [check-traces.mjs](../tools/check-traces.mjs) 对照两份程序的实际输出和手工核对的预期值。

## 记录与发布

保存键沿用 `c-path.progress.v1`，旧记录与导入逻辑保留。记录属于当前浏览器和站点源。更换路径仍可读取同源数据，更换域名或设备请使用设置里的导出与导入。

[Pages 工作流](../.github/workflows/pages.yml) 在同一次提交上生成生产构建，浏览器任务下载这一份构建运行测试。主分支的构建、原生 C 验证、运行工具检查和浏览器任务全通过后，Pages 发布同一份站点。发布 ZIP 的逐文件哈希由 [package_site.py](../tools/package_site.py) 生成。
