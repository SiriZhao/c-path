import { strToU8, zipSync } from 'fflate'
import type { Lab } from '../data/web'
import { t, en } from '../i18n'
import type { PracticeQuestion as Question } from '../types'

export function practicePack(q: Question, language: string, ext: string, source: string, input: string) {
  const filename =
    (language === 'java' || language === 'scala' || language === 'haskell' ? 'Main' : 'main') + '.' + ext
  const files: Record<string, Uint8Array> = {
    [filename]: strToU8(source),
    ['starter/' + filename]: strToU8(q.starterCode),
    'custom.in': strToU8(input),
  }
  for (const [i, test] of q.testCases.entries()) {
    const prefix = 'tests/' + String(i + 1).padStart(2, '0')
    files[prefix + '.in'] = strToU8(test.input)
    files[prefix + '.out'] = strToU8(test.expectedOutput)
  }
  const localHelp: Record<string, string> = {
    erlang: t(
      '用 escript main.escript 运行，每行一组数据。',
      'Run escript main.escript with one input case per line.',
    ),
    zig: t(
      '模板采用 Zig 0.13.0 的标准库接口。在本地使用 zig run main.zig 并重定向输入。',
      'The starter targets the Zig 0.13.0 standard library. Redirect a test file to zig run main.zig.',
    ),
    cobol: t(
      '使用 GnuCOBOL 编译，执行 cobc -x -free main.cob 后将测试输入重定向给程序。',
      'Build with GnuCOBOL using cobc -x -free main.cob and redirect a test input to the program.',
    ),
    sql: t(
      '逐组新建空的 SQLite 数据库，执行 .in 文件的建表语句和数据后，再运行查询。用 | 分隔列，不输出列名。',
      'For each case, start a fresh SQLite database, run the setup in its .in file, then run your query. Separate columns with | and omit column headers.',
    ),
    php: t(
      '浏览器模板从虚拟文件 /input.txt 读取输入。在本机把模板中的 /input.txt 改为 php://stdin，再将输入文件重定向到 PHP 程序。',
      'The browser starter reads a virtual /input.txt file. Replace that path with php://stdin for the PHP CLI and redirect each input file to the program.',
    ),
    javascript: t(
      '网页提供全局字符串 input。在本机用 Node.js 运行时，可以在源码开头添加 const input = require("node:fs").readFileSync(0, "utf8")，再把测试输入重定向到标准输入。',
      'The web runner supplies an input string. For Node.js in CommonJS mode, prepend const input = require("node:fs").readFileSync(0, "utf8") and redirect a test file to standard input.',
    ),
    typescript: t(
      '网页提供全局字符串 input。本机运行时将 declare const input: string 替换为从标准输入读取全文的代码，比如在支持 Node 类型的 CommonJS 工程中使用 const input = require("node:fs").readFileSync(0, "utf8")。',
      'The web runner supplies input. Replace declare const input: string with a standard input reader, such as const input = require("node:fs").readFileSync(0, "utf8") in a CommonJS project with Node types.',
    ),
  }
  const how =
    localHelp[language] ??
    t(
      '逐组运行程序，把 .in 文件作为标准输入。',
      'Run the program separately for each .in file, passing its contents to standard input.',
    )
  const section = (zh: string, en: string, body: string | null) => '## ' + t(zh, en) + '\n\n' + (body ?? '')
  const text =
    [
      '# ' + q.title,
      'CodeTrail · ' + q.id + ' · ' + q.chapter,
      q.statement,
      section('输入', 'Input', q.inputFormat),
      section('输出', 'Output', q.outputFormat),
      section('约束', 'Constraints', q.constraints),
      section(
        '在本机练习',
        'Practice locally',
        t(
          filename +
            ' 是下载时的代码。starter/ 保存初始版本，custom.in 是自定义输入。tests/ 中有 ' +
            q.testCases.length +
            ' 组测试，每组使用同名的 .in 和 .out 文件。',
          filename +
            ' contains your current code. Find the original starter in starter/ and your custom input in custom.in. The tests/ folder contains ' +
            q.testCases.length +
            ' matching .in and .out pairs.',
        ),
      ),
      how,
      t(
        '将实际输出与对应的 .out 文件比较。可忽略行尾格式差异和最后一个换行符，其余空白和大小写要一致。',
        'Compare your output to the corresponding .out file. Line ending style and one final newline may differ. Other whitespace and letter case matter.',
      ),
      'https://sirizhao.github.io/code-trail/#/practice/' + q.id,
    ].join('\n\n') + '\n'
  files['README.md'] = strToU8(text)
  return zipSync(files, { level: 6 })
}

export function downloadPractice(q: Question, language: string, ext: string, source: string, input: string) {
  const bytes = practicePack(q, language, ext, source, input)
  saveZip(q.id, bytes)
}

export function downloadLab(q: Lab, source: string) {
  const lang = en ? 1 : 0
  const filename = q.markup ? 'main.css' : 'main.html'
  const files: Record<string, Uint8Array> = {
    [filename]: strToU8(source),
    ['starter/' + filename]: strToU8(q.starter),
    'checks.json': strToU8(JSON.stringify(q.checks, null, 2)),
    'README.md': strToU8(
      [
        '# ' + q.title[lang],
        q.statement[lang],
        t(
          '按 checks.json 中的条件检查页面。starter/ 保存初始代码。',
          'Check the page against checks.json. The starter/ folder contains the original code.',
        ),
        'https://sirizhao.github.io/code-trail/#/practice/' + q.id,
      ].join('\n\n') + '\n',
    ),
  }
  if (q.markup)
    files['index.html'] = strToU8(
      '<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="main.css">\n' + q.markup,
    )
  saveZip(q.id, zipSync(files, { level: 6 }))
}

function saveZip(id: string, bytes: Uint8Array) {
  const url = URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/zip' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'CodeTrail-' + id + '.zip'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
