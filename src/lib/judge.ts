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
  if (expected === ';') return '可能漏了分号。检查标记位置前的语句，尤其是上一行的末尾。'
  if (expected && [')', '}', ']'].includes(expected))
    return `缺少 ${expected}，从报错处往前检查括号是否成对。`
  if (/missing .&./i.test(diagnostic))
    return 'scanf 需要写入变量的地址。读取普通数值时，检查变量名前是否缺少 &。'
  if (/format .*expects argument/.test(diagnostic))
    return '格式说明符和实参的类型不一致。逐个核对 % 后的字母和变量类型。'
  if (/undeclared/.test(diagnostic))
    return '这个名字还没有声明。检查拼写、大小写、声明的位置和需要包含的头文件。'
  if (/undefined reference/.test(diagnostic))
    return '找不到函数或变量的定义。检查拼写、函数体和浏览器支持的标准库。'
  if (/missing main function|main must return int/.test(diagnostic))
    return '程序需要一个返回 int 的 main 函数作为入口。'
  if (/static storage/.test(diagnostic)) return '检查全局数组的大小。浏览器中程序的线性内存上限为 32 MiB。'
  return '先查看第一条编译诊断。修好最早的一处错误后重新运行，后续错误可能一起消失。'
}

function explainRuntime({ detail = '', exitCode }: ExecutionResult) {
  if (/divi(de|sion).*zero|remainder.*zero/i.test(detail))
    return '除数为零。检查 / 和 % 右侧的值，特别是输入为 0 的情况。'
  if (/array index out of bounds/i.test(detail))
    return '数组下标越界。长度为 n 的数组从 0 开始，最后一个有效下标是 n - 1。'
  if (/NULL pointer/i.test(detail)) return '程序访问了空指针。检查赋值、分配结果和解引用前的判断。'
  if (/call stack|too much recursion|stack overflow/i.test(detail))
    return '调用栈溢出。检查递归终止条件和局部数组的大小。'
  if (/file limit|I\/O size/i.test(detail)) return '文件或单次读写超过限制。请减少数据量并检查文件位置。'
  if (exitCode !== null) return `程序返回了非零退出码 ${exitCode}。检查提前返回的位置和输入格式。`
  return '程序未能正常结束。检查输入、数组下标和指针访问。'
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
        message: diagnostic ? explainCompile(diagnostic) : '程序已正常结束。',
        line: Number(compileLine) || undefined,
      }
    case 'COMPILATION_ERROR':
      return { ...result, message: explainCompile(diagnostic), line: Number(compileLine) || undefined }
    case 'RUNTIME_ERROR':
      return { ...result, message: explainRuntime(result), line: Number(runtimeLine) || undefined }
    case 'TIME_LIMIT_EXCEEDED':
      return {
        ...result,
        message: result.detail ?? '运行超时，已停止程序。检查循环变量是否更新，以及结束条件能否满足。',
      }
    case 'OUTPUT_LIMIT_EXCEEDED':
      return { ...result, message: '输出超出限制，已停止程序。检查循环中的打印次数。' }
    case 'CANCELLED':
      return { ...result, message: '已停止。修改后可以重新运行。' }
    case 'UNAVAILABLE':
      return { ...result, message: '运行器暂时不可用。请检查网络与浏览器支持后重试。' }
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
