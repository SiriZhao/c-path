<p align="center"><a href="https://sirizhao.github.io/code-trail/"><img src="public/icon.svg" width="68" alt="CodeTrail"></a></p>

<h1 align="center">CodeTrail 码途</h1>

<p align="center"><strong>在浏览器里学编程，写代码，逐步推演算法。</strong><br>
38 门语言 · HTML 与 CSS · 数据结构与算法 · 中英双语</p>

<p align="center">
  <a href="https://sirizhao.github.io/code-trail/"><strong>打开学习台</strong></a>　·　
  <a href="https://sirizhao.github.io/code-trail/?lang=zh#/plans">选学习计划</a>　·　
  <a href="docs/exercises.md">全部课程与题目</a>　·　
  <a href="https://sirizhao.github.io/code-trail/?lang=zh#/bank">在线刷题</a>　·　
  <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://github.com/SiriZhao/code-trail/actions/workflows/pages.yml"><img alt="构建、参考程序与浏览器测试" src="https://github.com/SiriZhao/code-trail/actions/workflows/pages.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-08775e"></a>
</p>

**500 章课程　·　1,320 道去重练习　·　8 套学习计划**。打开一道题就能运行，无需注册。题面、编辑器和测试结果放在一起，草稿和进度随手保存。想换一种语言重写同一道题，切换语言即可保留两份实现。

[![CodeTrail 中文学习台，包含搜索、当前课程、进度、算法入口和语言路径](assets/screenshots/v2.0.0/home-zh.png)](https://sirizhao.github.io/code-trail/?lang=zh)

## 现在就能动手

| 想学什么 | 先用几分钟试一试 | 接着练 |
| --- | --- | --- |
| 第一次写程序 | [让 C 程序输出第一句问候](https://sirizhao.github.io/code-trail/?lang=zh#/practice/orig-hello-world) | [C 语言十二讲](https://sirizhao.github.io/code-trail/?lang=zh#/plans/c?language=c) |
| 写一个有用的小工具 | [把大小写混杂的姓名印在名牌上](https://sirizhao.github.io/code-trail/?lang=zh#/practice/project-python-badge) | [六个 Python 小项目](https://sirizhao.github.io/code-trail/?lang=zh#/plans/projects?language=python) |
| 学会调试 | [为什么延迟执行的计分器算错了](https://sirizhao.github.io/code-trail/?lang=zh#/practice/repair-javascript-callbacks) | [六次 JavaScript 故障排查](https://sirizhao.github.io/code-trail/?lang=zh#/plans/debug?language=javascript) |
| 用 SQL 分析数据 | [计算每次成绩与上一次的差值](https://sirizhao.github.io/code-trail/?lang=zh#/practice/sql-delta) | [从查询到窗口函数](docs/courses/sql.md) |
| 做网页 | [给天气卡片写自适应布局](https://sirizhao.github.io/code-trail/?lang=zh#/practice/css-lab-forecast) | [HTML](docs/courses/html.md) · [CSS](docs/courses/css.md) |
| 准备面试 | [用两根指针查找目标和](https://sirizhao.github.io/code-trail/?lang=zh#/courses/dsa-2) | [21 天算法计划](https://sirizhao.github.io/code-trail/?lang=zh#/plans/interview?language=cpp) |
| 挑战进阶题 | [用树状数组维护动态区间和](https://sirizhao.github.io/code-trail/?lang=zh#/practice/dsa-fenwick--rust) | [算法难题精练](https://sirizhao.github.io/code-trail/?lang=zh#/plans/deep-dive?language=rust) |

[按天查看 8 套计划](docs/practice-trails.md) · [首次使用指南](README.zh-CN.md) · [回到我的复习](https://sirizhao.github.io/code-trail/?lang=zh#/review)

## 一张车票，走哪条路更便宜

打开[带权图与最短路](https://sirizhao.github.io/code-trail/?lang=zh#/courses/dsa-17)，点 **换组数据 → 生成推演**。直达要花 9，绕道只花 1 + 2。拖动滑块，看看距离表里的 9 什么时候变成了 3。再把三条边的权重改为 `3 2 5`，这一次还值得绕道吗？

[![最短路实验，图上的高亮边和距离数组随 Python 的执行一起变化](assets/screenshots/v2.0.0/graph-zh.png)](https://sirizhao.github.io/code-trail/?lang=zh#/courses/dsa-17)

20 章算法都可以换数据推演。浏览器运行带观察点的 Python 示例，记录每一步的状态。你也可以直接改写下方的代码。接下来试试[最省的车票](https://sirizhao.github.io/code-trail/?lang=zh#/practice/dsa-dijkstra)，从三层提示、样例推导到参考实现，按需要逐步展开。

算法区的 **100 道题**可以用 37 种语言作答，提供 Python、C、C++、Java、Go、Rust、JavaScript、TypeScript、Ruby 和 PHP 十种参考实现。[浏览算法目录](docs/courses/dsa.md)

## 学完一章，能独立解决什么

| 内容 | 练习数 | 练习方式 |
| --- | ---: | --- |
| 原 C·Path 课程 | 200 | 从标准输入输出到指针、结构体和综合题，保留旧题号 |
| 跨语言基础题 | 36 | 同一题切换 36 门语言，比较写法和边界行为 |
| 代码修复 | 216 | 运行第一个反例，定位错误，修复后复测 |
| 小项目 | 216 | 写出文本工具、统计程序和小型编辑器，每门通用语言各 6 题 |
| SQL 查询 | 36 | 在 SQLite 上读表、写查询，检查多组数据和排序 |
| 数据结构与算法 | 100 | 从前缀和、栈和二分到图、动态规划与线段树 |
| 代码补全 | 468 | 预测输出或页面效果，补全关键代码并阅读原理 |
| HTML 与 CSS 实作 | 48 | 实时预览，检查 DOM 结构、属性和计算样式 |

804 道程序与查询题共 **5,037 组输入输出用例**，另有 **216 项网页检查**。同一题的多语言实现、学习计划里重复选用的题目、38 条历史来源记录均不重复计入题量。每门新增通用语言的 12 章共 60 道练习，其中 36 道是共享基础题。

[![Python 小项目，左边是需求与样例，右边是代码和六组测试的通过结果](assets/screenshots/v2.0.0/project-zh.png)](https://sirizhao.github.io/code-trail/?lang=zh#/practice/project-python-badge)

<details>
<summary><strong>查看全部语言与运行方式</strong></summary>

| 运行位置 | 路径 |
| --- | --- |
| 浏览器内运行 | [C](docs/courses/c.md) · [C++](docs/courses/cpp.md) · [Python](docs/courses/python.md) · [JavaScript](docs/courses/javascript.md) · [TypeScript](docs/courses/typescript.md) · [Ruby](docs/courses/ruby.md) · [PHP](docs/courses/php.md) · [SQL](docs/courses/sql.md) |
| 浏览器预览 | [HTML](docs/courses/html.md) · [CSS](docs/courses/css.md) |
| 默认用 Judge0 CE | [Java](docs/courses/java.md) · [Go](docs/courses/go.md) · [Rust](docs/courses/rust.md) · [C#](docs/courses/csharp.md) · [Swift](docs/courses/swift.md) · [Kotlin](docs/courses/kotlin.md) · [Dart](docs/courses/dart.md) · [Objective-C](docs/courses/objc.md) · [Bash](docs/courses/bash.md) · [Lua](docs/courses/lua.md) · [Perl](docs/courses/perl.md) · [Groovy](docs/courses/groovy.md) · [Scala](docs/courses/scala.md) · [Haskell](docs/courses/haskell.md) · [F#](docs/courses/fsharp.md) · [OCaml](docs/courses/ocaml.md) · [Clojure](docs/courses/clojure.md) · [Common Lisp](docs/courses/lisp.md) · [Erlang](docs/courses/erlang.md) · [Elixir](docs/courses/elixir.md) · [Fortran](docs/courses/fortran.md) · [GNU Octave](docs/courses/octave.md) · [Pascal](docs/courses/pascal.md) · [Visual Basic .NET](docs/courses/vb.md) · [D](docs/courses/d.md) · [COBOL](docs/courses/cobol.md) |
| 默认用 Wandbox | [R](docs/courses/r.md) · [Julia](docs/courses/julia.md) · [Nim](docs/courses/nim.md) · [Zig](docs/courses/zig.md) |

</details>

8 门语言的运行工具在首次使用时从本站加载。其余 30 门在每次运行前显示目标服务，确认后才发送代码和输入。公共服务可能排队、限流或保留提交。可在设置中为兼容的语言选择服务，也可从工作台下载带草稿和用例的 ZIP。[运行环境与限制](docs/runtime.md)

切换中英文不影响进度。在原浏览器、同一站点域名下，CodeTrail 可接续 C·Path 的学习记录。换设备时，在设置中导出 JSON，再到新设备导入。

## 本地开发

使用 Node.js 24 和 npm。克隆仓库后运行以下命令。

~~~sh
git clone https://github.com/SiriZhao/code-trail.git
cd code-trail
npm ci
npm run dev
~~~

打开终端显示的 `/code-trail/` 地址。开发和构建命令会生成课程索引并准备浏览器运行工具。运行 `npm run build` 生成静态站点，`npm run preview` 可在本地预览。

## 一起改进教材

发现一道题有歧义，或想补充一个能暴露错误的反例？[提交纠错](https://github.com/SiriZhao/code-trail/issues/new?template=correction.yml)时附上题号、界面语言和最小例子，读者就能跟着复现。欢迎[贡献新题](docs/question-authoring.md)、改进英文讲解或完善运行工具。

[贡献指南](CONTRIBUTING.md) · [架构](docs/architecture.md) · [验证记录](docs/qa-status.md) · [更新日志](CHANGELOG.md) · [MIT 许可](LICENSE) · [第三方声明](THIRD_PARTY_NOTICES.md)
