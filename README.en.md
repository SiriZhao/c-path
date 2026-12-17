# C·Path

[简体中文](README.md) · [First exercise](https://sirizhao.github.io/c-path/#/practice/orig-hello-world) · [Lessons](https://sirizhao.github.io/c-path/#/courses) · [All exercises](docs/exercises.md) · [Verification](docs/qa-status.md)

C·Path is a Chinese-language C workbook for beginners. Run small examples, edit a program, inspect a compiler diagnostic and retry a local test in the browser. Students need no installation, account or API key. Screenshots and counts below describe **1.0.0** in this repository. The public site serves the last Pages deployment.

![First exercise, chapter progress and topic shortcuts](assets/screenshots/v1.0.0/home.png)

## Try a first exercise

1. Open [the first lesson](https://sirizhao.github.io/c-path/#/courses/chapter-1) to run a short example. Remove the first newline and predict what changes.
2. Open [Hello, C·Path!](https://sirizhao.github.io/c-path/#/practice/orig-hello-world) and choose **运行**. The starter prints `Hello, C!`.
3. Choose **提交本地测试** to compare the output. Edit the greeting and retry. Hints appear one at a time. The reference and explanation stay closed until requested.
4. Continue to the next question, or mark it for review. Export a JSON backup in **设置** before clearing site data or changing browsers.

![Search and filter the exercise bank](assets/screenshots/v1.0.0/bank.png)

The 12 chapters cover output, variables, decisions, loops, functions, recursion, types, arrays, matrices, search, strings, pointers, allocation, records and small applications. Every chapter has an editable example. Selected lessons let students step through the original program's variables.

| Collection | Scope |
| --- | --- |
| 200 original exercises | 1,323 distinct cases within their respective exercises. The 397 examples are a subset. Three no-input tasks use one case each. All other tasks have at least five. |
| 38 C_PAT records | Separate provenance archive. The site exposes metadata and a scratch editor without a judge. |

![Problem, CodeMirror editor and local console](assets/screenshots/v1.0.0/practice.png)

Ctrl or Command + Enter runs the editor. Tab indents. Press Escape then Tab to move focus out. On phones, switch between the problem, code and results. The mobile symbol strip scrolls horizontally.

| Phone | Editor | Dark mode |
| --- | --- | --- |
| ![Phone dashboard](assets/screenshots/v1.0.0/home-mobile.png) | ![Mobile editor](assets/screenshots/v1.0.0/editor-mobile.png) | ![Dark editor](assets/screenshots/v1.0.0/practice-dark-mobile.png) |

## Execution and privacy

The browser downloads xcc-wasm from the same site on first use. A sandboxed frame hosts a Worker with disposable program instances, streams and temporary files. The supported single-file C subset differs from desktop C11 toolchains. See [runtime notes](docs/runtime.md) for limits and known input differences.

The local judge compares actual stdout, normalizes line endings and allows one optional final newline. Spaces still matter. Local cases are visible and cannot enforce which algorithm was used. Reference programs are also checked with GCC and Clang in C11 mode.

Drafts, progress, review lists and preferences stay in the current browser. The settings page accepts v1 and v2 JSON backups. If another tab changes a record, export your local changes before reloading.

## Development

Use Node.js 24, npm, Python 3.12, GCC and Clang. On Windows, Ubuntu under WSL can run the native validator.

~~~sh
npm ci
npm run dev
~~~

Use the printed URL with the path `/c-path/`. Run `npm run catalog` after changing question data. The dev, test, typecheck and build commands regenerate the index automatically.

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

Playwright starts its own production preview on port 4173. Set `PLAYWRIGHT_PORT` to select another test port. Serve `dist/` over HTTP at `/c-path/`. Run `python tools/package_site.py` for a checked ZIP and SHA-256 manifest. Only a validated push to main is eligible for Pages deployment.

[Contributing](CONTRIBUTING.md) · [Architecture](docs/architecture.md) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [MIT](LICENSE)

C·Path is independent of Zhejiang University, PAT and course providers.
