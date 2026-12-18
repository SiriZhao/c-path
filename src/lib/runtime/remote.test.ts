import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { provider, runRemote, availableProviders } from './remote'
import { session } from './session'

const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
const clear = () => new AbortController().signal
beforeEach(() => {
  vi.stubGlobal('window', { confirm: vi.fn(() => true) })
  vi.stubGlobal('fetch', vi.fn())
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('optional online execution', () => {
  it('only offers compatible compilers and preserves browser-only tracks', () => {
    expect(provider('r')).toBe('wandbox.org')
    expect(provider('go')).toBe('ce.judge0.com')
    vi.stubGlobal('localStorage', { getItem: () => 'wandbox.org' })
    expect(provider('java')).toBe('wandbox.org')
    expect(provider('kotlin')).toBe('ce.judge0.com')
    expect(provider('javascript')).toBeNull()
    expect(availableProviders('constructor')).toEqual([])
    expect(availableProviders('__proto__')).toEqual([])
    vi.stubGlobal('localStorage', {
      getItem() {
        throw Error('blocked')
      },
    })
    expect(provider('go')).toBe('ce.judge0.com')
    expect(fetch).not.toHaveBeenCalled()
  })

  it('never sends code after declining or cancelling a run', async () => {
    vi.mocked(window.confirm).mockReturnValue(false)
    const ctrl = new AbortController()
    const run = session('go', 'sample', ctrl.signal, vi.fn())
    expect((await run.execute('1')).status).toBe('CANCELLED')
    expect(window.confirm).toHaveBeenCalledTimes(1)
    ctrl.abort()
    expect((await run.execute('1')).status).toBe('CANCELLED')
    await expect(runRemote('go', 'sample', '1', ctrl.signal)).rejects.toThrow()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('uses one permission and one compile for multiple cases, retaining extra output', async () => {
    vi.useFakeTimers()
    vi.mocked(fetch)
      .mockResolvedValueOnce(reply({ token: 'a-12' }))
      .mockResolvedValueOnce(reply({ status: { id: 1 } }))
      .mockResolvedValueOnce(reply({ status: { id: 3 }, stdout: '42\r\n6\r\nextra\r\n', exit_code: 0 }))
    const run = session('go', 'source', clear(), vi.fn(), ['40 2\n', '3 3\n'])
    const first = run.execute('40 2\n')
    await vi.advanceTimersByTimeAsync(2500)
    expect(await first).toMatchObject({ status: 'OK', stdout: '42' })
    expect(await run.execute('3 3\n', 1)).toMatchObject({ status: 'OK', stdout: '6\nextra\n' })
    expect(window.confirm).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledTimes(3)
    const [url, request] = vi.mocked(fetch).mock.calls[0]
    expect(url).toBe('https://ce.judge0.com/submissions?wait=false')
    expect(request).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' })
    expect(JSON.parse(request!.body as string)).toEqual({
      language_id: 107,
      source_code: 'source',
      stdin: '40 2\n3 3\n',
    })
    expect(vi.getTimerCount()).toBe(0)
  })

  it('returns the exact known Zig toolchain, isolates server issues and bounds output', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        reply([
          { name: 'zig-head', language: 'Zig' },
          { name: 'zig-0.13.0', language: 'Zig' },
        ]),
      )
      .mockResolvedValueOnce(reply({ status: '0', program_output: '42\n' }))
      .mockResolvedValueOnce(reply({ status: '1', program_error: 'OCI runtime error' }))
      .mockResolvedValueOnce(reply({ status: '0', program_output: '测'.repeat(22000) }))
    const run = () => runRemote('zig', 'source', 'in', clear())
    expect(await run()).toMatchObject({ status: 'OK', stdout: '42\n' })
    expect(JSON.parse(vi.mocked(fetch).mock.calls[1][1]!.body as string)).toEqual({
      compiler: 'zig-0.13.0',
      code: 'source',
      stdin: 'in',
      save: false,
    })
    expect((await run()).status).toBe('UNAVAILABLE')
    expect(await run()).toMatchObject({ status: 'OUTPUT_LIMIT_EXCEEDED', stdout: '' })
  })

  it('keeps meaningful spaces at line ends and identifies a service timeout separately from the student program', async () => {
    vi.useFakeTimers()
    vi.mocked(fetch).mockImplementationOnce(
      (_, init) =>
        new Promise((_, reject) => {
          init!.signal!.addEventListener('abort', () => reject(init!.signal!.reason))
        }),
    )
    const run = session('go', 'source', clear(), vi.fn(), ['abc  \n', 'next\r\n'])
    const pending = run.execute('abc  \n')
    await vi.advanceTimersByTimeAsync(45001)
    const response = await pending
    expect(response.status).toBe('UNAVAILABLE')
    expect(response.detail).toContain('45')
    expect(response.message).toContain('wandbox.org')
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string).stdin).toBe('abc  \nnext\n')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('does not forward code to another service after an error', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(reply({}, 503))
    const r = await session('java', 'source', clear(), vi.fn()).execute('')
    expect(r.status).toBe('UNAVAILABLE')
    expect(r.detail).toContain('503')
    expect(fetch).toHaveBeenCalledTimes(1)
    await expect(runRemote('go', 'sample', '', clear(), 'unknown.example')).rejects.toThrow()
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
