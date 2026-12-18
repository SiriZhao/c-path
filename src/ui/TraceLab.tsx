import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, FlaskConical, Pause, Play, RotateCcw, Shuffle } from 'lucide-react'
import { t } from '../i18n'
import { local } from '../data/library'
import {
  buildTrace,
  experiments,
  limits,
  ParameterError,
  parseTrace,
  type Diagram,
  type Frame,
} from '../data/experiments'
import { session } from '../lib/runtime/session'
import './trace.css'

export type Trial = { source: string; frames: Frame[]; output: string; values: string[]; graph?: Diagram }

function Topology({ graph, active = [] }: { graph: Diagram; active?: number[] }) {
  const height = Math.max(...graph.nodes.map((n) => n.y)) + 26
  return (
    <svg
      className="trace-network"
      viewBox={'0 0 360 ' + height}
      role="img"
      aria-label={t('节点和连接关系', 'Nodes and edges')}
    >
      {graph.edges.map(([u, v, weight], i) => {
        const start = graph.nodes[u],
          end = graph.nodes[v]
        const dx = end.x - start.x,
          dy = end.y - start.y,
          length = Math.hypot(dx, dy)
        const x = end.x - (17 * dx) / length,
          y = end.y - (17 * dy) / length
        return (
          <g key={i} data-active={active.includes(u) && active.includes(v)}>
            <line x1={start.x} x2={x} y1={start.y} y2={y} />
            {graph.directed && (
              <path
                transform={
                  'translate(' + x + ' ' + y + ') rotate(' + (Math.atan2(dy, dx) * 180) / Math.PI + ')'
                }
                d="M0 0 -8 -4 -8 4 Z"
              />
            )}
            {weight !== undefined && (
              <text x={(start.x + end.x) / 2} y={(start.y + end.y) / 2}>
                {weight}
              </text>
            )}
          </g>
        )
      })}
      {graph.nodes.map(
        ({ x, y, label }, i) =>
          label && (
            <g key={i} data-active={active.includes(i)}>
              <circle cx={x} cy={y} r="16" />
              <text x={x} y={y}>
                {label}
              </text>
            </g>
          ),
      )}
    </svg>
  )
}

export default function TraceLab({
  steps,
  number,
  example,
  trial,
  onTrial,
  busy,
}: {
  steps: Frame[]
  number: number
  example: string
  trial?: Trial
  onTrial: (trial: Trial) => void
  busy: boolean
}) {
  const { fields, state } = experiments[number]
  const [values, setValues] = useState(() => trial?.values ?? fields.map((f) => f.initial))
  const [open, toggle] = useState(false)
  const [index, set] = useState(0)
  const [playing, play] = useState(false)
  const [working, loading] = useState(false)
  const [error, fail] = useState('')
  const job = useRef<AbortController | null>(null)
  const frames = trial?.frames ?? steps
  const last = frames.length - 1
  const frame = frames[index]
  useEffect(
    () => () => {
      job.current?.abort()
      job.current = null
    },
    [],
  )
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (index === last) play(false)
      else set(index + 1)
    }, 1800)
    return () => clearTimeout(timer)
  }, [playing, index, last])
  const move = (i: number) => {
    play(false)
    set(i)
  }
  async function apply() {
    if (working || busy) return
    play(false)
    fail('')
    const abort = new AbortController()
    job.current = abort
    loading(true)
    try {
      const { program, source, graph } = buildTrace(number, example, values)
      const runner = session('python', program, abort.signal, () => {})
      try {
        const result = await runner.execute('')
        if (abort.signal.aborted) return
        if (result.status !== 'OK') {
          fail(result.message)
          return
        }
        const { frames, output } = parseTrace(result.stdout)
        onTrial({ frames, output, source, graph, values })
        set(0)
        toggle(false)
      } finally {
        runner.close()
      }
    } catch (e) {
      if (!abort.signal.aborted)
        fail(
          e instanceof ParameterError
            ? local(e.text)
            : t('这组数据未能生成推演，请重试。', 'Could not trace this input. Please try again.'),
        )
    } finally {
      if (job.current === abort) {
        job.current = null
        loading(false)
      }
    }
  }
  return (
    <section className="walk" aria-label={t('算法推演', 'Algorithm walkthrough')}>
      <div className="heading">
        <b>{trial ? t('我的推演', 'Your trace') : t('逐步推演', 'Step through')}</b>
        <button
          className="plain trace-toggle"
          aria-expanded={open}
          onClick={() => {
            play(false)
            toggle(!open)
          }}
          disabled={working}
        >
          <FlaskConical />
          {open ? t('收起', 'Close') : t('换组数据', 'Change inputs')}
        </button>
      </div>
      {open && (
        <form
          className="trace-config"
          onSubmit={(e) => {
            e.preventDefault()
            void apply()
          }}
        >
          <span>
            {!fields[0].word && t('用空格分隔数字。', 'Separate numbers with spaces. ')}
            {t(
              '浏览器会运行这组数据，并同步更新下方的 Python 示例。',
              'Your browser will run the trace and update the Python example below.',
            )}
          </span>
          {fields.map((f, i) => (
            <label key={i}>
              <strong>{local(f.label)}</strong>
              <input
                aria-label={local(f.label)}
                autoComplete="off"
                spellCheck={false}
                maxLength={100}
                disabled={working}
                value={values[i]}
                onChange={(e) => {
                  fail('')
                  setValues(values.map((v, k) => (i === k ? e.target.value : v)))
                }}
              />
              <small>{local(limits(f))}</small>
            </label>
          ))}
          <div className="actions">
            <button className="primary" disabled={working || busy}>
              {working ? t('正在推演…', 'Running…') : t('生成推演', 'Run trace')}
            </button>
            {working ? (
              <button type="button" onClick={() => job.current?.abort()}>
                {t('停止', 'Stop')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  fail('')
                  const alt = values.some((v, i) => v !== fields[i].other)
                  setValues(fields.map((f) => (alt ? f.other : f.initial)))
                }}
              >
                <Shuffle />
                {t('换个例子', 'Try another')}
              </button>
            )}
          </div>
          {error && (
            <div role="alert" className="failed">
              {error}
            </div>
          )}
        </form>
      )}
      {trial?.graph && <Topology graph={trial.graph} active={frame.active} />}
      <div className="frames">
        {frame.cells.map((value, i) => (
          <div data-active={value.startsWith('*')} key={i}>
            <span>{value.replace(/^\*/, '').replaceAll('_', ' ')}</span>
          </div>
        ))}
      </div>
      <p aria-live="polite">{local(frame.caption)}</p>
      <div className="walk-controls">
        <button
          aria-label={playing ? t('暂停推演', 'Pause trace') : t('自动播放', 'Play trace')}
          disabled={last === 0}
          onClick={() => {
            if (index === last) set(0)
            play(!playing)
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button disabled={!index} aria-label={t('上一步', 'Previous step')} onClick={() => move(index - 1)}>
          <ArrowLeft />
        </button>
        <input
          type="range"
          min="0"
          max={last}
          value={index}
          disabled={last === 0}
          onChange={(e) => move(+e.target.value)}
          aria-label={t('推演步骤', 'Walkthrough step')}
        />
        <small>
          {index + 1} / {frames.length}
        </small>
        <button onClick={() => move((index + 1) % frames.length)}>
          {index === last ? (
            <>
              <RotateCcw />
              {t('从头看', 'Restart')}
            </>
          ) : (
            <>
              {t('下一步', 'Next step')}
              <ArrowRight />
            </>
          )}
        </button>
      </div>
      {trial && (
        <div className="trace-summary">
          <span>
            {t('输入', 'Input')} <code>{trial.values.join(' · ')}</code>
          </span>
          <span>
            {index === last ? t('输出', 'Output') : t('观察变量', 'Watch')}{' '}
            <code>{index === last ? trial.output || t('无输出', 'No output') : state}</code>
          </span>
        </div>
      )}
    </section>
  )
}
