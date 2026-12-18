# 代码怎样运行

[在线帮助](https://sirizhao.github.io/code-trail/?lang=zh#/help) · [选择运行服务](https://sirizhao.github.io/code-trail/?lang=zh#/settings) · [English help](https://sirizhao.github.io/code-trail/?lang=en#/help)

## 一次运行与一次提交

- **运行** 使用输入框中的自定义数据。程序成功退出只能说明本次执行完成。
- **运行样例** 用题面上的公开例子逐一比对。
- **提交本地测试** 或 **提交在线测试** 检查这道题的整套公开用例。全部匹配后记录通过。
- **检查页面** 检查 HTML 元素、属性或 CSS 计算样式。代码补全题直接检查所选片段。

[比较器](../src/lib/comparator.ts) 将 CRLF、CR 统一为 LF，并去掉末尾至多一个换行。额外空行、行末空格、大小写和标点仍影响答案。错误详情给出首个不同字符的行列。测试面向自学，数据随网站发布。

## 浏览器中的 8 门语言

| 语言 | 执行方式 | 写题时要留意 |
| --- | --- | --- |
| C | xcc-wasm，独立的编译器与运行模块 | 使用课程覆盖的单文件 C 子集。原题另用 GCC 和 Clang 检查 C11 行为 |
| C++ | Clang、wasm-ld 与 WASI 工具文件 | 按 C++17 编写，首次需要加载编译器和头文件 |
| Python | CPython 3.11.3 的 WebAssembly 版本 | 使用随解释器分发的标准库。算法推演也在这里运行 |
| JavaScript | WasmEdge QuickJS | 使用模板的标准输入输出。这里没有网页 DOM 和 Node.js 包环境 |
| TypeScript | Sucrase 去除类型标注后交给 QuickJS | 运行按钮不做静态类型检查。仓库另用 TypeScript 严格检查参考程序 |
| Ruby | Ruby 3.2.0 | 使用内置库和标准输入输出 |
| PHP | PHP 8.2.0 CGI | 由模板读取输入，输出正文 |
| SQL | SQLite 内存数据库 | 输入中包含表结构和数据。编辑器中填写查询，注意排序和空值 |

浏览器首次运行会从本站加载对应资源。C 适配器见 [browser-adapter.ts](../src/lib/runtime/browser-adapter.ts)，其余语言使用 [engine.worker.ts](../src/lib/runtime/engine.worker.ts) 与 [wasi.ts](../src/lib/runtime/wasi.ts)。[engines.mjs](../tools/engines.mjs) 从锁定版本的 npm 包准备压缩资源，第三方文件与许可见[分发声明](../THIRD_PARTY_NOTICES.md)。

C 默认执行时限 2 秒、编译时限 30 秒。其余本地语言在 Worker 里按加载、编译、执行分阶段计时，分别为 90 秒、45 秒和 4 秒。输入上限 16 KiB，输出上限 64,000 字节。非 C 程序源码上限 256 KiB。执行过程受设备速度和可用内存影响。

## HTML 与 CSS

[WebPreview](../src/ui/WebPreview.tsx) 在独立的预览框中构建页面。HTML 只接受教学涉及的元素与属性。CSS 练习有固定的 HTML 骨架，浏览器计算最终布局。脚本、外部资源和表单提交被禁用。编辑器中的源码可以下载，在自己的项目中继续使用。

[WebLab](../src/ui/WebLab.tsx) 按元素、属性、文本和计算样式逐项检查。同一个目标可以有多种写法。检查失败时，页面会给出当前值或提示缺少的元素。不同浏览器的字号和布局细节可能有差异，具体行为以运行时的检查面板为准。

## 30 门在线语言

R、Julia、Nim 和 Zig 默认连接 `wandbox.org`，其余在线路径默认连接 `ce.judge0.com`。支持两种服务的语言可以在设置中切换。[适配器](../src/lib/runtime/remote.ts) 列出了每种语言的编译器 ID 和可用服务。

每次运行都先显示目的站点。点击同意后才会发送代码和输入。一次批量测试只请求一次执行，按行送入各组数据，按行拆分输出。请保留模板的读入循环，每组结果单独占一行。服务可能保留提交，练习请使用示例数据。拒绝发送或取消运行后不自动切换服务。中止浏览器等待时，第三方已接收的任务可能仍在执行。

等待公共服务的时间上限为 45 秒。连接失败、资源不足和超时可能使服务暂时不可用。可以稍后重试、为支持双服务的语言切换编译器，或点下载带走练习包。不同服务的语言版本和标准库可能不同。

## 离线练习与学习记录

代码题的 ZIP 包含当前草稿、初始模板、题面、自定义输入和公开用例的输入及期望输出。网页练习包还提供检查规则。压缩包不包含编译器，电脑上需要相应语言的开发环境。

“设置”里的 JSON 记录用于迁移进度、草稿、收藏、复习和计划。切换界面语言保留当前题号。不同设备间通过导出、导入同步。旧版 C·Path 的同源记录可直接接续。

## 复核教材程序

浏览器工具链的检查从 npm 包准备资源，再执行课程示例、参考程序、错误模板和算法实验。

~~~sh
npm run test:engines
npm run test:xcc
npm run test:typescript
npm run test:traces
npm run test:cross
npm run test:native
~~~

其中 `test:cross` 使用 Python 生成额外输入，`test:native` 还需要 JDK、Go 和 Rust。检查在线语言的独立文件时，先导出课程源码和测试。下面的例子需要本机能直接调用对应的 Julia 或 Zig 可执行文件。

~~~sh
node tools/check-remote.mjs --export julia zig
python -X utf8 tools/check-standalone.py julia zig
~~~

以下两条命令会请求公共编译服务，发送的是仓库的公开示例、参考函数和测试。第一条检查课程、通用题和故障复现，第二条检查小项目的函数。它们按语言合并调用，实际工作台的读入循环和每份独立程序需要另行验证。

~~~sh
node tools/check-remote.mjs go
node tools/check-workshops.mjs go
~~~
