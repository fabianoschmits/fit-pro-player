/* Fit Pro Player gym-shorts geometry.
 *
 * The first shell reused the body's own pelvis/thigh triangles. That made the
 * waist and hems inherit the body mesh's jagged boundary, flared the sides
 * like a skirt and preserved a dark central pouch. This replacement is a
 * smooth loft: one continuous hip section plus two tubular leg sections,
 * skinned to the pelvis/thigh joints so it still follows every exercise.
 * Ring boundaries are exact horizontal loops, the front is deliberately
 * flattened, and the leg openings stay close to the thighs.
 */

export interface ShortsInfluence {
  joint: string
  weight: number
}

export interface ShortsGeometry {
  /** Rest-pose vertex positions, three numbers each. */
  positions: Float32Array
  indices: Uint32Array
  /** Subtle waistband/hem/seam shading, 0..1 per vertex. */
  shade: Float32Array
  influences: ShortsInfluence[][]
}

interface Section {
  y: number
  cx: number
  cz: number
  rx: number
  rz: number
  /** Share of the pelvis joint; the remainder belongs to the thigh. */
  pelvis: number
  shade: number
}

const SEGMENTS = 72

// Male: very short gym shorts. The hip section tucks inside the leg tubes at
// the bottom; the leg tubes start tucked inside the hip section at the top.
const MALE_HIP: Section[] = [
  { y: 1.098, cx: 0, cz: 0.022, rx: 0.158, rz: 0.122, pelvis: 1, shade: 0.3 },
  { y: 1.072, cx: 0, cz: 0.018, rx: 0.161, rz: 0.126, pelvis: 1, shade: 0.18 },
  { y: 1.04, cx: 0, cz: 0.01, rx: 0.166, rz: 0.134, pelvis: 1, shade: 0.04 },
  { y: 1.005, cx: 0, cz: 0, rx: 0.175, rz: 0.142, pelvis: 1, shade: 0 },
  { y: 0.97, cx: 0, cz: -0.012, rx: 0.184, rz: 0.142, pelvis: 1, shade: 0 },
  { y: 0.94, cx: 0, cz: -0.02, rx: 0.191, rz: 0.136, pelvis: 1, shade: 0 },
  { y: 0.915, cx: 0, cz: -0.024, rx: 0.195, rz: 0.132, pelvis: 1, shade: 0 },
  { y: 0.89, cx: 0, cz: -0.02, rx: 0.193, rz: 0.128, pelvis: 1, shade: 0 },
  { y: 0.862, cx: 0, cz: -0.018, rx: 0.186, rz: 0.122, pelvis: 1, shade: 0 },
  { y: 0.838, cx: 0, cz: -0.016, rx: 0.172, rz: 0.114, pelvis: 1, shade: 0 },
  // Front gusset: narrows and tucks between the leg tubes instead of ending
  // in a horizontal edge or leaving the body visible at the crotch.
  { y: 0.818, cx: 0, cz: -0.014, rx: 0.15, rz: 0.104, pelvis: 1, shade: 0 },
  { y: 0.806, cx: 0, cz: -0.012, rx: 0.122, rz: 0.094, pelvis: 1, shade: 0 },
]
const MALE_LEG: Section[] = [
  { y: 1.045, cx: 0.07, cz: -0.006, rx: 0.078, rz: 0.102, pelvis: 0.88, shade: 0 },
  { y: 1.012, cx: 0.078, cz: -0.009, rx: 0.088, rz: 0.11, pelvis: 0.72, shade: 0 },
  { y: 0.975, cx: 0.086, cz: -0.011, rx: 0.097, rz: 0.116, pelvis: 0.58, shade: 0 },
  { y: 0.938, cx: 0.094, cz: -0.01, rx: 0.104, rz: 0.12, pelvis: 0.42, shade: 0 },
  { y: 0.902, cx: 0.1, cz: -0.007, rx: 0.109, rz: 0.123, pelvis: 0.28, shade: 0 },
  { y: 0.868, cx: 0.104, cz: -0.004, rx: 0.112, rz: 0.124, pelvis: 0.16, shade: 0 },
  { y: 0.834, cx: 0.106, cz: -0.002, rx: 0.114, rz: 0.124, pelvis: 0.07, shade: 0.05 },
  { y: 0.802, cx: 0.107, cz: -0.001, rx: 0.115, rz: 0.123, pelvis: 0, shade: 0.24 },
]

// Female: short, tight training shorts following the body closely.
const FEMALE_HIP: Section[] = [
  { y: 1.028, cx: 0, cz: 0.016, rx: 0.131, rz: 0.09, pelvis: 1, shade: 0.3 },
  { y: 1.0, cx: 0, cz: 0.008, rx: 0.142, rz: 0.102, pelvis: 1, shade: 0.16 },
  { y: 0.97, cx: 0, cz: -0.002, rx: 0.152, rz: 0.114, pelvis: 1, shade: 0.03 },
  { y: 0.94, cx: 0, cz: -0.012, rx: 0.158, rz: 0.122, pelvis: 1, shade: 0 },
  { y: 0.912, cx: 0, cz: -0.02, rx: 0.164, rz: 0.126, pelvis: 1, shade: 0 },
  { y: 0.888, cx: 0, cz: -0.026, rx: 0.168, rz: 0.126, pelvis: 1, shade: 0 },
  { y: 0.862, cx: 0, cz: -0.03, rx: 0.17, rz: 0.122, pelvis: 1, shade: 0 },
  { y: 0.838, cx: 0, cz: -0.03, rx: 0.16, rz: 0.112, pelvis: 1, shade: 0 },
  { y: 0.815, cx: 0, cz: -0.028, rx: 0.142, rz: 0.098, pelvis: 1, shade: 0 },
  { y: 0.792, cx: 0, cz: -0.024, rx: 0.11, rz: 0.084, pelvis: 1, shade: 0 },
]
const FEMALE_LEG: Section[] = [
  { y: 0.985, cx: 0.064, cz: -0.022, rx: 0.074, rz: 0.096, pelvis: 0.82, shade: 0 },
  { y: 0.952, cx: 0.071, cz: -0.027, rx: 0.082, rz: 0.103, pelvis: 0.66, shade: 0 },
  { y: 0.918, cx: 0.078, cz: -0.03, rx: 0.089, rz: 0.108, pelvis: 0.5, shade: 0 },
  { y: 0.885, cx: 0.084, cz: -0.031, rx: 0.095, rz: 0.111, pelvis: 0.34, shade: 0 },
  { y: 0.852, cx: 0.091, cz: -0.029, rx: 0.101, rz: 0.111, pelvis: 0.2, shade: 0 },
  { y: 0.82, cx: 0.095, cz: -0.025, rx: 0.103, rz: 0.109, pelvis: 0.1, shade: 0.04 },
  { y: 0.788, cx: 0.097, cz: -0.021, rx: 0.104, rz: 0.106, pelvis: 0.03, shade: 0.08 },
  { y: 0.758, cx: 0.098, cz: -0.018, rx: 0.104, rz: 0.104, pelvis: 0, shade: 0.24 },
]

const smooth = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function interpolate(sections: Section[], y: number): Section {
  if (y >= sections[0].y) return sections[0]
  const last = sections[sections.length - 1]
  if (y <= last.y) return last
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[i]
    const b = sections[i + 1]
    if (y > b.y) {
      const t = smooth((a.y - y) / (a.y - b.y))
      return {
        y,
        cx: lerp(a.cx, b.cx, t),
        cz: lerp(a.cz, b.cz, t),
        rx: lerp(a.rx, b.rx, t),
        rz: lerp(a.rz, b.rz, t),
        pelvis: lerp(a.pelvis, b.pelvis, t),
        shade: lerp(a.shade, b.shade, t),
      }
    }
  }
  return last
}

interface LoftOptions {
  rings: number
  /** Superellipse exponent below 1 broadens/flattens the front and sides. */
  power: number
  /** Extra flattening at the front centre, removing any pouch read. */
  frontFlat: number
  /** Slight centre-back relief so the seat reads as two cheeks, not a panel. */
  backRelief: number
  mirror?: boolean
  thigh?: 'thighL' | 'thighR'
  /** Inner return at the first ring (waistband thickness). */
  innerTop?: boolean
  /** Inner return at the last ring (leg-hem thickness). */
  innerBottom?: boolean
  /** Raises the inner leg opening, forming a clean crotch notch. */
  hemCurve?: number
}

class GeometryBuilder {
  readonly positions: number[] = []
  readonly indices: number[] = []
  readonly shade: number[] = []
  readonly influences: ShortsInfluence[][] = []

  loft(sections: Section[], options: LoftOptions) {
    const rings: Section[] = []
    const top = sections[0]
    const bottom = sections[sections.length - 1]
    if (options.innerTop) {
      rings.push({ ...top, y: top.y - 0.022, rx: top.rx * 0.962, rz: top.rz * 0.95, shade: 0.42 })
    }
    for (let i = 0; i < options.rings; i++) {
      const y = lerp(top.y, bottom.y, i / (options.rings - 1))
      rings.push(interpolate(sections, y))
    }
    if (options.innerBottom) {
      rings.push({ ...bottom, y: bottom.y + 0.02, rx: bottom.rx * 0.94, rz: bottom.rz * 0.935, shade: 0.4 })
    }

    const firstVertex = this.positions.length / 3
    const sign = options.mirror ? -1 : 1
    for (const section of rings) {
      for (let i = 0; i < SEGMENTS; i++) {
        const angle = (i / SEGMENTS) * Math.PI * 2
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        const x = sign * section.cx + section.rx * Math.sign(cos) * Math.abs(cos) ** options.power
        let z = section.cz + section.rz * Math.sign(sin) * Math.abs(sin) ** options.power
        if (sin > 0) {
          const centre = Math.exp(-(((x - sign * section.cx) / (section.rx * 0.42)) ** 2))
          z -= options.frontFlat * centre * sin * sin
        } else if (sin < 0) {
          const centre = Math.exp(-((x / (section.rx * 0.2)) ** 2))
          z += options.backRelief * centre * -sin
        }
        let y = section.y
        if (options.hemCurve) {
          const bottomY = sections[sections.length - 1].y
          const progress = smooth(Math.min(1, Math.max(0, (bottomY + 0.09 - section.y) / 0.09)))
          const inner = options.mirror ? cos : -cos
          const inner01 = (inner + 1) / 2
          y += options.hemCurve * progress * inner01 ** 1.5
        }
        this.positions.push(x, y, z)
        const sideSeam = Math.abs(cos) > 0.966 && section.shade < 0.1 ? 0.1 : 0
        const centreSeam = section.cx === 0 && sin > 0.996 && section.shade < 0.1 ? 0.14 : 0
        this.shade.push(Math.min(1, section.shade + sideSeam + centreSeam))
        if (!options.thigh || section.pelvis >= 0.999) {
          this.influences.push([{ joint: 'pelvis', weight: 1 }])
        } else if (section.pelvis <= 0.001) {
          this.influences.push([{ joint: options.thigh, weight: 1 }])
        } else {
          this.influences.push([
            { joint: 'pelvis', weight: section.pelvis },
            { joint: options.thigh, weight: 1 - section.pelvis },
          ])
        }
      }
    }
    for (let ring = 0; ring < rings.length - 1; ring++) {
      for (let i = 0; i < SEGMENTS; i++) {
        const next = (i + 1) % SEGMENTS
        const a = firstVertex + ring * SEGMENTS + i
        const b = firstVertex + ring * SEGMENTS + next
        const c = firstVertex + (ring + 1) * SEGMENTS + i
        const d = firstVertex + (ring + 1) * SEGMENTS + next
        // Mirroring a leg flips its winding; keep normals facing outward.
        if (options.mirror) this.indices.push(a, c, b, b, c, d)
        else this.indices.push(a, b, c, b, d, c)
      }
    }
  }
}

export function buildShortsGeometry(female: boolean): ShortsGeometry {
  const builder = new GeometryBuilder()
  builder.loft(female ? FEMALE_HIP : MALE_HIP, {
    rings: 44,
    power: 0.78,
    frontFlat: female ? 0.004 : 0.006,
    backRelief: female ? 0.01 : 0.012,
    innerTop: true,
  })
  for (const side of [false, true] as const) {
    builder.loft(female ? FEMALE_LEG : MALE_LEG, {
      rings: 48,
      power: 0.86,
      frontFlat: female ? 0.003 : 0.005,
      backRelief: 0,
      mirror: side,
      // The avatar faces +z, so anatomical left (thighL) is the +x leg.
      thigh: side ? 'thighR' : 'thighL',
      innerBottom: true,
      hemCurve: female ? 0.034 : 0.018,
    })
  }
  return {
    positions: new Float32Array(builder.positions),
    indices: new Uint32Array(builder.indices),
    shade: new Float32Array(builder.shade),
    influences: builder.influences,
  }
}
