import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { exportProgress, importProgress } from '../lib/storage'
import { useLearning } from '../lib/learning'
import pkg from '../../package.json'

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
export default function Info({ settings }: { settings: boolean }) {
  const { progress: p, update, backup, replace, warning } = useLearning()
  const [message, setMessage] = useState('')
  async function read(file: File) {
    try {
      if (file.size > 16000000) throw Error('文件超过 16 MB')
      const next = importProgress(await file.text())
      if (
        !confirm(
          '将用文件中的 ' +
            Object.keys(next.code).length +
            ' 份草稿及学习记录替换当前数据。确认前请先导出备份。',
        )
      )
        return
      replace(next)
      setMessage('学习记录已导入。')
    } catch (e) {
      setMessage('导入失败，已保留当前记录。' + (e instanceof Error ? e.message : ''))
    }
  }
  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>{settings ? '设置' : '第一次使用 C·Path？'}</h1>
      </div>
      {settings ? (
        <section className="panel prose">
          <h2>显示</h2>
          <label>
            界面主题{' '}
            <select
              value={p.theme}
              onChange={(e) => {
                const theme = e.target.value === 'dark' ? 'dark' : 'light'
                update((old) => ({ ...old, theme }))
              }}
            >
              <option value="light">浅色</option>
              <option value="dark">深色</option>
            </select>
          </label>
          <h2>学习记录</h2>
          <p>
            草稿、收藏、练习状态仅保存在这个浏览器中。清除站点数据或更换设备前，请导出 JSON 文件。支持旧版 v1
            和 v2 记录。
          </p>
          <div className="actions">
            <button onClick={() => download('c-path-progress', exportProgress(p))}>
              <Download />
              导出记录
            </button>
            <label className="upload">
              <Upload />
              导入记录
              <input
                aria-label="导入记录"
                type="file"
                accept="application/json,.json"
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  e.target.value = ''
                  if (f) void read(f)
                }}
              />
            </label>
            {backup !== null && (
              <button onClick={() => download('c-path-recovery', backup)}>备份原始数据</button>
            )}
            {warning && !warning.includes('其他标签页') && (
              <button
                onClick={() => {
                  if (confirm('请先备份。确认用当前页面的数据重新建立记录？')) {
                    try {
                      replace(p)
                    } catch {
                      setMessage('无法写入，请检查浏览器存储权限和剩余空间。')
                    }
                  }
                }}
              >
                重新保存当前记录
              </button>
            )}
          </div>
          <p role="status">{message}</p>
          <h2>关于</h2>
          <p>
            C·Path {pkg.version} · <a href="https://github.com/SiriZhao/c-path">源代码与反馈</a> ·{' '}
            <a href="./THIRD_PARTY.txt">第三方许可</a>
          </p>
        </section>
      ) : (
        <section className="panel prose">
          <h2>从一行输出开始</h2>
          <p>
            打开<a href="#/courses/chapter-1">第一章</a>
            ，运行示例。进入练习后，先点“运行”看程序输出，再把问候语改成题目要求的文字。需要输入的题目可以点“填入输入”。
          </p>
          <h2>怎样判断是否做对</h2>
          <p>
            “运行”使用输入框中的数据。“运行样例”比对题面示例。“提交本地测试”在浏览器中逐组验证，全部通过才记录为本地测试通过。除了换行格式和末尾一个换行，空格、标点和大小写都参与比较。测试只检查实际输出，不能证明你采用了指定写法。
          </p>
          <p>编译错误、运行错误、超时和错误答案代表不同问题。</p>
          <p>
            先看编译器指出的行及上一行。程序出错时检查数组边界和除数。超时先检查循环能否结束。结果不符时展开测试详情，比较第一处差异。
          </p>
          <h2>编辑与运行</h2>
          <p>
            Ctrl / ⌘ + Enter 运行，Tab 缩进，Shift + Tab 减少缩进。按 Esc 再按 Tab
            离开编辑器。手机可用代码上方的符号栏。
          </p>
          <p>
            这里使用 xcc 的单文件 C 子集。一次提供全部输入，不能中途追加。每组程序限时 2 秒，输入不超过 16
            KiB，输出与错误信息合计不超过 64,000
            字节。不支持访问设备文件。首次运行需要加载本地站点的编译工具，连接中断后可重新运行。
          </p>
          <a className="primary" href="#/practice/orig-hello-world">
            打开第一题
          </a>
        </section>
      )}
    </div>
  )
}
