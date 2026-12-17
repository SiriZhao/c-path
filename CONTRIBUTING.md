# Contributing to C·Path

## 反馈与投稿 · Feedback

[学习路径](https://sirizhao.github.io/c-path/#/courses) · [使用帮助](https://sirizhao.github.io/c-path/#/help) · [提交反馈 / Open an issue](https://github.com/SiriZhao/c-path/issues/new/choose)

- 题目纠错请注明题名或 ID。判题争议可附最小输入和手算过程。投稿前先读[题目贡献规范](docs/question-authoring.md)，说明学习目标和内容来源。
- 运行或界面故障请注明浏览器、设备和复现步骤。提出功能建议时，请描述学生在哪一步遇到了困难。
- 反馈会公开。请使用虚构输入，隐去个人信息、密钥和本机路径。无需上传完整答案、学习记录备份或个人草稿。

Reports are public. Use a small example with invented data. Include the exercise ID or reproduction steps and keep private data, exported progress and complete solutions out of issues.

## Code and content changes

Keep the first exercise usable without an account, network compiler or local development toolchain. Preserve question IDs, old draft imports and the distinction between a clean exit and a correct answer.

- Read the [exercise guide](docs/question-authoring.md) before editing a collection. Include the independent specification, C solution, examples, several distinct boundary tests, progressive hints and redistribution terms.
- For runtime work, document changes to limits, cancellation, input fidelity and isolation. Verify a stopped task cannot update the next question. Run the real browser matrix.
- Use the [development and verification commands](README.en.md#development). Attach actual output or screenshots, identify emulators, and list any unverified conditions. Run third-party native submissions only after review or inside an isolated environment.

中文说明见[运行方法](README.zh-CN.md)、[题目贡献规范](docs/question-authoring.md)和[架构说明](docs/architecture.md)。
