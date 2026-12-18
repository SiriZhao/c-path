import { t } from '../i18n'
import { BrowserCompilerAdapter } from './runtime/browser-adapter'
import type { CompilerAdapter, ExecutionLimits, ExecutionResult, OnProgress } from './runtime/types'
export type { RuntimePhase } from './runtime/types'

export type JudgeResult = ExecutionResult & { message: string; line?: number }

export const DEFAULT_LIMITS: ExecutionLimits = {
  timeoutMs: 2000,
  compileTimeoutMs: 30_000,
  maxInputBytes: 16_384,
  maxOutputBytes: 64_000,
}

export const compilerAdapter: CompilerAdapter = new BrowserCompilerAdapter()

function explainCompile(diagnostic: string) {
  const expected = /\x60([^']+)' expected/.exec(diagnostic)?.[1]
  if (expected === ';')
    return t(
      '可能漏了分号。检查标记位置前的语句，尤其是上一行的末尾。',
      'A semicolon may be missing. Check the statement before the marker, especially the end of the previous line.',
    )
  if (expected && [')', '}', ']'].includes(expected))
    return t(
      `缺少 ${expected}，从报错处往前检查括号是否成对。`,
      `Missing ${expected}. Check the matching brackets before the highlighted location.`,
    )
  if (/missing .&./i.test(diagnostic))
    return t(
      'scanf 需要写入变量的地址。读取普通数值时，检查变量名前是否缺少 &。',
      'scanf needs an address to write to. When reading a number, check for a missing & before the variable name.',
    )
  if (/format .*expects argument/.test(diagnostic))
    return t(
      '格式说明符和实参的类型不一致。逐个核对 % 后的字母和变量类型。',
      'A format specifier does not match its argument. Check each conversion letter against the variable type.',
    )
  if (/undeclared/.test(diagnostic))
    return t(
      '这个名字还没有声明。检查拼写、大小写、声明的位置和需要包含的头文件。',
      'This name is undeclared. Check spelling and case, then look for a missing declaration or header.',
    )
  if (/undefined reference/.test(diagnostic))
    return t(
      '找不到函数或变量的定义。检查拼写、函数体和浏览器支持的标准库。',
      'No definition was found. Check the spelling, the function body and the library functions supported in the browser.',
    )
  if (/missing main function|main must return int/.test(diagnostic))
    return t(
      '程序需要一个返回 int 的 main 函数作为入口。',
      'Define an entry point named main that returns int.',
    )
  if (/static storage/.test(diagnostic))
    return t(
      '检查全局数组的大小。浏览器中程序的线性内存上限为 32 MiB。',
      'Check the size of your global arrays. The browser runner allows 32 MiB of linear memory.',
    )
  return t(
    '先查看第一条编译诊断。修好最早的一处错误后重新运行，后续错误可能一起消失。',
    'Start with the first compiler message and run again after fixing it. Later errors may clear up too.',
  )
}

function explainRuntime({ detail = '', exitCode }: ExecutionResult) {
  if (/divi(de|sion).*zero|remainder.*zero/i.test(detail))
    return t(
      '除数为零。检查 / 和 % 右侧的值，特别是输入为 0 的情况。',
      'Division by zero. Check the right operand of / and %, especially when the input contains zero.',
    )
  if (/array index out of bounds/i.test(detail))
    return t(
      '数组下标越界。长度为 n 的数组从 0 开始，最后一个有效下标是 n - 1。',
      'Array index out of bounds. An array of length n has valid indices from 0 through n − 1.',
    )
  if (/NULL pointer/i.test(detail))
    return t(
      '程序访问了空指针。检查赋值、分配结果和解引用前的判断。',
      'Null pointer access. Check assignments and allocation results before dereferencing.',
    )
  if (/call stack|too much recursion|stack overflow/i.test(detail))
    return t(
      '调用栈溢出。检查递归终止条件和局部数组的大小。',
      'Stack overflow. Check the base case of recursive calls and the size of local arrays.',
    )
  if (/file limit|I\/O size/i.test(detail))
    return t(
      '文件或单次读写超过限制。请减少数据量并检查文件位置。',
      'A file or I/O operation exceeded the limit. Try smaller transfers and check the file location.',
    )
  if (exitCode !== null)
    return t(
      `程序返回了非零退出码 ${exitCode}。检查提前返回的位置和输入格式。`,
      `Exit code ${exitCode}. Check for early returns and mismatched input formats.`,
    )
  return t(
    '程序未能正常结束。检查输入、数组下标和指针访问。',
    'The program stopped unexpectedly. Check the input, array indices and pointer accesses.',
  )
}

export function explainResult(result: ExecutionResult): JudgeResult {
  // Keep student stderr out of diagnosis. Only parse actual compiler or VM messages.
  const diagnostics = result.compileDiagnostics.split('\n').filter((line) => /^main\.c(\(\d+\))?:/.test(line))
  const diagnostic = diagnostics.find((line) => !line.includes(': warning:')) ?? diagnostics[0] ?? ''
  const compileLine = /^main\.c\((\d+)\)/.exec(diagnostic)?.[1]
  const runtimeLine = /\(main\.c, line (\d+)\)/.exec(result.detail ?? '')?.[1]
  switch (result.status) {
    case 'OK':
      return {
        ...result,
        message: diagnostic
          ? explainCompile(diagnostic)
          : t('程序已正常结束。', 'The program finished normally.'),
        line: Number(compileLine) || undefined,
      }
    case 'COMPILATION_ERROR':
      return { ...result, message: explainCompile(diagnostic), line: Number(compileLine) || undefined }
    case 'RUNTIME_ERROR':
      return { ...result, message: explainRuntime(result), line: Number(runtimeLine) || undefined }
    case 'TIME_LIMIT_EXCEEDED':
      return {
        ...result,
        message:
          result.detail ??
          t(
            '运行超时，已停止程序。检查循环变量是否更新，以及结束条件能否满足。',
            'Time limit reached. Check that loop variables change and that the exit condition can be met.',
          ),
      }
    case 'OUTPUT_LIMIT_EXCEEDED':
      return {
        ...result,
        message: t(
          '输出超出限制，已停止程序。检查循环中的打印次数。',
          'Output limit reached. Check how often your loops print.',
        ),
      }
    case 'CANCELLED':
      return {
        ...result,
        message: t('已停止。修改后可以重新运行。', 'Stopped. Edit your code and run it again.'),
      }
    case 'UNAVAILABLE':
      return {
        ...result,
        message: t(
          '运行器暂时不可用。请检查网络与浏览器支持后重试。',
          'The runner is unavailable. Check your network and browser support before retrying.',
        ),
      }
  }
}

export async function runCCode(
  source: string,
  input: string,
  limits = DEFAULT_LIMITS,
  signal?: AbortSignal,
  onProgress?: OnProgress,
): Promise<JudgeResult> {
  return explainResult(await compilerAdapter.execute(source, input, limits, signal, onProgress))
}
