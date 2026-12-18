# 更新日志 · Changelog

## 2.0.0 — 2026-12-18

C·Path 更名为 **CodeTrail 码途**。新的学习台与仓库入口统一使用 `code-trail`，保留原 C 题号、历史来源和浏览器学习记录。

- 提供 38 门语言、HTML 与 CSS 和数据结构与算法共 41 条路径。500 章课程、1,320 道去重练习、8 套学习计划均可切换中英文。
- 新增语言专项修复与小项目各 216 题、SQL 及共享基础题各 36 题、100 道算法题、468 道补全练习和 48 个网页实验。原有 C 课程保留 200 道正式练习。
- 20 章算法支持修改数据、逐步推演和自动播放。算法题可以用 37 种语言作答，参考实现覆盖十种语言。
- 8 门语言在浏览器运行，30 门语言可在确认后使用在线编译服务。HTML 与 CSS 支持即时预览和页面检查。
- 新增多语言草稿、练习 ZIP、跨语言搜索、首页计划和按天选题。更新双语文档、浏览器截图、许可清单与构建验证。

**English** — CodeTrail expands the original C course into a bilingual learning platform. Try a mini project, reproduce a bug, change the inputs to an algorithm trace or build a web page. The original C IDs and browser progress are preserved. See the [English overview](README.en.md) for paths, counts and runtime options.

## 1.0.0 — 2026-12-17

- Replace the landing page with a Chinese learning dashboard, 12 runnable lessons, searchable practice and separate review lists.
- Keep all legacy exercise IDs, revise the original 48 tasks and add 152 new exercises. The formal bank contains 200 exercises and 1,323 local cases. Keep 38 source records separate and exclude archived source code from the site.
- Add CodeMirror, mobile editing and results, keyboard controls, sample reuse, per-case differences, diagnostics, progressive hints and opt-in references.
- Self-host xcc-wasm in an opaque frame and Worker, terminate cancelled tasks, reuse compiled modules and isolate each program instance.
- Recover old progress and drafts, protect unreadable records, detect changes from other tabs and preserve search filters.
- Verify independent oracles and mutants, gate deployment on both native compilers and five browser configurations using the same production build.

## Phase 6 snapshot (770cd2b)

- Redesigned the learning dashboard, roadmap, question bank and help flow.
- Added 38 original exercises, bringing the formal practice set to 48 questions and 240 local tests.
- Separated C_PAT source records from the default formal practice list.
- Added a formal question completeness audit and bilingual README screenshots.
- Added clear start paths, featured exercises, topic/difficulty filters, favorites and reference-solution disclosure.
- Added bilingual getting-started and FAQ documentation plus fresh light, dark, mobile, runtime and compiler-error screenshots.

## 0.1.0

- Initial public C·Path learning workspace and browser C runtime.
