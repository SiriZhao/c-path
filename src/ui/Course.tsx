import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Play, ChevronRight } from 'lucide-react'
import { chapters, practiceLink, twoDigits } from '../data'
import { groupFor, local, trackById, bankFor } from '../data/library'
import { en, t, chapterNumber, countText } from '../i18n'
import { englishLessons } from './lessons.en'
const title = (number: number) => local(trackById.get('c')!.chapters[number - 1].title)
import { useLearning } from '../lib/learning'
import { done } from '../lib/storage'
import { lessons, program } from './lessons'
import { runCCode, type JudgeResult } from '../lib/judge'

function Trace({ n }: { n: number }) {
  const [step, setStep] = useState(0)
  const pointer = n === 10,
    values = pointer ? [2, 4, 6] : n === 7 ? [3, 1, 4, 2] : [1, 2, 3, 4]
  if (pointer) {
    if (step >= 1) values[0]++
    if (step === 3) values[1] = 9
  }
  const pos = pointer ? Number(step >= 2) : step - 1
  const sum = values.slice(0, step).reduce((a, b) => a + b, 0)
  return (
    <section className="trace">
      <h3>{pointer ? t('跟踪指针 p', 'Trace pointer p') : t('逐轮查看累加器', 'Follow the running sum')}</h3>
      <div className="cells">
        {values.map((v, i) => (
          <div key={i} className={i === pos ? 'selected' : ''}>
            {n === 4 ? 'i = ' + v : 'a[' + i + ']'}
            <b>{v}</b>
          </div>
        ))}
      </div>
      <p aria-live="polite">
        {pointer
          ? [
              t('p 指向 a[0]', 'p points to a[0].'),
              t('*p 加 1，a[0] 变为 3', 'Incrementing *p changes a[0] to 3.'),
              t('p 移到 a[1]，数组内容不变', 'p moves to a[1]. The array is unchanged.'),
              t('*p 赋成 9，a[1] 随之改变', 'Assigning 9 to *p updates a[1].'),
            ][step]
          : step
            ? t('本轮 sum = ', 'This step gives sum = ') +
              (sum - values[pos]) +
              ' + ' +
              values[pos] +
              ' = ' +
              sum
            : t('循环开始前，sum = 0', 'Before the loop, sum = 0')}
      </p>
      <div className="actions">
        <button disabled={!step} onClick={() => setStep(step - 1)}>
          {t('上一步', 'Previous step')}
        </button>
        <button onClick={() => setStep((step + 1) % (values.length + 1))}>
          {step === values.length ? t('从头看', 'Restart') : t('下一步', 'Next step')}
        </button>
      </div>
    </section>
  )
}

export default function Course({ id }: { id?: string }) {
  const { progress: p, update } = useLearning()
  const c = chapters.find((item) => item.id === (id || p.currentChapter)) ?? chapters[0]
  const original = lessons[c.number - 1]
  const lesson = en ? { ...original, ...englishLessons[c.number - 1] } : original
  const group = groupFor(c.id)
  const q = group.find((item) => !done(p, item.id)) ?? group[0]
  const [input, setInput] = useState(lesson.input ?? '')
  const [code, setCode] = useState(program(lesson))
  const [result, setResult] = useState<JudgeResult>()
  const [busy, setBusy] = useState(false)
  const controller = useRef<AbortController | null>(null)
  useEffect(() => {
    update((old) => (old.currentChapter === c.id ? old : { ...old, currentChapter: c.id }))
    return () => controller.current?.abort()
  }, [c.id, update])
  async function execute() {
    if (busy) {
      controller.current?.abort()
      return
    }
    const task = new AbortController()
    controller.current = task
    setBusy(true)
    try {
      setResult(await runCCode(code, input, undefined, task.signal))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="page">
      <div className="page-head">
        <h1>
          <a href="#/courses">{t('学习路径', 'Learning paths')}</a> / C
        </h1>
      </div>
      <div className="lesson-layout">
        <nav className="panel lesson-nav" aria-label={t('选择章节', 'Choose a chapter')}>
          {chapters.map((item) => (
            <a key={item.id} href={'#/courses/' + item.id} aria-current={c === item ? 'page' : undefined}>
              {twoDigits(item.number)}　{title(item.number)}
              <ChevronRight />
            </a>
          ))}
        </nav>
        <select
          className="lesson-select"
          aria-label={t('选择章节', 'Choose a chapter')}
          value={c.id}
          onChange={(e) => (location.hash = '#/courses/' + e.target.value)}
        >
          {chapters.map((item) => (
            <option key={item.id} value={item.id}>
              {twoDigits(item.number)}　{title(item.number)}
            </option>
          ))}
        </select>
        <article className="panel lesson">
          <div className="chapter-caption">
            {chapterNumber(c.number)} · {title(c.number)}
          </div>
          <h2>{lesson.name}</h2>
          <p>{lesson.intro}</p>
          <textarea
            className="demo"
            rows={code.split('\n').length}
            aria-label={t('修改示例代码', 'Edit the example')}
            spellCheck={false}
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              setResult(undefined)
            }}
          />
          {lesson.input !== undefined && (
            <label>
              {t('输入', 'Input')}
              <input
                value={input}
                onChange={(e) => {
                  setInput(e.target.value)
                  setResult(undefined)
                }}
              />
            </label>
          )}
          <div className="actions">
            <button className="primary" onClick={execute}>
              <Play />
              {busy ? t('停止', 'Stop') : t('运行示例', 'Run example')}
            </button>
            <button
              disabled={busy}
              onClick={() => {
                setCode(program(lesson))
                setInput(lesson.input ?? '')
                setResult(undefined)
              }}
            >
              {t('还原示例', 'Reset example')}
            </button>
          </div>
          <div role="status">
            {busy
              ? t('正在准备并运行程序…', 'Preparing and running…')
              : result && (
                  <pre>
                    {result.status === 'OK'
                      ? result.stdout || t('运行成功，无输出', 'Finished without output')
                      : [
                          result.message,
                          result.compileDiagnostics,
                          result.stderr,
                          result.detail !== result.message && result.detail,
                        ]
                          .filter(Boolean)
                          .join('\n')}
                  </pre>
                )}
          </div>
          <h3>{t('试着改一改', 'Try a change')}</h3>
          <p>{lesson.learn}</p>
          {c.number === 5 && code === program(lesson) && (
            <section className="trace">
              <h3>{t('跟踪递归调用', 'Trace the recursive calls')}</h3>
              <p>total(3) → total(2) → total(1) → total(0)</p>
              <p>
                {t(
                  '逐层返回\u30000 → 1 + 0 → 2 + 1 → 3 + 3 = 6',
                  'Return values\u30000 → 1 + 0 → 2 + 1 → 3 + 3 = 6',
                )}
              </p>
            </section>
          )}
          {c.number === 6 && (
            <section className="trace">
              <h3>{t('试试二进制位', 'Experiment with bits')}</h3>
              {en ? (
                <>
                  <p>
                    The low three bits of 5u are 101. For 3u they are 011. Bitwise AND keeps only shared ones,
                    so 5u &amp; 3u gives 1u. OR gives 7u and XOR keeps the differing bits to give 6u. Logical
                    AND only checks whether both inputs are nonzero.
                  </p>
                  <p>
                    Try printf("%u", 5u &gt;&gt; 1) inside main. Shifting an unsigned integer right by one
                    drops its low bit and yields two. Use a nonnegative shift smaller than the width of the
                    promoted left operand.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    5u 的低三位是 101，3u 是 011。按位与只在两边同为 1 时得到 1，所以 5u &amp; 3u 等于
                    1u。按位或 | 得到 7u，异或 ^ 只保留不同的位，得到 6u。换成逻辑与 &amp;&amp;
                    时只关心两个数是否为真。
                  </p>
                  <p>
                    在 main 中试试 printf("%u", 5u &gt;&gt; 1)。无符号数右移一位，最低位被移走，得到
                    2。移动位数必须非负且小于提升后左操作数的位宽。
                  </p>
                </>
              )}
            </section>
          )}
          {[4, 7, 10].includes(c.number) && code === program(lesson) && <Trace n={c.number} />}
          <div className="actions lesson-end">
            <a className="primary" href={practiceLink(q.id)}>
              {t('练习', 'Practice')} · {q.title}
              <ArrowRight />
            </a>
            <a href={bankFor(q)}>
              {t('本章 ', 'Chapter exercises · ')}
              {countText(group.length)}
            </a>
          </div>
        </article>
      </div>
    </div>
  )
}
