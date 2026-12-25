/* Adapted from talktofit-3d-exercises by Mustafa Cihat Aykaş, commit 80680b74a694138bb78b3e05ccd2ad7b6cb7c073.
 * Licensed under the MIT License; see THIRD_PARTY_LICENSES.md. Fit Pro Player execution patches are
 * documented in ../README.md. */
/** Reads the files described in docs/FORMAT.md. */

export type Sex = 'male' | 'female'
export type Vec3 = [number, number, number]

export interface Framing {
  center: Vec3
  from: Vec3
  height: number
  width: number
  radius?: number
}

export interface Header {
  layout: Record<string, [offset: number, bytes: number]>
  counts: number[]
  colors: number[]
}

export interface ClipHeader extends Header {
  rig: string
  rigHash: string
  fps: number
  steps: number[][]
  paths: Record<string, string>
  offsets?: string[]
  timings?: Record<string, string>
  overheadSwitch?: string
  prop?: string
  propJoints?: string[]
  stationary?: string
  parts?: number[][]
  shadows?: [number, number, number, number][]
  bounds?: [Vec3, Vec3]
  camera: Framing
  guides?: Record<string, Framing>
}

export interface RigHeader extends Header {
  joints: string[]
}

type Numbers = Float32Array | Uint16Array | Uint8Array
type Maker<T extends Numbers> = {
  new (buffer: ArrayBuffer, offset: number, length: number): T
  BYTES_PER_ELEMENT: number
}

export class Asset<H extends Header = Header> {
  constructor(
    readonly header: H,
    private readonly bytes: ArrayBuffer,
    private readonly start = 0,
  ) {}

  has(key: string) {
    return key in this.header.layout
  }

  array<T extends Numbers>(key: string, Type: Maker<T>): T {
    const span = this.header.layout[key]
    if (!span) throw new Error(`Missing section "${key}"`)
    const [offset, size] = span
    const from = this.start + offset
    if (offset < 0 || from + size > this.bytes.byteLength || size % Type.BYTES_PER_ELEMENT) {
      throw new Error(`Damaged section "${key}"`)
    }
    return new Type(this.bytes, from, size / Type.BYTES_PER_ELEMENT)
  }

  floats(key: string) {
    return this.array(key, Float32Array)
  }
}

/** A clip is one file: "TTF1", the payload offset, a JSON header, the payload. */
export function readClip(bytes: ArrayBuffer): Asset<ClipHeader> {
  const view = new DataView(bytes)
  if (bytes.byteLength < 16 || view.getUint32(0) !== 0x54544631) throw new Error('Not a TTF1 clip')
  const start = view.getUint32(4, true)
  if (start < 16 || start % 16 || start >= bytes.byteLength) throw new Error('Damaged TTF1 clip')
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 8, start - 8))) as ClipHeader
  return new Asset(header, bytes, start)
}

const ASSET_TIMEOUT_MS = 7000

async function get<T>(url: string, read: (response: Response) => Promise<T>, signal?: AbortSignal) {
  const controller = new AbortController()
  const abort = () => controller.abort(signal?.reason)
  if (signal?.aborted) abort()
  else signal?.addEventListener('abort', abort, { once: true })
  const timer = setTimeout(() => {
    controller.abort(new Error(`Asset timed out: ${url}`))
  }, ASSET_TIMEOUT_MS)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`${response.status} for ${url}`)
    return await read(response)
  } catch (error) {
    if (controller.signal.aborted && !signal?.aborted) {
      throw new Error(`Asset timed out: ${url}`)
    }
    throw error
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', abort)
  }
}

/** Fetches clips, and keeps the rigs and equipment that many clips share. */
export class Library {
  // Rigs and equipment are shared by many clips and by every simultaneous
  // thumbnail/preview player; parse each shared asset once per page session.
  private static readonly shared = new Map<string, Promise<Asset>>()

  constructor(readonly base: string, readonly fallbackBase?: string | string[]) {}

  // Primary base is the pinned-commit CDN; the same-origin subset shipped
  // with the app is tried when the CDN request fails (never when the caller
  // aborted: that is a deliberate cancellation, not a network failure).
  private async getWithFallback<T>(path: string, read: (response: Response) => Promise<T>, signal?: AbortSignal) {
    const bases = [this.base, ...[this.fallbackBase ?? []].flat()]
    let lastError: unknown
    for (const base of bases) {
      try {
        return await get(`${base}/${path}`, read, signal)
      } catch (error) {
        if (signal?.aborted) throw error
        lastError = error
      }
    }
    throw lastError
  }

  async clip(id: string, sex: Sex, signal?: AbortSignal) {
    return readClip(await this.getWithFallback(`clips/${id}-${sex}.bin`, (r) => r.arrayBuffer(), signal))
  }

  rig(name: string) {
    return this.pair('rigs', name) as Promise<Asset<RigHeader>>
  }

  equipment(name: string) {
    return this.pair('equipment', name)
  }

  skin(sex: Sex) {
    return `${this.base}/skins/${sex}.jpg`
  }

  private pair(folder: string, name: string) {
    const path = `${this.base}/${folder}/${name}`
    let asset = Library.shared.get(path)
    if (!asset) {
      asset = Promise.all([
        this.getWithFallback(`${folder}/${name}.json`, (r) => r.json() as Promise<Header>),
        this.getWithFallback(`${folder}/${name}.bin`, (r) => r.arrayBuffer()),
      ]).then(([header, bytes]) => new Asset(header, bytes))
      // A failed or timed-out download may be tried again. Never leave a
      // stalled shared promise cached: every later exercise using this rig
      // or equipment would otherwise wait on the same dead request forever.
      asset.catch(() => {
        if (Library.shared.get(path) === asset) Library.shared.delete(path)
      })
      Library.shared.set(path, asset)
    }
    return asset
  }
}
