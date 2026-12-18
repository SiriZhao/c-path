import { en, t, repository } from '../i18n'
import { preference } from '../lib/runtime/remote'
import { useState } from 'react'
import { Download, Upload } from 'lucide-react'
import { exportProgress, importProgress } from '../lib/storage'
import { useLearning } from '../lib/learning'
import { version } from '../../package.json'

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
  const [compiler, setCompiler] = useState(preference)
  async function read(file: File) {
    try {
      if (file.size > 16000000) throw Error(t('文件超过 16 MB', 'File exceeds 16 MB.'))
      const next = importProgress(await file.text())
      if (
        !confirm(
          t(
            '用导入的学习记录和 ' + Object.keys(next.code).length + ' 份草稿替换当前数据？',
            'Replace current progress and drafts with this file, including ' +
              Object.keys(next.code).length +
              ' drafts?',
          ),
        )
      )
        return
      replace(next)
      setMessage(t('学习记录已导入。', 'Progress imported.'))
    } catch (e) {
      setMessage(
        t('导入失败，已保留当前记录。', 'Import failed. Your current progress is intact. ') +
          (e instanceof Error ? e.message : ''),
      )
    }
  }
  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>{settings ? t('设置', 'Settings') : t('第一次使用 CodeTrail？', 'New to CodeTrail?')}</h1>
      </div>
      {settings ? (
        <section className="panel prose">
          <h2>{t('显示', 'Appearance')}</h2>
          <label>
            {t('界面主题', 'Theme')}{' '}
            <select
              value={p.theme}
              onChange={(e) => {
                const theme = e.target.value === 'dark' ? 'dark' : 'light'
                update((old) => ({ ...old, theme }))
              }}
            >
              <option value="light">{t('浅色', 'Light')}</option>
              <option value="dark">{t('深色', 'Dark')}</option>
            </select>
          </label>
          <h2>{t('代码运行', 'Running code')}</h2>
          <label>
            {t('首选在线服务', 'Preferred online service')}{' '}
            <select
              value={compiler}
              onChange={(e) => {
                try {
                  localStorage.setItem('codetrail.compiler', e.target.value)
                  setCompiler(e.target.value)
                  setMessage(t('已保存运行设置。', 'Runner preference saved.'))
                } catch {
                  setMessage(t('浏览器未允许保存设置。', 'Browser storage is unavailable.'))
                }
              }}
            >
              <option value="default">{t('按语言使用默认服务', 'Use the default for each language')}</option>
              <option value="ce.judge0.com">Judge0 CE</option>
              <option value="wandbox.org">Wandbox</option>
            </select>
          </label>
          <p>
            {t(
              'R、Julia、Zig 和 Nim 默认使用 Wandbox，其余在线语言默认使用 Judge0 CE。此偏好仅影响同时支持两种服务的语言。在线运行前会显示目的站点，请求你同意发送代码和输入。若服务繁忙，可以在这里换用另一个。',
              'R, Julia, Zig and Nim use Wandbox by default. The other online languages start with Judge0 CE. This setting applies when both services support the language. You’ll see the destination and choose whether to share the code and input on each run. If one service is busy, switch here.',
            )}
          </p>
          <h2>{t('学习记录', 'Your progress')}</h2>
          <p>
            {t(
              '草稿、收藏和进度都存在这个浏览器里。换设备时可以导出 JSON 文件，在新设备上导入。兼容 C·Path 的 v1 和 v2 记录。',
              'Drafts, bookmarks and progress live in this browser. Export a JSON file to pick up on another device. You can import both v1 and v2 C·Path progress files.',
            )}
          </p>
          <div className="actions">
            <button onClick={() => download('codetrail-progress', exportProgress(p))}>
              <Download />
              {t('导出记录', 'Export progress')}
            </button>
            <label className="upload">
              <Upload />
              {t('导入记录', 'Import progress')}
              <input
                aria-label={t('导入记录', 'Import progress')}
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
              <button onClick={() => download('codetrail-recovery', backup)}>
                {t('备份原始数据', 'Download original data')}
              </button>
            )}
            {warning && !warning.includes(t('其他标签页', 'another tab')) && (
              <button
                onClick={() => {
                  if (
                    confirm(
                      t(
                        '确认用当前页面的数据重新建立记录？',
                        'Rebuild saved progress using this page’s current data?',
                      ),
                    )
                  ) {
                    try {
                      replace(p)
                    } catch {
                      setMessage(
                        t(
                          '无法写入，请检查浏览器存储权限和剩余空间。',
                          'Check browser storage permissions and available space.',
                        ),
                      )
                    }
                  }
                }}
              >
                {t('重新保存当前记录', 'Save current progress again')}
              </button>
            )}
          </div>
          <p role="status">{message}</p>
          <h2>{t('关于', 'About')}</h2>
          <p>
            CodeTrail {version} · <a href={repository}>{t('源代码与反馈', 'Source and feedback')}</a> ·{' '}
            <a href="./THIRD_PARTY.txt">{t('第三方许可', 'Third-party notices')}</a>
          </p>
        </section>
      ) : (
        <section className="panel prose">
          <h2>{t('先选一条路线', 'Pick a starting point')}</h2>
          <p>
            {en
              ? 'Try a short lesson, change a line and run it. For algorithms, step through the data before opening the exercise.'
              : '先选一章，运行示例，再改一行试试。学算法时可以拖动进度条，看看每一步改变了什么。'}
          </p>
          <div className="actions">
            <a href="#/courses/chapter-1">C</a>
            <a href="#/courses/python-1">Python</a>
            <a href="#/courses/sql-1">SQL</a>
            <a href="#/plans">{t('学习计划', 'Study plans')}</a>
            <a href="#/courses/dsa-1">{t('算法推演', 'Algorithm walkthroughs')}</a>
          </div>
          <p>
            {t(
              '想练调试，从第一组会出错的输入开始。想做小项目，试试为一批姓名排版或清洗日志。学习计划按天安排练习，可以随时从首页接着做。',
              'For debugging practice, start with the first failing example. Prefer a project? Try formatting names or cleaning up logs. Study plans group exercises by day and let you pick up where you left off.',
            )}
          </p>
          <div className="actions">
            <a href="#/plans/debug?language=javascript">{t('排查故障', 'Debug a program')}</a>
            <a href="#/practice/project-python-badge">{t('印一张姓名牌', 'Print a name badge')}</a>
            <a href="#/practice/html-lab-journal">{t('写一篇网页日记', 'Build a journal page')}</a>
          </div>
          <h2>{t('怎样判断是否做对', 'How grading works')}</h2>
          <p>
            {t(
              '“运行”使用输入框中的数据。“运行样例”比对题面示例。“提交本地测试”或“提交在线测试”会核对整套用例，全部通过才记录对应状态。除换行格式和末尾一个换行外，空格、标点和大小写都参与比较。',
              'Run uses your input. Run examples checks the samples shown in the problem. Submit tests or Submit online checks the complete set and records a pass only when every case matches. Spaces, punctuation and case count. Line endings and one final newline are normalized.',
            )}
          </p>
          <p>
            {t(
              '代码补全题只需选出缺失的片段。做 HTML 和 CSS 练习时，预览会随编辑更新。点击“检查页面”核对页面结构、属性和浏览器算出的样式。未通过的检查会列出当前值和要求。',
              'In a completion exercise, choose the missing snippet. In HTML and CSS labs, watch the preview update as you type. Check page compares the document structure, attributes and computed styles with the requirements and shows what still needs work.',
            )}
          </p>
          <p>
            {t(
              '在编辑器工具栏点击下载即可带走这道题。ZIP 中有当前草稿、初始代码、题面、自定义输入和每组测试的输入与预期输出。电脑上安装对应语言的运行环境后即可独立练习。',
              'Use Download practice pack in the editor to take a problem with you. The ZIP includes your draft, the starter, the problem, your custom input and all input and expected output files. Use your own compiler or interpreter to work locally.',
            )}
          </p>
          <p>
            {t(
              '题库总数按题目去重。同一题可切换语言，每种语言各存一份草稿和测试记录。算法题用任一语言通过即可完成。切换中英文会保留进度。',
              'The library counts each exercise once. Switch languages to keep separate drafts and test results. Solving an algorithm in any language completes it. Your progress follows you between Chinese and English.',
            )}
          </p>
          <h2>{t('程序在哪里运行', 'Where your program runs')}</h2>
          <p>
            {t(
              'C、C++、Python、JavaScript、TypeScript、Ruby、PHP 和 SQL 在浏览器中运行。首次使用按需加载相应工具。C 采用 xcc 的单文件子集，SQL 使用 SQLite，TypeScript 运行前移除类型标注。',
              'C, C++, Python, JavaScript, TypeScript, Ruby, PHP and SQL run in your browser. The tools load on demand. C uses a single-file subset supported by xcc. SQL uses SQLite. TypeScript annotations are stripped before execution.',
            )}
          </p>
          <p>
            {t(
              '其他语言通过 Judge0 CE 或 Wandbox 在线运行。每次确认后才发送代码和输入，服务可能保留提交。在线测试会把每组数据作为一行送入程序，保留模板中的读入循环即可。服务繁忙时可在设置中更换支持的服务。',
              'Other languages use Judge0 CE or Wandbox with your permission for each run. Those services may keep submissions. Online tests send one case per line. Keep the starter’s input loop so it processes them all. You can change the preferred service in Settings.',
            )}
          </p>
          <h2>{t('读懂报错', 'Reading diagnostics')}</h2>
          <p>
            {t(
              '编译报错先看第一条提示和它上一行。运行中断时检查数组边界和除数。超时先检查循环能否结束。答案不符时展开测试详情，比较第一处差异。',
              'Start with the first compiler message and the line above it. On a runtime error, check array bounds and divisors. For timeouts, check loop conditions. For a wrong answer, expand the test to find the first difference.',
            )}
          </p>
          <h2>{t('编辑快捷键', 'Editor shortcuts')}</h2>
          <p>
            {t(
              'Ctrl / ⌘ + Enter 运行，Tab 缩进，Shift + Tab 减少缩进。按 Esc 再按 Tab 离开编辑器。手机可以用代码上方的符号栏。',
              'Run with Ctrl / ⌘ + Enter. Indent with Tab and outdent with Shift + Tab. Press Esc then Tab to leave the editor. On mobile, use the symbol bar above the code.',
            )}
          </p>
          <a className="primary" href="#/practice/orig-hello-world">
            {t('打开第一题', 'Try the first exercise')}
          </a>
        </section>
      )}
    </div>
  )
}
