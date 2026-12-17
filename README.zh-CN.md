# C·Path 使用指南

[仓库首页](README.md) · [进入学习台](https://sirizhao.github.io/c-path/) · [English](README.en.md) · [验收记录](docs/qa-status.md)

C·Path 是中文 C 语言学习工作台。学生可以在浏览器里改示例、写程序、看诊断、再提交本地测试。无需账号、密钥或安装编译器。下图和数据对应本仓库的 **1.0.0**，线上版本取决于最近一次 Pages 部署。

![浅色学习台，第一题、章节和按知识点练习](assets/screenshots/v1.0.0/home.png)

## 第一次使用

1. 打开[第一章讲解](https://sirizhao.github.io/c-path/#/courses/chapter-1)，运行两行输出的示例，试着去掉第一个换行符。
2. 打开 [Hello, C·Path!](https://sirizhao.github.io/c-path/#/practice/orig-hello-world)，点 **运行**。起始程序会输出 `Hello, C!`，和目标问候语有一点不同。
3. 点 **提交本地测试**，展开第一处差异。修改引号内的文字后再试。卡住时逐条看提示，做完再打开思路与参考解。
4. 选择 **下一题**。想回头做的题可以标记复习。下次打开学习台会根据上次位置和已完成的题目推荐练习。

![题库与组合筛选](assets/screenshots/v1.0.0/bank.png)

12 章包括第一段输出、变量与表达式、条件与分支、循环与模拟、函数与递归、字符与类型、一维数组、矩阵与查找、字符串、指针与内存、结构体与枚举、综合实践。每章均有可编辑、可执行的示例。部分章节可逐步观察变量和指针变化。

- **200 道原创练习，1,323 组本地测试**。397 个样例来自同一组测试数据，不重复计数。3 道固定输出题各用 1 组，其余题目至少 5 组。
- **38 条 C_PAT 来源档案**独立保留。网站只展示标题与来源信息，允许自行写草稿，不提供原题判定。
- 本地测试比较实际标准输出。统一换行符并容许末尾相差一个换行，其余空格和标点参与比较。所有数据均在客户端可见。通过测试只表示满足这些用例，无法证明具体算法或语法写法。

![练习工作区](assets/screenshots/v1.0.0/practice.png)

## 编辑、运行与记录

在电脑上拖动分隔线调整题面宽度，Ctrl 或 ⌘ 加 Enter 运行。Tab 缩进，Esc 后按 Tab 离开编辑器。手机用“题目 / 代码 / 结果”切换，符号栏可以左右滑动。

| 手机学习台 | 代码与输入 | 深色编辑器 |
| --- | --- | --- |
| ![学习台](assets/screenshots/v1.0.0/home-mobile.png) | ![编辑器](assets/screenshots/v1.0.0/editor-mobile.png) | ![深色](assets/screenshots/v1.0.0/practice-dark-mobile.png) |

程序在浏览器内的隔离 Worker 中编译执行。首次运行会从本站加载 xcc-wasm。它支持本站用到的单文件 C 子集，具体差异、输入限制和临时文件行为见[运行器说明](docs/runtime.md)。参考程序另用 GCC 与 Clang 做 C11 验证。

草稿、进度、收藏和主题保存在当前浏览器。更换设备、清除站点数据或更换站点域名前，请在 **设置** 中导出 JSON。支持导入旧版 v1、v2 记录。如果另一个标签页更新了数据，先导出本页的修改，再刷新读取新记录。

## 本地开发

开发者需要 Node.js 24、npm 和 Python 3.12。完整原生验证需要 GCC 和 Clang。Windows 可在 Ubuntu WSL 中执行原生验证。

~~~sh
npm ci
npm run dev
~~~

打开开发服务器输出的地址，路径为 `/c-path/`。修改题库后执行 `npm run catalog` 或重启开发服务器。

~~~sh
npm run audit:bank
npm run audit:formal
node tools/public-guide.mjs --check
npm run audit:licenses
npm run validate:originals
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
npm run preview
~~~

浏览器测试自动启动生产预览，需要端口 4173 空闲。可用环境变量 `PLAYWRIGHT_PORT` 更换测试端口。手动预览时可直接打开 [第一题](http://127.0.0.1:4173/c-path/#/practice/orig-hello-world)。构建产物在 `dist/`，应通过 HTTP 提供。用 `python tools/package_site.py` 生成静态包和逐文件哈希。

[贡献练习](docs/question-authoring.md) · [架构与部署](docs/architecture.md) · [第三方许可](THIRD_PARTY_NOTICES.md) · [MIT](LICENSE)

本项目独立维护，与浙江大学、PAT 或课程平台无隶属关系。
