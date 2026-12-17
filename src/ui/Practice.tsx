import { useState, type CSSProperties } from 'react'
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
import { formal, byId, practiceLink, lessonLink, bankLink, type Entry } from '../data'
import { useLearning } from '../lib/learning'
import { done, toggle, recordLearningEvent, stateLabel } from '../lib/storage'
import type { Question } from '../types'
import Editor from './Editor'
import { usePractice, type Attempt, type Mode } from './usePractice'
import './practice.css'

const labels = {
  OK: '运行成功',
  COMPILATION_ERROR: '编译错误',
  RUNTIME_ERROR: '运行错误',
  TIME_LIMIT_EXCEEDED: '运行超时',
  OUTPUT_LIMIT_EXCEEDED: '输出超限',
  CANCELLED: '已停止',
  UNAVAILABLE: '工具链不可用',
}
const tabs = ['题目', '代码', '结果']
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
          setMsg('已复制')
        } catch {
          setMsg('请手动复制')
        }
        setTimeout(() => setMsg(''), 1800)
      }}
    >
      {msg || <Copy />}
    </button>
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
      <summary>推演一次递归调用</summary>
      <label>
        起始参数 n　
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
      <p>先向下调用，再带着结果逐层返回。每层都有自己的参数。</p>
      <pre>
        {Array.from({ length: n - value + 1 }, (_, i) => '  '.repeat(i) + 'factorial(' + (n - i) + ')').join(
          '\n',
        )}
      </pre>
      <p aria-live="polite">
        {!returning
          ? '下一步调用 factorial(' + (value - 1) + ')'
          : value === 0
            ? '到达终止条件，返回 1'
            : value + ' × ' + answer / value + ' = ' + answer + '，返回 ' + answer}
      </p>
      <div className="actions">
        <button disabled={!step} onClick={() => setStep(step - 1)}>
          上一步
        </button>
        <button onClick={() => setStep((step + 1) % (n * 2 + 1))}>
          {step === n * 2 ? '从头看' : '下一步'}
        </button>
      </div>
    </details>
  )
}
function Problem({ q, fill }: { q: Question; fill: (input: string) => void }) {
  const { progress: p, update } = useLearning()
  const [n, setN] = useState(0)
  const [solution, setSolution] = useState(false)
  const original = q.sourceKind === 'original'
  return (
    <article className="problem panel">
      <div className="heading">
        <span className="muted">{original ? 'C·Path 原创' : '来源档案'}</span>
        {original && (
          <a href={lessonLink(q)}>
            <BookOpen />
            本章讲解
          </a>
        )}
      </div>
      <h1>{q.title}</h1>
      <div className="meta">
        <span className={'level l' + q.difficulty}>{q.difficulty}</span>
        {q.topics.join(' · ')}
      </div>
      {original ? (
        <>
          <p className="statement">{q.statement}</p>
          <h3>输入</h3>
          <p>{q.inputFormat}</p>
          <h3>输出</h3>
          <p>{q.outputFormat}</p>
          <h3>约束</h3>
          <p>{q.constraints}</p>
          {q.examples.map((ex, i) => (
            <section className="example" key={i}>
              <div className="heading">
                <h3>样例 {i + 1}</h3>
                {ex.input !== '' && (
                  <button className="plain" onClick={() => fill(ex.input)}>
                    填入输入
                    <ArrowRight />
                  </button>
                )}
              </div>
              <div className="sample">
                <div>
                  <span>输入{ex.input !== '' && <CopyButton name="复制样例输入" value={ex.input} />}</span>
                  <pre>{ex.input || '无输入'}</pre>
                </div>
                <div>
                  <span>
                    输出
                    <CopyButton name="复制样例输出" value={ex.output} />
                  </span>
                  <pre>{ex.output || '无输出'}</pre>
                </div>
              </div>
            </section>
          ))}
          {q.id === 'orig-recursive-factorial' && <RecursionTrace />}
          <div className="hints">
            {q.hints.slice(0, n).map((hint, i) => (
              <p key={i}>
                <b>提示 {i + 1}　</b>
                {hint}
              </p>
            ))}
            <div className="actions">
              <button onClick={() => setN(n === q.hints.length ? 0 : n + 1)}>
                <Lightbulb />
                {!n ? '查看提示' : n === q.hints.length ? '收起提示' : '下一条提示'} {n}/{q.hints.length}
              </button>
              <button onClick={() => setSolution(!solution)} aria-expanded={solution}>
                {solution ? '收起参考解法' : '查看参考解法'}
              </button>
            </div>
            {solution && (
              <section>
                <h3>解题思路</h3>
                <p>{q.explanation}</p>
                <div className="heading">
                  <h3>参考解法</h3>
                  <CopyButton name="复制参考代码" value={q.referenceSolution} />
                </div>
                <pre className="reference-code">{q.referenceSolution}</pre>
              </section>
            )}
          </div>
        </>
      ) : (
        <>
          <p>{q.source}</p>
          <p>此条仅有来源元数据，题面、样例和测试未经核验。可以自由编写和运行程序。</p>
          <pre>{q.provenance.path + '\nSHA-256 ' + q.provenance.sha256}</pre>
        </>
      )}
      <div className="heading">
        <small>
          {p.attempts[q.id] ?? 0} 次运行 · {stateLabel(p.states[q.id])}
        </small>
        {!done(p, q.id) && (
          <button
            className="plain"
            onClick={() => update((old) => recordLearningEvent(old, q.id, 'self-completed'))}
          >
            标记自行完成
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
}: {
  attempt: Attempt
  jump: (n: number) => void
  next?: Entry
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
                ? '样例通过'
                : '本地测试通过'
              : '答案不匹配'
            : labels[r.status]}
        </b>
        {batch ? (
          <span>
            测试结果 {batch.results.filter((v) => v.passed).length}/{cases.length}
          </span>
        ) : (
          <small>{Math.round(r.durationMs)} ms</small>
        )}
      </div>
      {stale && <small>内容已修改，以下为上一次运行结果。</small>}
      {!batch && ok && <pre>{r.stdout || '（无输出）'}</pre>}
      {(!ok || r.compileDiagnostics) && (
        <>
          <p>
            {r.message}{' '}
            {r.line && (
              <button className="plain" onClick={() => jump(r.line!)}>
                定位第 {r.line} 行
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
          已记录通过
          {next ? (
            <a href={practiceLink(next.id)}>
              下一题 · {next.title}
              <ArrowRight />
            </a>
          ) : (
            <a href="#/review">去复习</a>
          )}
        </div>
      )}
      {batch?.results.map((v, i) => (
        <details key={v.id} open={first === i}>
          <summary>
            第 {i + 1} 组　{v.passed ? '通过' : v.status === 'OK' ? '答案不匹配' : labels[r.status]}
          </summary>
          {v.status === 'OK' && v.diff && <p className="failed">{v.diff}</p>}
          <div className="diff">
            {[
              ['输入', cases[i].input],
              ['期望', v.expected],
              ['实际', v.actual],
            ].map(([label, data]) => (
              <div key={label}>
                {label}
                <pre>{data || '（空）'}</pre>
              </div>
            ))}
          </div>
        </details>
      ))}
    </div>
  )
}

export default function Workspace({ q }: { q: Question }) {
  const { progress: p, update } = useLearning()
  const [tab, setTab] = useState(0)
  const [go, jump] = useState<{ line: number }>()
  const [width, setWidth] = useState(39)
  const state = usePractice(q)
  const original = q.sourceKind === 'original'
  const starred = p.favorites.includes(q.id),
    review = p.review.includes(q.id)
  const order = formal.indexOf(byId.get(q.id)!)
  const rest = original ? [...formal.slice(order + 1), ...formal.slice(0, order)] : []
  const next = original ? (rest.find((v) => !done(p, v.id)) ?? formal[order + 1]) : undefined
  function run(mode: Mode) {
    setTab(2)
    void state.run(mode)
  }
  return (
    <div className={'workspace tab-' + tab} style={{ '--left': width + '%' } as CSSProperties}>
      <div className="crumbs">
        <a href={original ? bankLink(q.chapter) : '#/bank?archive=1'}>
          <ArrowLeft />
          {original ? q.chapter : '返回档案'}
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
            {starred ? '取消收藏' : '收藏'}
          </button>
          <button
            className="plain"
            aria-pressed={review}
            onClick={() => update((old) => ({ ...old, review: toggle(old.review, q.id) }))}
          >
            <Bookmark fill={review ? 'currentColor' : 'none'} />
            {review ? '移出复习' : '标记复习'}
          </button>
          {original && next && (
            <a className="next" href={practiceLink(next.id)}>
              下一题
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
          aria-label="调整题面宽度"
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
                停止
              </button>
            ) : (
              <button className="primary" onClick={() => run('run')}>
                <Play fill="currentColor" />
                运行
              </button>
            )}
            {original && (
              <>
                <button disabled={!!state.phase} onClick={() => run('samples')}>
                  运行样例
                </button>
                <button disabled={!!state.phase} onClick={() => run('local')}>
                  <Check />
                  提交本地测试
                </button>
              </>
            )}
          </div>
          <div className="console">
            <label className="input-label">
              自定义输入
              <textarea
                aria-label="自定义输入"
                rows={3}
                value={state.input}
                placeholder="在这里输入程序要读取的数据"
                onChange={(e) => state.changeInput(e.target.value)}
              />
            </label>
            <div className="out" key={state.phase ? 'running' : 'ready'} aria-live="polite">
              {state.phase ? (
                <div role="status">{state.phase}</div>
              ) : state.attempt ? (
                <Output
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
                  <strong>运行结果</strong>
                  <p>运行程序后在这里查看输出。</p>
                  {original && <small>本题配置 {q.testCases.length} 组本地测试</small>}
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
