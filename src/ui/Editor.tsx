import { useLayoutEffect, useRef, useState } from 'react'
import { Compartment, EditorState } from '@codemirror/state'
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
import { languageMode } from './languageMode'
import { nameOf, trackById, type Item } from '../data/library'
import { practiceLink } from '../data'
import { t } from '../i18n'
import { tags } from '@lezer/highlight'
import { Undo2, Redo2, RotateCcw, Copy, FileCode2, Download } from 'lucide-react'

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
const syntax = new Compartment()
const extensions = (language: string) => [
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
  syntax.of([]),
  syntaxHighlighting(colors),
  EditorView.lineWrapping,
  EditorView.contentAttributes.of({
    'aria-label': nameOf(language) + t(' 代码编辑器', ' code editor'),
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
  language: string
  variants: Item[]
  download?: (source: string) => Promise<void>
  initial: string
  starter: string
  onChange: (code: string) => void
  run: () => void
  go?: { line: number }
  save: string
}
export default function Editor({
  initial,
  starter,
  onChange,
  run,
  go,
  save,
  language,
  variants,
  download,
}: Props) {
  const node = useRef<HTMLDivElement>(null)
  const editor = useRef<EditorView | null>(null)
  const first = useRef(initial)
  const callbacks = useRef({ onChange, run })
  const [pos, setPos] = useState(t('行 1，列 1', 'Ln 1, Col 1'))
  const [copied, setCopied] = useState('')
  useLayoutEffect(() => {
    callbacks.current = { onChange, run }
  })
  useLayoutEffect(() => {
    const view = new EditorView({
      parent: node.current!,
      doc: first.current,
      extensions: [
        ...extensions(language),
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
            setPos(t('行 ', 'Ln ') + line.number + t('，列 ', ', Col ') + (head - line.from + 1))
          }
        }),
      ],
    })
    editor.current = view
    void languageMode(language)
      .then((mode) => {
        if (editor.current === view) view.dispatch({ effects: syntax.reconfigure(mode) })
      })
      .catch(() => {
        /* Keep plain text editing available if a grammar fails to load. */
      })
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
  async function savePack() {
    if (!download || !editor.current) return
    const source = editor.current.state.doc.toString()
    try {
      await download(source)
      setCopied(t('已生成练习包', 'Pack ready'))
    } catch {
      setCopied(t('下载失败，请重试', 'Download failed. Try again.'))
    }
    setTimeout(() => setCopied(''), 2400)
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(editor.current!.state.doc.toString())
      setCopied(t('已复制', 'Copied'))
    } catch {
      setCopied(t('请手动选择复制', 'Select the code to copy it'))
    }
    setTimeout(() => setCopied(''), 2200)
  }
  return (
    <div className="editor">
      <div className="toolbar">
        <strong>
          <FileCode2 />
          {variants.length > 1 ? (
            <select
              aria-label={t('解题语言', 'Solution language')}
              value={language}
              onChange={(e) =>
                (location.hash = practiceLink(variants.find((item) => item.language === e.target.value)!.id))
              }
            >
              {variants.map((v) => (
                <option key={v.language} value={v.language}>
                  {nameOf(v.language)}
                </option>
              ))}
            </select>
          ) : (
            'main.' + trackById.get(language)!.ext
          )}
        </strong>
        <small aria-live="polite">{copied || save}</small>
        <button title={t('撤销', 'Undo')} aria-label={t('撤销', 'Undo')} onClick={() => act(undo)}>
          <Undo2 />
        </button>
        <button title={t('重做', 'Redo')} aria-label={t('重做', 'Redo')} onClick={() => act(redo)}>
          <Redo2 />
        </button>
        {download && (
          <button
            title={t('下载练习包（代码与测试）', 'Download practice pack (code and tests)')}
            aria-label={t('下载练习包', 'Download practice pack')}
            onClick={savePack}
          >
            <Download />
          </button>
        )}
        <button title={t('复制代码', 'Copy code')} aria-label={t('复制代码', 'Copy code')} onClick={copy}>
          <Copy />
        </button>
        <button
          title={t('恢复初始代码', 'Reset code')}
          aria-label={t('恢复初始代码', 'Reset code')}
          onClick={() => {
            if (
              confirm(
                t('恢复本题初始代码？可用撤销找回。', 'Restore the starter code? You can undo this change.'),
              )
            )
              act((v) => v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: starter } }))
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <div className="symbols">
        <button onClick={() => act(indentMore)}>{t('缩进', 'Indent')}</button>
        {['{', '}', '(', ')', '[', ']', ';', '"', "'", ':', '$', '_', '/', '#', '&', '%', '=', '*', '\\'].map(
          (s) => (
            <button
              key={s}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => act((v) => v.dispatch(v.state.replaceSelection(s)))}
            >
              {s}
            </button>
          ),
        )}
      </div>
      <div className="editor-node" ref={node} />
      <div className="statusline">
        <span>{pos}</span>
        <span>Ctrl / ⌘ + Enter {t('运行', 'Run')}</span>
      </div>
    </div>
  )
}
