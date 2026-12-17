import { useLayoutEffect, useRef, useState } from 'react'
import { EditorState } from '@codemirror/state'
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
} from '@codemirror/view'
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
  undo,
  redo,
  indentMore,
} from '@codemirror/commands'
import {
  bracketMatching,
  syntaxHighlighting,
  HighlightStyle,
  indentUnit,
  indentOnInput,
} from '@codemirror/language'
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete'
import { cpp } from '@codemirror/lang-cpp'
import { tags } from '@lezer/highlight'
import { Undo2, Redo2, RotateCcw, Copy, FileCode2 } from 'lucide-react'

const colors = HighlightStyle.define([
  { tag: [tags.keyword, tags.typeName, tags.modifier], color: 'var(--keyword)' },
  { tag: [tags.string, tags.character, tags.escape], color: 'var(--string)' },
  { tag: [tags.meta, tags.number, tags.bool, tags.processingInstruction], color: 'var(--number)' },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.definition(tags.variableName))],
    color: 'var(--fn)',
  },
  { tag: tags.comment, color: 'var(--muted)', fontStyle: 'italic' },
])
const extensions = [
  lineNumbers(),
  highlightActiveLineGutter(),
  highlightActiveLine(),
  history(),
  drawSelection(),
  bracketMatching(),
  closeBrackets(),
  indentOnInput(),
  EditorState.tabSize.of(4),
  indentUnit.of('    '),
  cpp(),
  syntaxHighlighting(colors),
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({
    'aria-label': 'C 代码编辑器',
    autocorrect: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
  }),
  EditorView.theme({
    '&': { height: '100%', background: 'var(--surface)', color: 'var(--ink)', fontSize: '0.93rem' },
    '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.72', overflow: 'auto' },
    '.cm-content': { padding: '14px 0', caretColor: 'var(--ink)' },
    '.cm-gutters': { background: 'transparent', borderRight: 'none', color: 'var(--muted)', minWidth: '3em' },
    '.cm-lineNumbers .cm-gutterElement': { padding: '0 13px' },
    '.cm-activeLine,.cm-activeLineGutter': { backgroundColor: 'var(--tint)' },
    '.cm-cursor': { borderLeftColor: 'var(--ink)' },
    '&.cm-focused .cm-selectionBackground,.cm-selectionBackground': { backgroundColor: 'var(--selection)' },
    '&.cm-focused': { outline: 'none' },
  }),
]
type Props = {
  initial: string
  starter: string
  onChange: (code: string) => void
  run: () => void
  go?: { line: number }
  save: string
}
export default function Editor({ initial, starter, onChange, run, go, save }: Props) {
  const node = useRef<HTMLDivElement>(null)
  const editor = useRef<EditorView | null>(null)
  const first = useRef(initial)
  const callbacks = useRef({ onChange, run })
  const [pos, setPos] = useState('行 1，列 1')
  const [copied, setCopied] = useState('')
  useLayoutEffect(() => {
    callbacks.current = { onChange, run }
  })
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: node.current!,
      doc: first.current,
      extensions: [
        ...extensions,
        keymap.of([
          ...['Ctrl-Enter', 'Meta-Enter'].map((key) => ({
            key,
            run: () => {
              callbacks.current.run()
              return true
            },
          })),
          ...closeBracketsKeymap,
          indentWithTab,
          ...defaultKeymap,
          ...historyKeymap,
        ]),
        EditorView.updateListener.of((e) => {
          if (e.docChanged) callbacks.current.onChange(e.state.doc.toString())
          if (e.selectionSet || e.docChanged) {
            const head = e.state.selection.main.head,
              line = e.state.doc.lineAt(head)
            setPos('行 ' + line.number + '，列 ' + (head - line.from + 1))
          }
        }),
      ],
    })
    editor.current = view
    return () => {
      view.destroy()
      editor.current = null
    }
  }, [])
  useLayoutEffect(() => {
    const view = editor.current
    if (go && view) {
      const line = view.state.doc.line(Math.max(1, Math.min(view.state.doc.lines, go.line)))
      view.dispatch({ selection: { anchor: line.from, head: line.to }, scrollIntoView: true })
      view.focus()
    }
  }, [go])
  function act(fn: (view: EditorView) => unknown) {
    const v = editor.current
    if (v) {
      fn(v)
      v.focus()
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(editor.current!.state.doc.toString())
      setCopied('已复制')
    } catch {
      setCopied('请手动选择复制')
    }
    setTimeout(() => setCopied(''), 2200)
  }
  return (
    <div className="editor">
      <div className="toolbar">
        <strong>
          <FileCode2 />
          main.c
        </strong>
        <small aria-live="polite">{copied || save}</small>
        <button title="撤销" aria-label="撤销" onClick={() => act(undo)}>
          <Undo2 />
        </button>
        <button title="重做" aria-label="重做" onClick={() => act(redo)}>
          <Redo2 />
        </button>
        <button title="复制代码" aria-label="复制代码" onClick={copy}>
          <Copy />
        </button>
        <button
          title="恢复初始代码"
          aria-label="恢复初始代码"
          onClick={() => {
            if (confirm('恢复本题初始代码？可用撤销找回。'))
              act((v) => v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: starter } }))
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <div className="symbols">
        <button onClick={() => act(indentMore)}>缩进</button>
        {['{', '}', '(', ')', '[', ']', ';', '"', '#', '&', '%', '=', '*', '\\'].map((s) => (
          <button
            key={s}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => act((v) => v.dispatch(v.state.replaceSelection(s)))}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="editor-node" ref={node} />
      <div className="statusline">
        <span>{pos}</span>
        <span>Ctrl / ⌘ + Enter 运行</span>
      </div>
    </div>
  )
}
