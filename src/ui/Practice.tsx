import { useEffect, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Play,
  Square,
  Star,
  Bookmark,
  Copy,
  BookOpen,
  Lightbulb,
  Check,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react'
import { practiceLink } from '../data'
import { inPlan } from '../data/plans'
import {
  algorithmAnswer,
  solutionLanguages,
  bankFor,
  series,
  nextItem,
  byKey,
  trackById,
  courseLink,
  choices,
  nameOf,
  type Item,
} from '../data/library'
import { provider } from '../lib/runtime/remote'
import { t, difficulty } from '../i18n'
import { useLearning } from '../lib/learning'
import { done, toggle, recordLearningEvent, stateLabel } from '../lib/storage'
import type { PracticeQuestion as Question } from '../types'
import Editor from './Editor'
import { usePractice, type Attempt, type Mode } from './usePractice'
import './practice.css'

const labels = {
  OK: t('运行成功', 'Finished'),
  COMPILATION_ERROR: t('编译错误', 'Compilation error'),
  RUNTIME_ERROR: t('运行错误', 'Runtime error'),
  TIME_LIMIT_EXCEEDED: t('运行超时', 'Time limit exceeded'),
  OUTPUT_LIMIT_EXCEEDED: t('输出超限', 'Output limit exceeded'),
  CANCELLED: t('已停止', 'Stopped'),
  UNAVAILABLE: t('工具链不可用', 'Runner unavailable'),
}
const tabs = [t('题目', 'Problem'), t('代码', 'Code'), t('结果', 'Results')]
function CopyButton({ value, name }: { value: string; name: string }) {
  const [msg, setMsg] = useState('')
  return (
    <button
      className="plain"
      aria-label={name}
      title={name}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setMsg(t('已复制', 'Copied'))
        } catch {
          setMsg(t('请手动复制', 'Copy the text manually'))
        }
        setTimeout(() => setMsg(''), 1800)
      }}
    >
      {msg || <Copy />}
    </button>
  )
}
function Solution({ q, item }: { q: Question; item: Item }) {
  const initial = q.solutionLanguage ?? item.language
  const [language, select] = useState(initial)
  const [source, show] = useState(q.referenceSolution)
  const [error, fail] = useState(false)
  useEffect(() => {
    if (language === initial) {
      show(q.referenceSolution)
      return
    }
    let active = true
    algorithmAnswer(item.key, language).then(
      (code) => {
        if (active) show(code)
      },
      () => {
        if (active) fail(true)
      },
    )
    return () => {
      active = false
    }
  }, [initial, item.key, language, q.referenceSolution])
  return (
    <>
      <div className="heading solution-heading">
        <h3>{t('参考解法', 'Reference solution')}</h3>
        {item.track === 'dsa' && (
          <select
            aria-label={t('参考解法语言', 'Reference language')}
            value={language}
            onChange={(e) => {
              fail(false)
              show('')
              select(e.target.value)
            }}
          >
            {solutionLanguages.map((id) => (
              <option value={id} key={id}>
                {nameOf(id)}
              </option>
            ))}
          </select>
        )}
        {source && <CopyButton name={t('复制参考代码', 'Copy solution')} value={source} />}
      </div>
      {item.language !== language && (
        <small>
          {t(
            '当前展示 ' + nameOf(language) + ' 解法，编辑器仍使用 ' + nameOf(item.language) + '。',
            'Viewing ' + nameOf(language) + '. Your editor stays in ' + nameOf(item.language) + '.',
          )}
        </small>
      )}
      {source ? (
        <pre className="reference-code">{source}</pre>
      ) : (
        <p role="status">
          {error
            ? t('未能加载解法，请重新选择语言。', 'Could not load the solution. Select the language again.')
            : t('正在加载解法…', 'Loading solution…')}
        </p>
      )}
    </>
  )
}
function RecursionTrace() {
  const [n, setN] = useState(3)
  const [step, setStep] = useState(0)
  const returning = step >= n
  const value = Math.abs(n - step)
  let answer = 1
  for (let i = 2; i <= value; i++) answer *= i
  return (
    <details className="trace">
      <summary>{t('推演一次递归调用', 'Trace a recursive call')}</summary>
      <label>
        {t('起始参数 n\u3000', 'Starting value of n')}
        <select
          value={n}
          onChange={(e) => {
            setN(Number(e.target.value))
            setStep(0)
          }}
        >
          {[1, 2, 3, 4, 5].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </label>
      <p>
        {t(
          '先向下调用，再带着结果逐层返回。每层都有自己的参数。',
          'Follow the calls down, then watch the return values travel back up. Each call has its own parameter.',
        )}
      </p>
      <pre>
        {Array.from({ length: n - value + 1 }, (_, i) => '  '.repeat(i) + 'factorial(' + (n - i) + ')').join(
          '\n',
        )}
      </pre>
      <p aria-live="polite">
        {!returning
          ? t('下一步调用 factorial(', 'Next call: factorial(') + (value - 1) + ')'
          : value === 0
            ? t('到达终止条件，返回 1', 'Base case reached. Return 1.')
            : value + ' × ' + answer / value + ' = ' + answer + t('，返回 ', ', return ') + answer}
      </p>
      <div className="actions">
        <button disabled={!step} onClick={() => setStep(step - 1)}>
          {t('上一步', 'Back')}
        </button>
        <button onClick={() => setStep((step + 1) % (n * 2 + 1))}>
          {step === n * 2 ? t('从头看', 'Restart') : t('下一步', 'Step')}
        </button>
      </div>
    </details>
  )
}
function Problem({ q, fill }: { q: Question; fill: (input: string) => void }) {
  const { progress: p, update } = useLearning()
  const [n, setN] = useState(0)
  const item = byKey.get(q.id)!
  const [solution, setSolution] = useState(false)
  const remote = provider(byKey.get(q.id)!.language)
  const original = q.sourceKind === 'original'
  return (
    <article className="problem panel">
      <div className="heading">
        <span className="muted">
          {original
            ? 'CodeTrail · ' + nameOf(item.track) + t(' 原创', ' · Original')
            : t('来源档案', 'Archive')}
        </span>
        {original && (
          <a href={courseLink(item.unit)}>
            <BookOpen />
            {t('本章讲解', 'Lesson')}
          </a>
        )}
      </div>
      <h1>{q.title}</h1>
      <div className="meta">
        <span className={'level l' + q.difficulty}>{difficulty(q.difficulty)}</span>
        {q.topics.join(' · ')}
      </div>
      {original ? (
        <>
          <p className="statement">{q.statement}</p>
          {item.kind === 'repair' && (
            <p className="repair-note">
              {t(
                '修复代码 · 先用第一个样例复现错误，找出原因，再改动程序并提交。',
                'Debugging · Run the first example to reproduce the bug. Identify the cause, fix the code and submit again.',
              )}
            </p>
          )}
          {item.track !== 'c' && (
            <p className="engine-note">
              {item.track === 'sql'
                ? t(
                    '输入框提供建表和插入数据的 SQL。只需在编辑器中写查询。',
                    'The input sets up your tables. Write only the query in the editor.',
                  )
                : item.kind === 'project'
                  ? t(
                      '补全模板中处理一行文本的逻辑。保留输入循环，每组数据输出一行。',
                      'Fill in the text-processing logic in the starter. Keep the input loop and print one result per line.',
                    )
                  : item.kind === 'repair'
                    ? t(
                        '保留模板的输入循环，每组数据输出一行。',
                        'Keep the input loop and print one result per line.',
                      )
                    : item.language === 'cobol'
                      ? t(
                          '保留输入循环，在 solve 段处理 a(1) 到 a(n)，把答案存入 ans。',
                          'Keep the input loop. In the solve paragraph, process a(1) through a(n) and store the result in ans.',
                        )
                      : item.language === 'c'
                        ? t(
                            '在 solve 中处理数组 a 的 n 个整数。每次运行读入一组数据。',
                            'Process the n integers in array a inside solve. Each run reads one case.',
                          )
                        : t(
                            '每行是一组独立输入。保留模板的读写部分，补全函数，每组输出一行。',
                            'Keep the input loop and complete the function. Print one answer for each line of input.',
                          )}
              {remote
                ? ' ' +
                  t(
                    '运行前将请求同意把代码和输入发往 ',
                    'Runs require permission to send your code and input to ',
                  ) +
                  remote +
                  '.'
                : null}
              {item.language === 'typescript'
                ? ' ' + t('运行时移除类型标注，不执行类型检查。', 'Types are stripped without type checking.')
                : null}
            </p>
          )}
          <h3>{t('输入', 'Input')}</h3>
          <p>{q.inputFormat}</p>
          <h3>{t('输出', 'Output')}</h3>
          <p>{q.outputFormat}</p>
          <h3>{t('约束', 'Constraints')}</h3>
          <p>{q.constraints}</p>
          {q.examples.map((ex, i) => (
            <section className="example" key={i}>
              <div className="heading">
                <h3>
                  {t('样例', 'Example')} {i + 1}
                </h3>
                {ex.input !== '' && (
                  <button className="plain" onClick={() => fill(ex.input)}>
                    {t('填入输入', 'Use input')}
                    <ArrowRight />
                  </button>
                )}
              </div>
              <div className="sample">
                <div>
                  <span>
                    {t('输入', 'Input')}
                    {ex.input !== '' && (
                      <CopyButton name={t('复制样例输入', 'Copy example input')} value={ex.input} />
                    )}
                  </span>
                  <pre>{ex.input || t('无输入', 'No input')}</pre>
                </div>
                <div>
                  <span>
                    {t('输出', 'Output')}
                    <CopyButton name={t('复制样例输出', 'Copy example output')} value={ex.output} />
                  </span>
                  <pre>{ex.output || t('无输出', 'No output')}</pre>
                </div>
              </div>
            </section>
          ))}
          {q.id === 'orig-recursive-factorial' && <RecursionTrace />}
          <div className="hints">
            {q.hints.slice(0, n).map((hint, i) => (
              <p key={i}>
                <b>
                  {t('提示', 'Hint')} {i + 1}　
                </b>
                {hint}
              </p>
            ))}
            <div className="actions">
              <button onClick={() => setN(n === q.hints.length ? 0 : n + 1)}>
                <Lightbulb />
                {!n
                  ? t('查看提示', 'Show hint')
                  : n === q.hints.length
                    ? t('收起提示', 'Hide hints')
                    : t('下一条提示', 'Next hint')}{' '}
                {n}/{q.hints.length}
              </button>
              <button onClick={() => setSolution(!solution)} aria-expanded={solution}>
                {solution ? t('收起参考解法', 'Hide solution') : t('查看参考解法', 'Show solution')}
              </button>
            </div>
            {solution && (
              <section>
                <h3>{t('解题思路', 'Approach')}</h3>
                <p>{q.explanation}</p>
                {q.walkthrough && (
                  <div className="worked">
                    <h3>{t('推演样例 1', 'Example 1, step by step')}</h3>
                    <code>
                      {q.examples[0].input.trim()} → {q.examples[0].output.trim()}
                    </code>
                    <ol>
                      {q.walkthrough.map((step, i) => (
                        <li key={i}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
                <Solution q={q} item={item} />
              </section>
            )}
          </div>
        </>
      ) : (
        <>
          <p>{q.source}</p>
          <p>
            {t(
              '此条仅有来源元数据，题面、样例和测试未经核验。可以自由编写和运行程序。',
              'Only source information is available for this entry. Try your own program here without graded tests.',
            )}
          </p>
          {q.provenance && <pre>{q.provenance.path + '\nSHA-256 ' + q.provenance.sha256}</pre>}
        </>
      )}
      <div className="heading">
        <small>
          {p.attempts[q.id] ?? 0} {t('次运行', 'runs')} · {stateLabel(p.states[q.id])}
        </small>
        {!done(p, q.id) && (
          <button
            className="plain"
            onClick={() => update((old) => recordLearningEvent(old, q.id, 'self-completed'))}
          >
            {t('标记自行完成', 'Mark as complete')}
          </button>
        )}
      </div>
    </article>
  )
}
function Output({
  attempt: a,
  jump,
  next,
  stale,
  remote,
}: {
  attempt: Attempt
  jump: (n: number) => void
  next?: Item
  remote: boolean
  stale: boolean
}) {
  const { batch, result: r, cases } = a
  const ok = r.status === 'OK'
  const first = batch?.results.findIndex((v) => !v.passed)
  return (
    <div className="console-output">
      <div className="heading">
        <b
          className={'result-status ' + (ok && (!batch || batch.passed) ? 'passed' : 'failed')}
          data-status={r.status}
        >
          {ok && batch
            ? batch.passed
              ? a.mode === 'samples'
                ? t('样例通过', 'Examples passed')
                : remote
                  ? t('在线测试通过', 'Online tests passed')
                  : t('本地测试通过', 'Local tests passed')
              : t('答案不匹配', 'Wrong answer')
            : labels[r.status]}
        </b>
        {batch ? (
          <span>
            {t('测试结果', 'Tests')} {batch.results.filter((v) => v.passed).length}/{cases.length}
          </span>
        ) : (
          <small>{Math.round(r.durationMs)} ms</small>
        )}
      </div>
      {stale && (
        <small>
          {t(
            '内容已修改，以下为上一次运行结果。',
            'You edited the code or input. These results are from the last run.',
          )}
        </small>
      )}
      {!batch && ok && <pre>{r.stdout || t('（无输出）', '(no output)')}</pre>}
      {(!ok || r.compileDiagnostics) && (
        <>
          <p>
            {r.message}{' '}
            {r.line && (
              <button className="plain" onClick={() => jump(r.line!)}>
                {t('定位第 ' + r.line + ' 行', 'Go to line ' + r.line)}
              </button>
            )}
          </p>
          {r.detail && r.detail !== r.message && <pre>{r.detail}</pre>}
          {r.compileDiagnostics && <pre>{r.compileDiagnostics}</pre>}
          {!batch && r.stdout && <pre>{r.stdout}</pre>}
        </>
      )}
      {r.stderr && r.stderr !== r.compileDiagnostics && <pre>{r.stderr}</pre>}
      {batch?.passed && a.mode === 'local' && !stale && (
        <div className="success">
          <CheckCircle2 />
          {t('已记录通过', 'Progress saved')}
          {next ? (
            <a href={practiceLink(next.id)}>
              {t('下一题', 'Next')} · {next.title}
              <ArrowRight />
            </a>
          ) : (
            <a href="#/review">{t('去复习', 'Review')}</a>
          )}
        </div>
      )}
      {batch?.results.map((v, i) => (
        <details key={v.id} open={first === i}>
          <summary>
            {t('第 ' + (i + 1) + ' 组', 'Case ' + (i + 1))}　
            {v.passed
              ? t('通过', 'Passed')
              : v.status === 'OK'
                ? t('答案不匹配', 'Wrong answer')
                : labels[r.status]}
          </summary>
          {v.status === 'OK' && v.diff && <p className="failed">{v.diff}</p>}
          <div className="diff">
            {[
              [t('输入', 'Input'), cases[i].input],
              [t('期望', 'Expected'), v.expected],
              [t('实际', 'Actual'), v.actual],
            ].map(([label, data]) => (
              <div key={label}>
                {label}
                <pre>{data || t('（空）', '(empty)')}</pre>
              </div>
            ))}
          </div>
        </details>
      ))}
    </div>
  )
}

export default function Workspace({ q, item }: { q: Question; item: Item }) {
  const { progress: p, update } = useLearning()
  const [tab, setTab] = useState(0)
  const [go, jump] = useState<{ line: number }>()
  const [width, setWidth] = useState(39)
  const state = usePractice(q, item.language)
  const remote = provider(byKey.get(q.id)!.language)
  const original = q.sourceKind === 'original'
  const starred = p.favorites.includes(q.id),
    review = p.review.includes(q.id)
  const plan = inPlan(p, item)
  const formal = plan?.rows ?? series(item.track)
  const order = formal.findIndex((v) => v.key === item.key)
  const next = plan ? plan.next : original ? nextItem(p, item) : undefined
  function run(mode: Mode) {
    setTab(2)
    void state.run(mode)
  }
  return (
    <div className={'workspace tab-' + tab} style={{ '--left': width + '%' } as CSSProperties}>
      <div className="crumbs">
        <a href={plan?.url ?? bankFor(item)}>
          <ArrowLeft />
          {plan
            ? t('计划 · 第 ' + (plan.index + 1) + ' 天', 'Plan · Day ' + (plan.index + 1))
            : original
              ? q.chapter
              : t('返回档案', 'Back to archive')}
        </a>
        {original && (
          <small>
            <ChevronRight />
            {order + 1} / {formal.length}
          </small>
        )}
        <div className="actions">
          <button
            className="plain"
            aria-pressed={starred}
            onClick={() => update((old) => ({ ...old, favorites: toggle(old.favorites, q.id) }))}
          >
            <Star fill={starred ? 'currentColor' : 'none'} />
            {starred ? t('取消收藏', 'Unsave') : t('收藏', 'Save')}
          </button>
          <button
            className="plain"
            aria-pressed={review}
            onClick={() => update((old) => ({ ...old, review: toggle(old.review, q.id) }))}
          >
            <Bookmark fill={review ? 'currentColor' : 'none'} />
            {review ? t('移出复习', 'Remove from review') : t('标记复习', 'Mark for review')}
          </button>
          {original && next && (
            <a className="next" href={practiceLink(next.id)}>
              {t('下一题', 'Next')}
              <ChevronRight />
            </a>
          )}
        </div>
      </div>
      <div className="mobile-tabs">
        {tabs.map((name, i) => (
          <button key={name} aria-pressed={tab === i} onClick={() => setTab(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="panes">
        <Problem
          q={q}
          fill={(value) => {
            state.changeInput(value)
            setTab(1)
          }}
        />
        <div
          className="divider"
          role="separator"
          aria-label={t('调整题面宽度', 'Resize problem pane')}
          aria-orientation="vertical"
          tabIndex={0}
          aria-valuemin={28}
          aria-valuemax={57}
          aria-valuenow={width}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight'].includes(e.key))
              setWidth(Math.min(57, Math.max(28, width + (e.key === 'ArrowRight' ? 2 : -2))))
          }}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              const box = e.currentTarget.parentElement!.getBoundingClientRect()
              setWidth(Math.round(Math.max(28, Math.min(57, (100 * (e.clientX - box.left)) / box.width))))
            }
          }}
        />
        <section className="work panel">
          <Editor
            language={item.language}
            variants={choices(item)}
            download={
              original
                ? async (source) => {
                    const { downloadPractice } = await import('../lib/practicePack')
                    downloadPractice(q, item.language, trackById.get(item.language)!.ext, source, state.input)
                  }
                : undefined
            }
            initial={state.initial}
            starter={q.starterCode}
            onChange={state.edit}
            save={state.save}
            run={() => run('run')}
            go={go}
          />
          <div className="runbar">
            {state.phase ? (
              <button className="stop" onClick={state.cancel}>
                <Square />
                {t('停止', 'Stop')}
              </button>
            ) : (
              <button className="primary" onClick={() => run('run')}>
                <Play fill="currentColor" />
                {t('运行', 'Run')}
              </button>
            )}
            {original && (
              <>
                <button disabled={!!state.phase} onClick={() => run('samples')}>
                  {t('运行样例', 'Run examples')}
                </button>
                <button disabled={!!state.phase} onClick={() => run('local')}>
                  <Check />
                  {remote ? t('提交在线测试', 'Submit online') : t('提交本地测试', 'Submit tests')}
                </button>
              </>
            )}
          </div>
          <div className="console">
            <label className="input-label">
              {t('自定义输入', 'Custom input')}
              <textarea
                aria-label={t('自定义输入', 'Custom input')}
                rows={3}
                value={state.input}
                placeholder={t('在这里输入程序要读取的数据', 'Enter the data your program should read')}
                onChange={(e) => state.changeInput(e.target.value)}
              />
            </label>
            <div className="out" key={state.phase ? 'running' : 'ready'} aria-live="polite">
              {state.phase ? (
                <div role="status">{state.phase}</div>
              ) : state.attempt ? (
                <Output
                  remote={!!remote}
                  attempt={state.attempt}
                  stale={state.stale}
                  next={next}
                  jump={(line) => {
                    setTab(1)
                    jump({ line })
                  }}
                />
              ) : (
                <>
                  <strong>{t('运行结果', 'Output')}</strong>
                  <p>{t('运行程序后在这里查看输出。', 'Run your program to see the output here.')}</p>
                  {original && (
                    <small>
                      {t(
                        '本题配置 ' + q.testCases.length + (remote ? ' 组在线测试' : ' 组本地测试'),
                        q.testCases.length + (remote ? ' online tests' : ' local tests'),
                      )}
                    </small>
                  )}
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
