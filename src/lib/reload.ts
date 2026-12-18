// WebKit can retain a failed module preload across a normal reload. Refresh
// only those assets that failed on this page before retrying the current URL.
const failed = new Set<string>()
export function trackAssetErrors() {
  window.addEventListener(
    'error',
    (event) => {
      const node = event.target
      if (
        node instanceof HTMLLinkElement &&
        ['modulepreload', 'preload', 'stylesheet'].includes(node.rel) &&
        new URL(node.href).origin === location.origin
      )
        failed.add(node.href)
    },
    true,
  )
}
export async function reloadPage() {
  if (failed.size) {
    const abort = new AbortController()
    const timer = setTimeout(() => abort.abort(), 5000)
    await Promise.allSettled(
      [...failed].map(async (href) => {
        const res = await fetch(href, { cache: 'reload', signal: abort.signal })
        await res.arrayBuffer()
      }),
    )
    clearTimeout(timer)
  }
  location.reload()
}
