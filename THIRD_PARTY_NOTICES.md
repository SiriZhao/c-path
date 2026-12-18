# 第三方组件与许可 / Third-party notices

CodeTrail 的代码和原创练习按 [MIT](LICENSE) 发布。第三方代码沿用各自的许可。静态站点根目录的 [THIRD_PARTY.txt](public/THIRD_PARTY.txt) 随生产构建分发，保留许可全文及版权声明。仓库保留既有 C_PAT 档案，静态站点只分发来源元数据及空白编辑模板，项目许可不授予外部题面、题解或代码的使用权。

CodeTrail code and original exercises use the [MIT license](LICENSE). The production build includes [THIRD_PARTY.txt](public/THIRD_PARTY.txt) with the copyright notices and license texts for the following components. The site includes metadata only from the pre-existing C_PAT source collection. The archive conveys no rights to third-party statements or solutions.

## Browser components

- [React, React DOM and Scheduler](https://github.com/facebook/react) use MIT.
- [CodeMirror](https://codemirror.net/) and [Lezer](https://lezer.codemirror.net/) provide the editor and language-specific syntax highlighting. Their packages and the supporting utilities @marijn/find-cluster-break, crelt, style-mod and w3c-keyname use MIT.
- [Lucide React](https://github.com/lucide-icons/lucide) uses ISC. Its distribution includes a list of icons derived from [Feather](https://github.com/feathericons/feather) and their MIT license. Both notices are reproduced.
- The generated browser helpers from [Vite](https://github.com/vitejs/vite) and [Rolldown](https://github.com/rolldown/rolldown) use MIT.

The exact installed versions come from [package-lock.json](package-lock.json). Run these commands after a dependency update. Only identical notices are grouped together.

~~~sh
npm ci
node tools/licenses.mjs
node tools/licenses.mjs --check
~~~

## Browser runtimes and language icons

[Runno](https://github.com/runno/runno) supplies the packaged WASI binaries and filesystems via `@runno/sandbox` 0.10.3. [The asset manifest](third_party/engines/assets.json) records upstream SHA-256 values. The build gzip-compresses binaries and re-packs the filesystems for streaming to the browser. Source URLs and upstream identifiers for the component notices are recorded in [sources.json](third_party/engines/sources.json). The [distribution notices](public/THIRD_PARTY.txt) include the license texts collected in [third_party/engines](third_party/engines).

[Simple Icons](https://simpleicons.org/) supplies language identifiers. Individual names, marks and logos belong to their respective owners. The UI uses them to identify courses. [fflate](https://github.com/101arrowz/fflate) packages practice downloads, [Sucrase](https://github.com/alangpierce/sucrase) transforms TypeScript for execution and `@runno/wasi` provides the WASI host. See the lockfile and generated notices for exact package versions.

The online adapters contact Judge0 CE or Wandbox after a learner opts in. The public services run independently of this repository. The site does not bundle their server software.

## C compiler and runtime

CodeTrail bundles selected files from [@basthon/xcc-wasm 0.1.0](https://www.npmjs.com/package/@basthon/xcc-wasm/v/0.1.0) by Romain Casati, based on [xcc](https://github.com/tyfkda/xcc) by tyfkda. Parts of the C library come from [musl](https://musl.libc.org/). The [upstream MIT notices](public/sandrun/XCC-LICENSE) cover all three. The application fetches the two WebAssembly files from the same static deployment on first run.

| npm package file | Repository location |
| --- | --- |
| build/cc.wasm, build/runtime.wasm | public/sandrun/ |
| build/headers.mjs, build/runtime-map.mjs, js/wasi.mjs | src/lib/runtime/vendor/ |
| LICENSE | public/sandrun/XCC-LICENSE |

- [Source repository](https://forge.apps.education.fr/romain.casati/xcc-wasm) · [npm archive](https://registry.npmjs.org/@basthon/xcc-wasm/-/xcc-wasm-0.1.0.tgz)
- Archive integrity (SHA-512) `sha512-4uO0ZcBT045E83GWGby7OjeYaYeqeRqXKmbdqFegUULxnkEFSaNnU7pazPeYzkL7EMZWyTFwe8lBd7jhN5Wzrg==`

[tools/licenses.mjs](tools/licenses.mjs) verifies all six vendor files against pinned SHA-256 digests, normalizing text line endings. The adapter assembles a classic Worker from bundled modules and caps WebAssembly memory in memory after verifying each binary. Keep the original files intact. When upgrading the toolchain, review the license, ABI, memory layout, linker flags and digests before running the browser reference suite.
