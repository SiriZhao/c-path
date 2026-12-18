import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { Check } from '../data/web'
import { t } from '../i18n'
import './web.css'

// The frame never receives the learner's text as its srcdoc. Only the parent
// can run scripts, render a subset of HTML and read the resulting layout.
const shell =
  '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'\">" +
  '<style>html{font:16px/1.4 system-ui;color:#193441;background:#fff}body{margin:14px}table{border-collapse:collapse}th,td{border:1px solid #bbcccf;padding:3px 8px}input,button,select{font:inherit;max-width:100%}h1,h2{line-height:1.25;margin:0 0 8px}p{margin:8px 0}</style><style></style></head><body></body></html>'
const tags = new Set(
  'h1 h2 h3 h4 h5 h6 p span b i u s small mark hr br nav a section article aside header main footer ul ol li dl dt dd abbr pre code kbd em strong div figure figcaption table caption thead tbody tfoot tr th td form fieldset legend input button label select option optgroup details summary progress meter time blockquote q sub sup address samp var output textarea'.split(
    ' ',
  ),
)
const attrs = new Set(
  'id class title name type value open for scope colspan rowspan min max step low high optimum required checked selected datetime placeholder disabled readonly multiple start lang'.split(
    ' ',
  ),
)

function markupOnly(doc: Document, text: string) {
  const template = doc.createElement('template')
  template.innerHTML = text
  // Reconstruct elements from known tags, never adopt an untrusted element,
  // foreign namespace or event handler into a live document.
  function copy(src: Node, target: Node, depth: number) {
    if (depth > 64) return
    for (const node of Array.from(src.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        target.appendChild(doc.createTextNode(node.textContent ?? ''))
        continue
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue
      const el = node as Element
      if (el.namespaceURI !== 'http://www.w3.org/1999/xhtml' || !tags.has(el.localName)) continue
      const dst = doc.createElement(el.localName)
      for (const { name, value } of Array.from(el.attributes)) {
        if (
          name === 'type' &&
          el.localName === 'input' &&
          !/^(text|radio|checkbox|email|number|tel|range|date|submit|button|search)$/i.test(value)
        )
          continue
        if (attrs.has(name) || (name === 'href' && el.localName === 'a' && /^#[\w-]+$/.test(value)))
          dst.setAttribute(name, value)
      }
      target.appendChild(dst)
      copy(node, dst, depth + 1)
    }
  }
  const result = doc.createDocumentFragment()
  copy(template.content, result, 0)
  return result
}

type Props = {
  markup: string
  code: string
  frame?: RefObject<HTMLIFrameElement | null>
  onReady?: () => void
}
export default function WebPreview({ markup, code, frame, onReady }: Props) {
  const fallback = useRef<HTMLIFrameElement>(null)
  const ref = frame ?? fallback
  const [ready, loaded] = useState(false)
  useLayoutEffect(() => {
    const doc = ref.current?.contentDocument
    if (!ready || !doc?.body) return
    const base = doc.head.querySelectorAll('style')[1]
    if (!base) return
    // In a CSS exercise the markup is fixed. Insert CSS as text only.
    base.textContent = markup ? code : ''
    doc.body.replaceChildren(markupOnly(doc, markup || code))
    doc.onsubmit = (e) => e.preventDefault()
    doc.onclick = (e) => {
      const link = (e.target as Element | null)?.closest('a')
      if (!link) return
      e.preventDefault()
      const id = link.getAttribute('href')?.slice(1)
      if (id) doc.getElementById(id)?.scrollIntoView({ block: 'nearest' })
    }
    onReady?.()
  }, [ready, markup, code, ref, onReady])
  return (
    <iframe
      className="web-preview"
      sandbox="allow-same-origin"
      title={t('页面预览', 'Live preview')}
      ref={ref}
      srcDoc={shell}
      onLoad={() => loaded(true)}
    />
  )
}

const spaces = (s: string) => s.replace(/\s+/g, ' ').trim()
function color(value: string) {
  if (!/^#[\da-f]{6}$/i.test(value)) return value
  return (
    'rgb(' +
    value
      .slice(1)
      .match(/../g)!
      .map((n) => parseInt(n, 16))
      .join(', ') +
    ')'
  )
}
export function evaluate(doc: Document, css: boolean, { selector, test, expected }: Check) {
  const matches = doc.body.querySelectorAll(selector)
  const el = matches[0]
  let actual: string | undefined
  if (test === 'count') actual = String(matches.length)
  else if (el) {
    if (css) actual = doc.defaultView!.getComputedStyle(el).getPropertyValue(test).trim()
    else if (test === 'text' || test === 'contains') actual = spaces(el.textContent ?? '')
    else actual = el.getAttribute(test) ?? undefined
  }
  const target = css && !test.startsWith('--') ? color(expected) : expected
  const pass = actual !== undefined && (test === 'contains' ? actual.includes(target) : actual === target)
  return { actual, pass, check: { selector, test, expected } }
}
