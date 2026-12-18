# 参与 CodeTrail 码途

[题目写作指南](docs/question-authoring.md) · [系统结构](docs/architecture.md) · [运行环境](docs/runtime.md) · [验证记录](docs/qa-status.md) · [English project overview](README.en.md)

给学习者最有帮助的改动往往很小。一组能区分两种解法的输入、一句更清楚的解释、一条可以从键盘完成的操作，都值得提交。仓库以中文为主，欢迎用中文或英文讨论。

## 选一个入口

- 教材里的歧义、翻译或测试问题请用[内容纠错](https://github.com/SiriZhao/code-trail/issues/new?template=correction.yml)。写明题号、界面语言、原句和你的预期。判题问题最好附上最小反例。
- 有新练习构思时，先查[课程目录](docs/exercises.md)，再用[练习提案](https://github.com/SiriZhao/code-trail/issues/new?template=exercise_proposal.yml)说明它能练到什么、与已有题有何区别。
- [运行或界面故障](https://github.com/SiriZhao/code-trail/issues/new?template=bug_report.yml)请附上浏览器、语言、运行位置和复现步骤。可用虚构输入替换个人数据。
- [功能建议](https://github.com/SiriZhao/code-trail/issues/new?template=feature_request.yml)请从具体的学习场景说起。

## 本地开发

准备 Node.js 24、npm 和 Python 3.12。首次安装依赖后，开发服务器会生成课程文件和浏览器工具包。

~~~sh
npm ci
npm run dev
~~~

网站默认入口为 `/code-trail/`。题目和课程的源文件放在 [curriculum](curriculum) 和 [src/data](src/data)，可编辑的 C 课程另见 [lessons.ts](src/ui/lessons.ts) 与 [lessons.en.ts](src/ui/lessons.en.ts)。`src/data/generated` 和 `public/engines` 由脚本生成。

~~~sh
npm run guides
npm run audit:links
npm run audit:locales
npm run audit:bank
npm run audit:formal
npm run audit:licenses
npm run typecheck
npm test
npm run build
~~~

改动课程、题目标题或学习计划后，一起提交 `npm run guides` 更新的中英文目录。依赖版本变化时，用 `node tools/licenses.mjs` 更新发布包中的声明，核对实际组件和来源。格式化只针对改动的代码文件，教材中用作语法标记的字符和原始程序空白需要保留。

## 选择与改动相符的验证

| 改动位置 | 推荐验证 |
| --- | --- |
| 原 C 课程和练习 | 安装 GCC 和 Clang 后运行 `npm run validate:originals` 及 `npm run test:xcc` |
| 浏览器语言 | `npm run test:engines`，涉及 TypeScript 时另跑 `npm run test:typescript` |
| 算法题和多语言参考 | `npm run test:cross`，安装 JDK 21、Go 1.23.5 和 Rust 后再跑 `npm run test:native` |
| 算法交互实验 | `npm run test:traces`，检查原数据、替换数据和边界数据 |
| 在线语言 | 用 `node tools/check-remote.mjs --export java` 导出仓库程序。按语言在本机运行，或选择性地验证公开参考程序，见[运行文档](docs/runtime.md) |
| Web 实作 | `npm run test:e2e -- e2e/web.spec.ts`，验证初始代码、参考页面和真实布局 |
| 编辑器、进度、无障碍和路由 | `npx playwright install chromium firefox webkit` 后运行 `npm run test:e2e` |

运行原生编译器前先读过待测源码。持续集成只测试仓库教材和固定测试输入，公共编译服务的网络状况不影响合并检查。

## 发起合并请求

用一句话说明改动后学习者能做什么。附上题目链接、复现方式、执行过的命令和结果。界面变化请提供中英文视图及适合的桌面或手机截图。新增课程沿用已有 ID 体系，让旧链接、草稿和学习进度继续工作。

## For English-speaking contributors

Start with a small reproducible example. For a content correction, include the exercise ID, interface language, original wording and your proposed change. New lessons need a Chinese and an English version, runnable code and a way to tell a correct solution from a plausible mistake. Please explain the reasoning in your own words in each language.

Run `npm ci`, then `npm run dev`. After changing titles or plans, regenerate the directories with `npm run guides` and check links with `npm run audit:links`. Include the tests you ran, what you observed and any environments you could not verify. The table above lists the commands for each part of the project. Pull requests and issues in English are welcome.
