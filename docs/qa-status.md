# C·Path 1.0.0 验收记录

## 公开站点

[主分支构建、三浏览器测试与 Pages 部署](https://github.com/SiriZhao/c-path/actions/workflows/pages.yml?query=branch%3Amain) · [当前本地生产包哈希](verification/site.json)

首次推送的 [Linux 验收](https://github.com/SiriZhao/c-path/actions/runs/50059748705) 拦下了三个 WebKit 失败。两种尺寸在首屏切题时仍显示学习台，另一次在第 4 章遇到编译阶段超时。路由现在在首次布局时订阅并重新读取地址。隔离 Worker 内的小型程序模块改为同步构建，减少异步等待，保留原编译和执行时限。超时发生的具体环节未由跟踪记录证实。

新增首屏立即进入练习的回归测试后，`cef16c8` 在本机五种配置下通过 95/95 项，每种配置均由工作区执行 200 题、1,323 组测试。[Linux 复测](https://github.com/SiriZhao/c-path/actions/runs/50060964188) 的两种 WebKit 配置通过 38/38 项。下载的 Linux 构建与本机静态包中 29 个文件的 SHA-256 逐项相同。

同轮移动 Chromium 的学习流程测试在第二题地址变化约 5 毫秒后就转入复习区，此时题面还没有出现。学习台正确推荐了第二题，尚未把它记为已打开。测试现要求先看到第二题标题，之后还要核对“继续练习”的实际目标。下文的 90 项记录和性能样本保留为修订前基线，最新提交的验收与部署结果见上方工作流。

## 首次推送前的本地基线

2026-12-17，本地生产构建通过。基线为 `770cd2b`，全套浏览器测试从 `6d87a53` 的干净 Git 归档安装、构建、执行。应用源码树为 `b8605bef4e79e7fc44701136e0c5f0f57e85c880`。后续整理文档、截图、打包及校验工具，并将随站点分发的 xcc 许可证固定为 LF 换行。

[逐项统计与题库哈希](verification/validation.json) · [性能原始样本](verification/benchmark.json) · [当时的静态包哈希](verification/site-552c158.json) · [截图](../assets/screenshots/v1.0.0/)

## 本地验收

| 检查 | 结果 |
| --- | --- |
| 干净安装及构建 | npm ci 安装 67 个包，审计报告 0 个已知漏洞。TypeScript 检查、Vite 生产构建通过 |
| Vitest | 6 个文件，23/23 通过 |
| 内容与许可 | 200 道原创题，1,323 组测试。397 个样例包含在测试中。38 条 C_PAT 档案单列。6 个 xcc 文件、23 项组件署名、13 份许可文本校验通过 |
| 原生参考程序 | GCC 13.3.0、Clang 18.1.3 分别执行 200 题的 1,323 组测试与 397 个样例，全部通过 |
| 原生独立检查 | 每个编译器另跑 15 题的 240 组差分测试，17 题的 20 个可编译且正常退出的错误变体全部被拒绝 |
| 浏览器 | Playwright 1.64.1，5 个并发 worker，90/90 通过，用时 5.7 分钟。无跳过、无自动重试。基线为 15 项通过、3 项移动端跳过 |
| 静态包 | 29 个文件，550,710 字节。ZIP 完整性及解压后逐文件 SHA-256 一致。桌面 Chromium 与移动 WebKit 仿真均通过深链接刷新及连续编译，两者均未观察到站外 HTTP 请求 |

课程分 12 章，入门 38 题、基础 76 题、进阶 64 题、挑战 22 题。保留旧版 48 个正式题 ID，新增 152 个。三道固定输出各一组测试，其余每题至少五组。审计包括 Python 独立计算期望值或手算固定结果、样例与测试一致性、来源哈希、章节依赖和近重复检查。原生编译参数为 `-std=c11 -O1 -Wall -Wextra -Werror -pedantic-errors`。输出测试不能保证某段代码使用了指定算法，也无法排除所有未定义行为。

### 实际浏览器与操作

| Playwright 项目 | 环境 | 通过 | 经界面提交参考解 | 判题组数 |
| --- | --- | ---: | ---: | ---: |
| chromium | Chromium 156.0.8078.4 | 18 | 200 | 1,323 |
| firefox | Firefox 157.0 | 18 | 200 | 1,323 |
| webkit | WebKit 27.2 | 18 | 200 | 1,323 |
| mobile | Chromium，iPhone 13 设备参数 | 18 | 200 | 1,323 |
| mobile-webkit | WebKit，iPhone 13 设备参数 | 18 | 200 | 1,323 |

[全题用例](../e2e/references.spec.ts) 逐题写入参考程序，通过工作区提交并核对通过状态和明细数。五种配置共执行 6,615 组，另各自验证四个故意写错的程序。每种配置均执行 [12 章示例](../e2e/learning.spec.ts)、[标准流和状态隔离](../e2e/stdio.spec.ts)及[完整交互流程](../e2e/app.spec.ts)。

- 从第一章到下一题，经过样例、自定义输入、提交错误输出、查看差异与提示、修正、通过、复习、参考解和继续学习。开发服务器上也实走了第一题。把起始程序的 `Hello, C!` 改为目标问候语后通过，进入 `orig-escape-path`。
- 检查编译诊断、非零退出、超时、输入输出超限、慢加载、断开资源请求后重试、运行中取消、切题、连续运行，以及跨输入的全局状态和文件隔离。
- 检查旧版记录、草稿刷新与关闭标签后恢复、多个标签冲突、损坏导入、深色主题、键盘和字体放大。截图脚本检查 1440×960、1366×768、768×1024、390×844 的整页横向溢出。
- 调试期发现移动编辑器全选和快捷键差异，调整选区操作并显式支持 Ctrl 与 ⌘。另有一次并发测试中移动 WebKit 在 `orig-pack-color` 编译超时。保留原超时上限，干净环境全量复测通过。在解压站点的两个浏览器中，各用十份不同源码重复编译该题，均通过 7 组测试。超时未再复现，原因尚未确认。

## 性能实测

Windows 11（10.0.26300），Core Ultra 7 255H，32 GB 内存，Node 24.14、npm 11.9、Python 3.12。原生验证在 WSL Ubuntu 24.04 完成。两份生产构建均由本机 Vite 8.4.4 preview 从 `/c-path/` 提供。使用同一台机器、同一 Chromium 无头浏览器、1366×768，每种构建顺次创建五个新浏览上下文。表中时间单位为毫秒，每格为中位数 / P95，五次采样的 P95 即最大值。局域测量不代表公网或真机速度。

| 指标 | 基线 48 题 | 1.0.0 正式 200 题 | 1.0.0 附加对照 48 题 |
| --- | ---: | ---: | ---: |
| 首次内容绘制 FCP | 400 / 476 | 100 / 120 | 180 / 264 |
| 导航至标题可见后两帧 | 415 / 498 | 127 / 142 | 213 / 296 |
| 搜索至匹配项可见后两帧 | 37 / 44 | 36 / 40 | 47 / 55 |
| 点击题目至编辑器出现后两帧 | 48 / 70 | 79 / 85 | 141 / 157 |
| 第一次输入并运行至输出 | 865 / 876 | 103 / 144 | 156 / 232 |
| 修改输入再次运行至输出 | 76 / 78 | 76 / 78 | 92 / 107 |
| 同一源码提交五组本地测试 | 123 / 125 | 65 / 77 | 80 / 109 |
| 初始 JS / CSS 编码体积，字节 | 100,096 / 4,893 | 88,242 / 3,941 | 82,229 / 3,941 |

- [测量脚本](../tools/measure.mjs) 使用相同查询“两个整数求和”、同一 C 程序与输入 `3 5`、`4 5`。冷运行包含表单操作、工具链加载、编译、执行、等待输出。热运行和批量提交复用相同源码。编辑器计时采用页面内点击事件与 DOM 观察，原始数据中的 `open` 另含 Playwright 定位等待。
- 正式构建第五组输入从 `-8 -9` 改为 `-100000 -100000`。附加对照在临时副本中仅保留两个旧题集的 48 个题号，其他两卷置为空数组，替换求和题的 `testCases` 为基线原值后重新生成索引、构建。此列使用与基线完全一致的五组判题数据，保留新版题面及章节。三轮计时独立，机器负载会变化，不能据此判定题数对耗时的因果影响。
- 首屏 JS 和 CSS 取 Resource Timing 的 `encodedBodySize`，合计 104,989 → 92,183 字节，下降 12.2%。不含媒体、后续加载的编辑器和 WASM。CodeMirror 首次打开的中位数增加 31 毫秒。
- 各取首个上下文，额外运行 30 次前后通过 CDP 请求垃圾回收并读取主页面 JS 堆。基线 3,937,160 → 4,194,268 字节，增加 257,108。正式版 6,288,936 → 6,627,896 字节，增加 338,960。单次观测显示更高占用，未覆盖 Worker、WASM 或浏览器进程，无法由此判断长期泄漏。

## 复现与边界

~~~sh
npm ci
npm run audit:bank
npm run audit:formal
npm run audit:licenses
npm run validate:originals
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e -- --workers=5
npm run screenshots
python tools/package_site.py
python -m zipfile -e .qa-artifact/c-path-v1.0.0-pages.zip .qa-artifact/release-preview
node tools/verify_site.mjs .qa-artifact/release-preview
node tools/measure.mjs release-after .qa-artifact/release-preview
~~~

Windows 原生验证可在仓库根目录执行 `wsl -d Ubuntu-24.04 -- python3 tools/validate_originals.py`。浏览器测试时本机设置 `PLAYWRIGHT_PORT=4273`。复测旧版时在独立目录检出 `770cd2b` 并按对应锁文件安装构建，把旧 dist 放入当前项目的 `.qa-artifact/baseline-dist`，再执行 `node tools/measure.mjs release-before .qa-artifact/baseline-dist`。

[工作流](../.github/workflows/pages.yml) 已在本地解析并核对部署依赖和权限。此记录截取于推送前，当时 Pages 返回 HTTP 200，入口为 `index-CEzQKJB2.js`，远程 HEAD 为 `770cd2b`。后续构建与部署状态见 [GitHub Actions](https://github.com/SiriZhao/c-path/actions/workflows/pages.yml?query=branch%3Amain) 和 [Pages 部署历史](https://github.com/SiriZhao/c-path/deployments/github-pages)。Android 和 iOS 实机仍为 `NOT_VERIFIED`。浏览器使用的单文件 C 子集和数值输入 EOF 差异见[运行器说明](runtime.md)。
