import headers from './vendor/headers.mjs?raw'
import runtimeMap from './vendor/runtime-map.mjs?raw'
import wasi from './vendor/wasi.mjs?raw'
import worker from './worker.js?raw'
import type { ExecutionResult } from './types'

type Reply =
  | { type: 'ready' }
  | { type: 'running' }
  | { type: 'failed'; detail: string }
  | { type: 'done'; result: Omit<ExecutionResult, 'durationMs'> }

// Assemble a classic Worker from trusted, bundled files. Student text only
// ever travels via structured clone. The opaque frame receives no host URLs.
const workerSource = [
  '"use strict";',
  headers.replace('export default', 'const headers ='),
  runtimeMap.replace('export default', 'const runtimeMap ='),
  wasi.replaceAll('export class', 'class'),
  worker,
].join('\n')

const frameDocument = `<!doctype html>
<meta http-equiv="Content-Security-Policy"
      content="default-src 'none'; script-src 'unsafe-inline' 'wasm-unsafe-eval' blob:; worker-src blob:; connect-src 'none'">
<script>
function connect(event) {
  if (event.source !== parent || !event.ports.length) return
  removeEventListener('message', connect)
  const port = event.ports[0]
  let worker
  try {
    const url = URL.createObjectURL(new Blob([event.data], {type: 'text/javascript'}))
    worker = new Worker(url)
    // WebKit resolves Blob URLs asynchronously. Revoke only after startup.
    worker.onmessage = ({data}) => {
      if (data.type === 'ready') URL.revokeObjectURL(url)
      port.postMessage(data)
    }
    worker.onerror = error => port.postMessage({type: 'failed', detail: error.message || 'Worker failed'})
    port.onmessage = ({data}) => {
      if (data.type === 'stop') {
        worker.terminate()
        port.postMessage({type: 'stopped'})
        port.close()
      } else if (data.type === 'init') worker.postMessage(data, [data.cc, data.runtime])
      else worker.postMessage(data)
    }
  } catch (error) {
    port.postMessage({type: 'failed', detail: String(error)})
  }
}
addEventListener('message', connect)
</script>`

async function asset(name: string, integrity: string, signal: AbortSignal) {
  const url = new URL('sandrun/' + name, document.baseURI)
  const response = await fetch(url, { integrity, signal, mode: 'same-origin', credentials: 'omit' })
  if (!response.ok) throw new Error(name + ' HTTP ' + response.status)
  return response.arrayBuffer()
}

export class Sandbox {
  private readonly frame = document.createElement('iframe')
  private readonly channel = new MessageChannel()
  private readonly loading = new AbortController()
  private stopped = false

  constructor(receive: (reply: Reply) => void) {
    const {
      frame,
      channel: { port1, port2 },
    } = this
    frame.hidden = true
    frame.tabIndex = -1
    frame.setAttribute('aria-hidden', 'true')
    frame.setAttribute('sandbox', 'allow-scripts')
    frame.addEventListener(
      'load',
      () => {
        if (!this.stopped) frame.contentWindow?.postMessage(workerSource, '*', [port2])
      },
      { once: true },
    )
    port1.onmessage = ({ data }: MessageEvent<Reply>) => receive(data)
    port1.onmessageerror = () => receive({ type: 'failed', detail: 'Worker message failed' })
    frame.srcdoc = frameDocument
    document.body.appendChild(frame)
    const { signal } = this.loading
    Promise.all([
      asset('cc.wasm', 'sha256-N4fFryHu2ZU3G4qh3DZ7/Q6fLqq4l70nqjBNIDSeEn0=', signal),
      asset('runtime.wasm', 'sha256-PkKmggPflzxlWcbw716BZP9zT9+1pXH7Cf2oQu4xkmQ=', signal),
    ])
      .then(([cc, runtime]) => {
        if (!this.stopped) port1.postMessage({ type: 'init', cc, runtime }, [cc, runtime])
      })
      .catch((error) => {
        if (!this.stopped) receive({ type: 'failed', detail: String(error) })
      })
  }

  run(source: string, input: string, limit: number) {
    this.channel.port1.postMessage({ type: 'execute', source, input, limit })
  }

  terminate() {
    if (this.stopped) return
    this.stopped = true
    this.loading.abort()
    // Wait briefly for explicit Worker.terminate() before destroying its
    // owning document. Closing the old port also discards any late reply.
    const {
      frame,
      channel: { port1 },
    } = this
    const remove = () => {
      clearTimeout(timer)
      port1.close()
      frame.remove()
    }
    const timer = window.setTimeout(remove, 200)
    port1.onmessageerror = remove
    port1.onmessage = ({ data }) => {
      if (data.type === 'stopped') remove()
    }
    port1.postMessage({ type: 'stop' })
  }
}
