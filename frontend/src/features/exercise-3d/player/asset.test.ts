import { afterEach, describe, expect, it, vi } from 'vitest'
import { Library } from './asset.ts'

describe('exercise 3D shared assets', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('times out and evicts a stalled shared asset so the next exercise can retry', async () => {
    vi.useFakeTimers()
    let binRequests = 0
    vi.stubGlobal('fetch', vi.fn(async (url, options = {}) => {
      if (String(url).endsWith('.json')) {
        return { ok: true, json: async () => ({ layout: {}, counts: [], colors: [] }) }
      }
      binRequests += 1
      if (binRequests === 1) {
        return new Promise((resolve, reject) => {
          options.signal?.addEventListener('abort', () => reject(new Error('aborted')), { once: true })
        })
      }
      return { ok: true, arrayBuffer: async () => new ArrayBuffer(16) }
    }))

    const library = new Library('/exercise-3d/test')
    const first = library.rig('exercise-human-test')
    const firstExpectation = expect(first).rejects.toThrow(/timed out|aborted/i)
    await vi.advanceTimersByTimeAsync(10000)
    await firstExpectation

    await expect(library.rig('exercise-human-test')).resolves.toBeTruthy()
    expect(binRequests).toBe(2)
  })
})
