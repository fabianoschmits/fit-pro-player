/* Adapted from talktofit-3d-exercises by Mustafa Cihat Aykaş, commit 80680b74a694138bb78b3e05ccd2ad7b6cb7c073.
 * Licensed under the MIT License; see THIRD_PARTY_LICENSES.md. Fit Pro Player execution patches are
 * documented in ../README.md. */
import { Matrix4, Quaternion, Vector3 } from 'three'
import type { Asset, ClipHeader, RigHeader } from './asset'

/** Share of each form ("good" or a mistake) in the pose. They add up to 1. */
export type Weights = Record<string, number>

interface Joint {
  name: string
  /** Turning point for blends. Null for joints that blend as plain matrices. */
  pivot: Vector3 | null
  rest: Quaternion
  origin: Vector3
}

interface Path {
  samples: Float32Array
  keys: number
  bar: Float32Array | null
  parts: Float32Array | null
}

interface ArmpitMask {
  vertices: Uint32Array
  strength: Float32Array
  upper: Float32Array
  lift: Float32Array
  side: Int8Array
}

interface FemaleNippleMask {
  vertices: Uint32Array
  strength: Float32Array
  /** Rest-pose smoothing displacement for each masked vertex, xyz each. */
  delta: Float32Array
}

const matrix = new Matrix4()
const qa = new Quaternion()
const qb = new Quaternion()
const va = new Vector3()
const vb = new Vector3()

/**
 * Corrective armpit deformation. The source skin weights tie the lateral
 * ribcage/lat insertion too strongly to the humerus, so overhead poses form
 * a round ball under each arm instead of a concave armpit. A rest-pose mask
 * around the axilla is pulled gently toward the ribcage as that arm rises.
 * The correction is procedural and side-specific, so it follows every clip
 * and both bodies without modifying the licensed binary assets.
 *
 * Arm elevation alone is not enough to identify an overhead pose: in an
 * incline bench press the humerus also points partly toward the head in
 * torso-local coordinates, but the source deformation is already natural
 * there and applying this correction spreads the upper arm/lat into broad
 * "wings". The correction therefore fades in only as the torso itself is
 * upright, preserving seated/standing overhead work while leaving lying
 * and reclined presses on the original skinning.
 */
export const ARMPIT_CORRECTION = Object.freeze({
  torsoBlend: 0.42,
  inward: 0.03,
  lift: 0.01,
  depth: 0.05,
  elevationStart: 0.02,
  elevationFull: 0.72,
  // World-space Y of the torso's local up axis. Incline presses measure
  // about 0.53-0.68 here; the most reclined true overhead control (cable
  // overhead extension) measures about 0.83, and seated/standing overhead
  // work is close to 1.
  torsoUprightStart: 0.7,
  torsoUprightFull: 0.86,
})

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const smoothstep = (from: number, to: number, value: number) => {
  const t = clamp01((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const band = (value: number, outerFrom: number, innerFrom: number, innerTo: number, outerTo: number) =>
  smoothstep(outerFrom, innerFrom, value) * (1 - smoothstep(innerTo, outerTo, value))

/**
 * Correction amount for an upper-arm direction in torso-local coordinates:
 * -1 hanging, 0 at shoulder height and +1 overhead.
 */
export const armpitElevationFactor = (localY: number) =>
  smoothstep(ARMPIT_CORRECTION.elevationStart, ARMPIT_CORRECTION.elevationFull, localY)

/**
 * Correction amount for torso orientation: 0 lying/reclined, 1 upright.
 * This distinguishes a reclined press from a true overhead pose even when
 * both have a similar humerus direction relative to the torso.
 */
export const armpitTorsoFactor = (torsoUpY: number) =>
  smoothstep(ARMPIT_CORRECTION.torsoUprightStart, ARMPIT_CORRECTION.torsoUprightFull, torsoUpY)

/**
 * Female nipple smoothing. The source female mesh comes to a small pointed
 * cone at each breast apex (rest-pose centres near x = ±0.085, y = 1.250,
 * z = 0.136), and the skin texture used as bump relief draws a small raised
 * disc there, which together read as a nipple even though the avatar is
 * otherwise a plain white figure. A narrow rest-pose mask around each apex
 * is smoothed along the mesh (Taubin relaxation toward neighbouring
 * vertices) and eased inward by a couple of millimetres, rounding only
 * that point; a tighter mask also suppresses the bump relief at the apex
 * in the material shader. The breast itself is not reduced: the geometry
 * mask is zero beyond 35 mm from the centre and the smoothed apex stays
 * proud of the surrounding chest, so there is no flattening or depression.
 * The resulting rest-pose displacement is applied after skinning, rotated
 * by the torso transform, which keeps the same result in standing, lying
 * and overhead poses and in every female rig variant without editing the
 * binary assets.
 */
export const FEMALE_NIPPLE_CORRECTION = Object.freeze({
  centerX: 0.085,
  centerY: 1.25,
  innerRadius: 0.012,
  outerRadius: 0.035,
  depth: 0.002,
  bumpInnerRadius: 0.01,
  bumpOuterRadius: 0.024,
  smoothingIterations: 12,
  smoothingLambda: 0.5,
  smoothingMu: -0.53,
  frontStartZ: 0.09,
  frontFullZ: 0.115,
})

const femaleNippleRadialMask = (x: number, y: number, z: number, inner: number, outer: number) => {
  const dx = Math.abs(x) - FEMALE_NIPPLE_CORRECTION.centerX
  const dy = y - FEMALE_NIPPLE_CORRECTION.centerY
  const radial = 1 - smoothstep(inner, outer, Math.hypot(dx, dy))
  const front = smoothstep(
    FEMALE_NIPPLE_CORRECTION.frontStartZ,
    FEMALE_NIPPLE_CORRECTION.frontFullZ,
    z,
  )
  return radial * front
}

/** Rest-pose mask strength for the female nipple smoothing, from 0 to 1. */
export const femaleNippleMask = (x: number, y: number, z: number) =>
  femaleNippleRadialMask(
    x, y, z,
    FEMALE_NIPPLE_CORRECTION.innerRadius,
    FEMALE_NIPPLE_CORRECTION.outerRadius,
  )

/** Tighter rest-pose mask that suppresses bump relief at the apex. */
export const femaleNippleBumpMask = (x: number, y: number, z: number) =>
  femaleNippleRadialMask(
    x, y, z,
    FEMALE_NIPPLE_CORRECTION.bumpInnerRadius,
    FEMALE_NIPPLE_CORRECTION.bumpOuterRadius,
  )

function rotation(m: ArrayLike<number>, k: number, out: Quaternion) {
  matrix.set(m[k], m[k + 1], m[k + 2], 0, m[k + 4], m[k + 5], m[k + 6], 0, m[k + 8], m[k + 9], m[k + 10], 0, 0, 0, 0, 1)
  return out.setFromRotationMatrix(matrix).normalize()
}

function apply(m: ArrayLike<number>, k: number, p: Vector3, out: Vector3) {
  return out.set(
    m[k] * p.x + m[k + 1] * p.y + m[k + 2] * p.z + m[k + 3],
    m[k + 4] * p.x + m[k + 5] * p.y + m[k + 6] * p.z + m[k + 7],
    m[k + 8] * p.x + m[k + 9] * p.y + m[k + 10] * p.z + m[k + 11],
  )
}

/** Blend around the joint centre. A plain lerp of two rotations would shrink the limb. */
function blend(a: ArrayLike<number>, i: number, b: ArrayLike<number>, j: number, t: number, pivot: Vector3, out: Float64Array, k: number) {
  if (t <= 0 || t >= 1) {
    const [from, at] = t <= 0 ? [a, i] : [b, j]
    for (let c = 0; c < 12; c++) out[k + c] = from[at + c]
    return
  }
  rotation(a, i, qa)
  rotation(b, j, qb)
  apply(a, i, pivot, va)
  apply(b, j, pivot, vb)
  qa.slerp(qb, t)
  va.lerp(vb, t).sub(vb.copy(pivot).applyQuaternion(qa))
  const e = matrix.makeRotationFromQuaternion(qa).elements
  for (let r = 0; r < 3; r++) {
    out[k + 4 * r] = e[r]
    out[k + 4 * r + 1] = e[4 + r]
    out[k + 4 * r + 2] = e[8 + r]
    out[k + 4 * r + 3] = va.getComponent(r)
  }
}

function makeJoint(name: string, rig: string, torso: boolean): Joint {
  const female = rig.endsWith('-female')
  const open = rig.includes('-palm-')
  const height = female ? 1.71 : 1.82
  const s = name.endsWith('L') ? -1 : 1
  const at = (x: number, y: number, z: number) => new Vector3(s * x, y, z).multiplyScalar(height)
  const joint: Joint = { name, pivot: null, rest: new Quaternion(), origin: new Vector3() }
  if (name.startsWith('upper')) joint.pivot = female ? at(0.081, 0.795, -0.039) : at(0.106, 0.782, -0.029)
  if (name.startsWith('fore')) joint.pivot = female ? at(0.132, 0.646, -0.035) : at(0.162, 0.641, -0.032)
  if (name.startsWith('grip')) {
    // Hands are sculpted in their own axes, so they turn about their own origin.
    const along = new Vector3(s * (open ? 0.38 : female ? 0.43 : 0.35), -1, open ? 0.12 : 0.1).normalize()
    const side = new Vector3().crossVectors(along, new Vector3(0, 0, open ? -1 : 1)).normalize()
    joint.rest.setFromRotationMatrix(new Matrix4().makeBasis(side, along, new Vector3().crossVectors(side, along)))
    joint.origin
      .copy(female ? at(0.184, 0.541, 0) : at(0.212, 0.52, -0.004))
      .add(new Vector3(0, 0.09, open ? 0 : 0.015).applyQuaternion(joint.rest))
    joint.pivot = new Vector3()
  }
  if (torso && (name === 'spine' || name === 'pelvis')) joint.origin.y = 0.6 * height
  return joint
}

/**
 * The body of one clip. `pose` moves the skin and the equipment to a frame.
 * It knows nothing about the scene, so it also runs in tests and workers.
 */
export class Skin {
  private static readonly armpitCache = new Map<string, ArmpitMask>()
  private static readonly femaleNippleCache = new Map<string, FemaleNippleMask>()

  readonly frames: number
  /** Vertices of the seamless skin, three numbers each. */
  readonly points: Float32Array
  readonly normals: Float32Array
  /** For every drawn vertex, the vertex of the seamless skin below it. */
  readonly weld: Uint16Array
  /** Drawn triangles, with those of each muscle group together. */
  readonly indices: Uint16Array
  /** The same triangles on the seamless skin. */
  readonly triangles: Uint16Array
  /** Left-chest tattoo coordinates per seamless vertex: u, v and mask. */
  readonly tattoo: Float32Array
  /** Gym-shorts shell data per seamless vertex: mask, band shading and offset. */
  readonly shorts: Float32Array
  /** Bump-relief suppression at the female breast apex, per seamless vertex. */
  readonly femaleNippleBumpSmooth: Float32Array
  /** Position of the bar, for clips with one bar. */
  readonly bar = new Vector3()
  /** Both ends of every moving part, six numbers each. */
  readonly ends: Float32Array
  readonly propJoints: number[]

  private readonly depth: Float32Array
  private readonly timings = new Map<string, Float32Array>()
  private readonly paths = new Map<string, Path>()
  private readonly ramps = new Map<string, Float32Array>()
  private readonly joints: Joint[]
  private readonly now: Float64Array
  private readonly spans: Uint8Array
  private readonly bones: Uint8Array
  private readonly bind: Float32Array
  private readonly arm: Uint8Array
  private readonly rest: Float32Array
  private readonly real: Float64Array
  private readonly dual: Float64Array
  private readonly armpitVertices: Uint32Array
  private readonly armpitStrength: Float32Array
  private readonly armpitUpper: Float32Array
  private readonly armpitLift: Float32Array
  private readonly armpitSide: Int8Array
  private readonly femaleNippleVertices: Uint32Array
  private readonly femaleNippleDelta: Float32Array
  private readonly torsoJoint: number
  private readonly upperJoints: [number, number]
  private readonly elbowJoints: [number, number]
  private readonly bodyScale: number

  constructor(
    readonly clip: Asset<ClipHeader>,
    rig: Asset<RigHeader>,
  ) {
    const h = clip.header
    const names = rig.header.joints
    const n = names.length
    this.joints = names.map((name) => makeJoint(name, h.rig, names.includes('spine')))
    this.torsoJoint = names.indexOf('chest') >= 0 ? names.indexOf('chest') : names.indexOf('spine')
    this.upperJoints = [names.indexOf('upperL'), names.indexOf('upperR')]
    this.elbowJoints = [names.indexOf('fore0L'), names.indexOf('fore0R')]
    this.bodyScale = (h.rig.endsWith('-female') ? 1.71 : 1.82) / 1.82
    this.propJoints = (h.propJoints ?? []).map((name) => {
      const index = names.indexOf(name)
      if (index < 0) throw new Error(`Unknown joint "${name}"`)
      this.joints[index].pivot ??= new Vector3()
      return index
    })
    this.now = new Float64Array(n * 12)
    this.real = new Float64Array(n * 4)
    this.dual = new Float64Array(n * 4)

    this.depth = clip.floats('depth')
    this.frames = this.depth.length
    for (const [mode, key] of Object.entries(h.timings ?? {})) this.timings.set(mode, clip.floats(key))
    const moving = (h.parts ?? []).filter((p) => p.length === 4).length
    this.ends = new Float32Array(moving * 6)
    for (const [mode, key] of Object.entries(h.paths)) {
      const samples = clip.floats(key)
      const keys = samples.length / (12 * n)
      if (!Number.isInteger(keys) || keys < 2) throw new Error(`Damaged path "${key}"`)
      this.paths.set(mode, {
        samples,
        keys,
        bar: h.prop && !h.propJoints ? clip.floats(key + 'Bar') : null,
        parts: moving ? clip.floats(key + 'Parts') : null,
      })
    }
    for (const mode of h.offsets ?? []) {
      // From no offset, over the steps in between, to the whole offset.
      const middle = clip.has(mode + 'Ramp') ? clip.floats(mode + 'Ramp') : new Float32Array()
      const end = clip.floats(mode)
      const ramp = new Float32Array(end.length + middle.length + end.length)
      ramp.set(middle, end.length)
      ramp.set(end, end.length + middle.length)
      this.ramps.set(mode, ramp)
    }

    this.spans = rig.array('spans', Uint8Array)
    this.bones = rig.array('bones', Uint8Array)
    this.bind = rig.floats('bind')
    this.weld = rig.array('weld', Uint16Array)
    this.points = new Float32Array(this.spans.length * 3)
    this.normals = new Float32Array(this.spans.length * 3)
    this.arm = new Uint8Array(this.spans.length)
    this.rest = new Float32Array(this.spans.length * 3)
    for (let i = 0, c = 0; i < this.spans.length; i++) {
      va.set(0, 0, 0)
      for (let j = 0; j < this.spans[i]; j++, c++) {
        const joint = this.joints[this.bones[c]]
        const w = this.bind[4 * c + 3]
        va.add(vb.fromArray(this.bind, 4 * c).applyQuaternion(joint.rest)).addScaledVector(joint.origin, w)
        if (this.spans[i] > 1 && w > 0 && /^(upper|fore)/.test(joint.name)) this.arm[i] = 1
      }
      va.toArray(this.rest, 3 * i)
    }

    // Project the tattoo in rest-pose chest coordinates. Because the UV/mask
    // belong to each skin vertex, the lettering follows the chest curvature
    // and deformation instead of floating as a separate decal. In this rig
    // the avatar faces +z, so its anatomical left chest is the +x side
    // (screen-right in a front view) and u grows with +x, never mirrored.
    this.tattoo = new Float32Array(this.spans.length * 3)
    this.shorts = new Float32Array(this.spans.length * 3)
    this.femaleNippleBumpSmooth = new Float32Array(this.spans.length)
    const female = h.rig.endsWith('-female')
    // Very short grey gym shorts. The female pair is a tight training short
    // that follows the body closely; the male pair opens a little more at
    // the leg. Both hems sit around mid-thigh, well above the knee, and the
    // waistband stays at the hip rather than covering the abdomen.
    const shortsTop = female ? 1.032 : 1.108
    const shortsHem = female ? 0.762 : 0.802
    // Keep the lettering a little smaller than the first pass. The
    // female mark also sits slightly closer to the sternum, on the flatter
    // part of the left chest, so the final P does not fade around the curve.
    const centerX = female ? 0.064 : 0.082
    const centerY = female ? 1.325 : 1.39
    const width = female ? 0.102 : 0.116
    const height = width * 160 / 512
    const cachedArmpit = Skin.armpitCache.get(h.rig)
    const cachedFemaleNipple = female ? Skin.femaleNippleCache.get(h.rig) : undefined
    const femaleNippleVertices: number[] = []
    const femaleNippleStrength: number[] = []
    const armpitVertices: number[] = []
    const armpitStrength: number[] = []
    const armpitUpper: number[] = []
    const armpitLift: number[] = []
    for (let i = 0, c = 0; i < this.spans.length; i++) {
      let chest = 0
      let lower = 0
      let arm = 0
      let upperLeft = 0
      let upperRight = 0
      let torso = 0
      let distal = 0
      for (let j = 0; j < this.spans[i]; j++, c++) {
        const name = names[this.bones[c]]
        const weight = this.bind[4 * c + 3]
        if (name === 'chest' || name === 'spine') chest += weight
        if (name === 'pelvis' || name === 'thighL' || name === 'thighR') lower += weight
        if (/^(upper|fore|grip)/.test(name)) arm += weight
        if (name === 'upperL' || name === 'upperSideL') upperLeft += weight
        if (name === 'upperR' || name === 'upperSideR') upperRight += weight
        if (name === 'chest' || name === 'spine' || name === 'pelvis' || name.startsWith('ribs')) torso += weight
        if (/^(fore|grip)/.test(name)) distal += weight
      }
      const x = this.rest[3 * i]
      const y = this.rest[3 * i + 1]
      const z = this.rest[3 * i + 2]
      const u = 0.5 + (x - centerX) / width
      const v = 0.5 + (y - centerY) / height
      const inside =
        chest > (female ? 0.03 : 0.15) && z > (female ? 0.025 : 0.06) && u > -0.08 && u < 1.08 && v > -0.12 && v < 1.12
      this.tattoo[3 * i] = u
      this.tattoo[3 * i + 1] = v
      this.tattoo[3 * i + 2] = inside ? 1 : 0

      const inShorts = lower > 0.28 && arm < 0.2 && y >= shortsHem && y <= shortsTop
      const down = Math.min(1, Math.max(0, (shortsTop - y) / (shortsTop - shortsHem)))
      let shade = 0
      if (y > shortsTop - 0.038) shade = 1 // waistband
      else if (y < shortsHem + 0.028) shade = 0.82 // leg hem
      else if (Math.abs(x) > (female ? 0.158 : 0.19) && Math.abs(z) < 0.028) shade = 0.38 // side seam
      this.shorts[3 * i] = inShorts ? 1 : 0
      this.shorts[3 * i + 1] = shade
      this.shorts[3 * i + 2] = female ? 0.0055 + down * 0.0015 : 0.008 + down * 0.008

      if (female) this.femaleNippleBumpSmooth[i] = femaleNippleBumpMask(x, y, z)
      if (female && !cachedFemaleNipple) {
        const strength = femaleNippleMask(x, y, z)
        if (strength > 0.01) {
          femaleNippleVertices.push(i)
          femaleNippleStrength.push(strength)
        }
      }

      // Rest-pose axilla mask. Coordinates are measured from the shoulder
      // pivot and scaled to the male reference height. The strongest region
      // is the posterior/lateral lat-serratus transition below the deltoid;
      // the front chest fades out so the pectoral volume and tattoo remain.
      const side = x < 0 ? -1 : 1
      const upperJoint = this.joints[side < 0 ? this.upperJoints[0] : this.upperJoints[1]]
      const pivot = upperJoint?.pivot
      if (!cachedArmpit && pivot) {
        const dx = (Math.abs(x) - Math.abs(pivot.x)) / this.bodyScale
        const dy = (y - pivot.y) / this.bodyScale
        const dz = (z - pivot.z) / this.bodyScale
        const lateral = band(dx, -0.085, -0.04, 0.035, 0.09)
        const vertical = band(dy, -0.42, -0.3, -0.18, 0.05)
        // Posterior/lateral axilla is the deforming region. Fade strongly
        // across the front pectoral so its volume and the FFP tattoo, which
        // sits on the front chest, are not pulled sideways.
        let depth = 1 - 0.86 * smoothstep(0.02, 0.13, dz)
        if (z > 0.032 * this.bodyScale && Math.abs(x) < 0.175 * this.bodyScale) depth *= 0.05
        const upper = side < 0 ? upperLeft : upperRight
        const transition = clamp01(upper + torso - distal * 1.6)
        const strength = lateral * vertical * depth * transition
        if (strength > 0.015) {
          armpitVertices.push(i)
          armpitStrength.push(strength)
          armpitUpper.push(clamp01(upper))
          // Lower lat/serratus vertices also travel a little upward, making
          // a diagonal stretch instead of a pinched horizontal dent.
          armpitLift.push(band(dy, -0.45, -0.32, -0.13, -0.035))
        }
      }
    }
    // The armpit mask is smoothed over the mesh below, once triangles exist.

    const source = rig.array('indices', Uint16Array)
    const faces = clip.array('faces', Uint16Array)
    const used = new Set(faces)
    const order: number[] = []
    for (let f = 0; f < source.length / 3; f++) if (!used.has(f)) order.push(f)
    order.push(...faces)
    this.indices = new Uint16Array(source.length)
    order.forEach((f, i) => this.indices.set(source.subarray(3 * f, 3 * f + 3), 3 * i))
    this.triangles = this.indices.map((i) => this.weld[i])

    const armpitMask = cachedArmpit ?? (() => {
      // Smooth the corrective mask along the skin. A purely spatial mask has
      // a visible step where it ends at the deltoid/lat boundary; spreading it
      // over neighbouring triangles turns that step into a gradual anatomical
      // transition. Upper-arm weight and lift are smoothed with it.
      const maskStrength = new Float32Array(this.spans.length)
      const maskUpper = new Float32Array(this.spans.length)
      const maskLift = new Float32Array(this.spans.length)
      armpitVertices.forEach((vertex, index) => {
        maskStrength[vertex] = armpitStrength[index]
        maskUpper[vertex] = armpitUpper[index]
        maskLift[vertex] = armpitLift[index]
      })
      const neighbours: number[][] = Array.from({ length: this.spans.length }, () => [])
      for (let i = 0; i < this.triangles.length; i += 3) {
        const a = this.triangles[i]
        const b = this.triangles[i + 1]
        const c = this.triangles[i + 2]
        neighbours[a].push(b, c)
        neighbours[b].push(a, c)
        neighbours[c].push(a, b)
      }
      for (let iteration = 0; iteration < 3; iteration++) {
        const nextStrength = new Float32Array(maskStrength)
        const nextUpper = new Float32Array(maskUpper)
        const nextLift = new Float32Array(maskLift)
        for (let vertex = 0; vertex < neighbours.length; vertex++) {
          if (!maskStrength[vertex] && !neighbours[vertex].some((near) => maskStrength[near] > 0)) continue
          let strength = maskStrength[vertex]
          let upper = maskUpper[vertex]
          let lift = maskLift[vertex]
          for (const near of neighbours[vertex]) {
            strength += maskStrength[near]
            upper += maskUpper[near]
            lift += maskLift[near]
          }
          const count = neighbours[vertex].length + 1
          nextStrength[vertex] = maskStrength[vertex] * 0.55 + (strength / count) * 0.45
          nextUpper[vertex] = maskUpper[vertex] * 0.55 + (upper / count) * 0.45
          nextLift[vertex] = maskLift[vertex] * 0.55 + (lift / count) * 0.45
        }
        maskStrength.set(nextStrength)
        maskUpper.set(nextUpper)
        maskLift.set(nextLift)
      }
      const smoothedVertices: number[] = []
      const smoothedStrength: number[] = []
      const smoothedUpper: number[] = []
      const smoothedLift: number[] = []
      const smoothedSide: number[] = []
      for (let vertex = 0; vertex < maskStrength.length; vertex++) {
        const strength = Math.pow(maskStrength[vertex], 1.18)
        if (strength <= 0.01) continue
        smoothedVertices.push(vertex)
        smoothedStrength.push(strength)
        smoothedUpper.push(clamp01(maskUpper[vertex]))
        smoothedLift.push(clamp01(maskLift[vertex]))
        smoothedSide.push(this.rest[3 * vertex] < 0 ? -1 : 1)
      }
      return {
        vertices: new Uint32Array(smoothedVertices),
        strength: new Float32Array(smoothedStrength),
        upper: new Float32Array(smoothedUpper),
        lift: new Float32Array(smoothedLift),
        side: new Int8Array(smoothedSide),
      }
    })()
    if (!cachedArmpit) Skin.armpitCache.set(h.rig, armpitMask)
    this.armpitVertices = armpitMask.vertices
    this.armpitStrength = armpitMask.strength
    this.armpitUpper = armpitMask.upper
    this.armpitLift = armpitMask.lift
    this.armpitSide = armpitMask.side
    const femaleNippleMaskData = cachedFemaleNipple ?? (() => {
      // Relax the masked apex vertices toward their mesh neighbours in the
      // rest pose. This removes the cone's normal break (the visible
      // "point") instead of merely pushing the tip in, which left a ring.
      const smoothed = new Float32Array(this.rest)
      const neighbours = new Map<number, number[]>()
      const masked = new Set(femaleNippleVertices)
      for (let i = 0; i < this.triangles.length; i += 3) {
        const a = this.triangles[i]
        const b = this.triangles[i + 1]
        const c = this.triangles[i + 2]
        for (const [vertex, near] of [[a, b], [a, c], [b, a], [b, c], [c, a], [c, b]] as const) {
          if (!masked.has(vertex)) continue
          const list = neighbours.get(vertex) ?? []
          list.push(near)
          neighbours.set(vertex, list)
        }
      }
      // Taubin smoothing: alternating positive/negative relaxation rounds
      // the apex normals without the volume loss plain Laplacian smoothing
      // causes, which would shrink the breast and leave a ring.
      for (let iteration = 0; iteration < FEMALE_NIPPLE_CORRECTION.smoothingIterations; iteration++) {
        for (const factor of [FEMALE_NIPPLE_CORRECTION.smoothingLambda, FEMALE_NIPPLE_CORRECTION.smoothingMu]) {
          const next = new Float32Array(smoothed)
          femaleNippleVertices.forEach((vertex, index) => {
            const near = neighbours.get(vertex) ?? []
            if (!near.length) return
            const amount = factor * femaleNippleStrength[index]
            for (let axis = 0; axis < 3; axis++) {
              const average = near.reduce((sum, other) => sum + smoothed[3 * other + axis], 0) / near.length
              next[3 * vertex + axis] = smoothed[3 * vertex + axis]
                + amount * (average - smoothed[3 * vertex + axis])
            }
          })
          smoothed.set(next)
        }
      }
      const delta = new Float32Array(femaleNippleVertices.length * 3)
      femaleNippleVertices.forEach((vertex, index) => {
        for (let axis = 0; axis < 3; axis++) {
          delta[3 * index + axis] = smoothed[3 * vertex + axis] - this.rest[3 * vertex + axis]
        }
        delta[3 * index + 2] -= FEMALE_NIPPLE_CORRECTION.depth * femaleNippleStrength[index]
      })
      return {
        vertices: new Uint32Array(femaleNippleVertices),
        strength: new Float32Array(femaleNippleStrength),
        delta,
      }
    })()
    if (female && !cachedFemaleNipple) Skin.femaleNippleCache.set(h.rig, femaleNippleMaskData)
    this.femaleNippleVertices = femaleNippleMaskData.vertices
    this.femaleNippleDelta = femaleNippleMaskData.delta
  }

  /** Forms this clip can show besides "good". */
  get modes() {
    const { paths, offsets, timings } = this.clip.header
    return [...new Set([...Object.keys(paths), ...(offsets ?? []), ...Object.keys(timings ?? {})])].filter((m) => m !== 'good')
  }

  /** A "tempo" mistake without its own timing is the good form at double speed. */
  get rushes() {
    return this.paths.has('tempo') && !this.timings.has('tempo')
  }

  pose(frame: number, weights: Weights = { good: 1 }) {
    const { joints, now, ends } = this
    const n = joints.length
    now.fill(0)
    ends.fill(0)
    this.bar.set(0, 0, 0)
    let total = 0
    for (const [mode, weight] of Object.entries(weights)) {
      if (!(weight > 0)) continue
      const path = this.paths.get(mode) ?? this.paths.get('good')!
      const x = this.depthAt(mode, frame, weights) * (path.keys - 1)
      const key = Math.min(Math.floor(x), path.keys - 2)
      const t = x - key
      for (let i = 0; i < n; i++) {
        const a = 12 * (n * key + i)
        const b = a + 12 * n
        const k = 12 * i
        const pivot = joints[i].pivot
        if (pivot && total === 0) {
          blend(path.samples, a, path.samples, b, t, pivot, now, k)
        } else if (pivot) {
          blend(path.samples, a, path.samples, b, t, pivot, scratch, 0)
          blend(now, k, scratch, 0, weight / (total + weight), pivot, now, k)
        } else {
          for (let c = 0; c < 12; c++) {
            now[k + c] += weight * (path.samples[a + c] + t * (path.samples[b + c] - path.samples[a + c]))
          }
        }
      }
      total += weight
      if (path.bar) {
        va.fromArray(path.bar, 3 * key).lerp(vb.fromArray(path.bar, 3 * key + 3), t)
        this.bar.addScaledVector(va, weight)
      }
      if (path.parts) {
        const start = ends.length * key
        for (let c = 0; c < ends.length; c++) {
          const a = path.parts[start + c]
          ends[c] += weight * (a + t * (path.parts[start + ends.length + c] - a))
        }
      }
      const ramp = this.ramps.get(mode)
      if (ramp) {
        const size = 12 * n
        const progress = weight * (ramp.length / size - 1)
        const step = Math.min(Math.floor(progress), ramp.length / size - 2)
        for (let c = 0; c < size; c++) {
          const a = ramp[step * size + c]
          now[c] += a + (progress - step) * (ramp[(step + 1) * size + c] - a)
        }
      }
    }
    this.bend()
    this.shade()
  }

  /** Where a hand holds its dumbbell. */
  hold(joint: number, position: Vector3, turn: Quaternion) {
    const k = 12 * joint
    position.set(this.now[k + 3], this.now[k + 7], this.now[k + 11])
    rotation(this.now, k, turn)
  }

  private depthAt(mode: string, frame: number, weights: Weights) {
    const value = (this.timings.get(mode) ?? this.depth)[frame]
    // Lift the bar clear of the head before it changes sides.
    const amount = weights[this.clip.header.overheadSwitch ?? ''] ?? 0
    if (amount <= 0 || amount >= 1) return value
    const t = Math.min(1, Math.min(amount, 1 - amount) / 0.29)
    return value * (1 - t * t * (3 - 2 * t))
  }

  private bend() {
    const { joints, now, real, dual, spans, bones, bind, arm, rest, points } = this
    for (let i = 0; i < joints.length; i++) {
      const k = 12 * i
      rotation(now, k, qa).multiply(qb.copy(joints[i].rest).conjugate())
      va.set(now[k + 3], now[k + 7], now[k + 11]).sub(vb.copy(joints[i].origin).applyQuaternion(qa))
      qa.toArray(real, 4 * i)
      qb.set(va.x / 2, va.y / 2, va.z / 2, 0).multiply(qa).toArray(dual, 4 * i)
    }
    for (let i = 0, c = 0; i < spans.length; i++) {
      const end = c + spans[i]
      let x = 0
      let y = 0
      let z = 0
      if (arm[i]) {
        // Dual quaternions keep the shoulder and elbow round.
        let rx = 0, ry = 0, rz = 0, rw = 0, dx = 0, dy = 0, dz = 0, dw = 0
        for (; c < end; c++) {
          const b = 4 * bones[c]
          let w = bind[4 * c + 3]
          if (rx * real[b] + ry * real[b + 1] + rz * real[b + 2] + rw * real[b + 3] < 0) w = -w
          rx += w * real[b]
          ry += w * real[b + 1]
          rz += w * real[b + 2]
          rw += w * real[b + 3]
          dx += w * dual[b]
          dy += w * dual[b + 1]
          dz += w * dual[b + 2]
          dw += w * dual[b + 3]
        }
        const length = Math.hypot(rx, ry, rz, rw) || 1
        qa.set(rx / length, ry / length, rz / length, rw / length)
        va.fromArray(rest, 3 * i).applyQuaternion(qa)
        qb.set(dx / length, dy / length, dz / length, dw / length).multiply(qa.conjugate())
        x = va.x + 2 * qb.x
        y = va.y + 2 * qb.y
        z = va.z + 2 * qb.z
      } else {
        for (; c < end; c++) {
          const k = 12 * bones[c]
          const bx = bind[4 * c]
          const by = bind[4 * c + 1]
          const bz = bind[4 * c + 2]
          const w = bind[4 * c + 3]
          x += now[k] * bx + now[k + 1] * by + now[k + 2] * bz + now[k + 3] * w
          y += now[k + 4] * bx + now[k + 5] * by + now[k + 6] * bz + now[k + 7] * w
          z += now[k + 8] * bx + now[k + 9] * by + now[k + 10] * bz + now[k + 11] * w
        }
      }
      points[3 * i] = x
      points[3 * i + 1] = y
      points[3 * i + 2] = z
    }
    this.correctArmpits()
    this.correctFemaleNipples()
  }

  private correctFemaleNipples() {
    const { now, points, femaleNippleVertices, femaleNippleDelta } = this
    if (this.torsoJoint < 0 || !femaleNippleVertices.length) return
    const k = 12 * this.torsoJoint
    const r00 = now[k], r01 = now[k + 1], r02 = now[k + 2]
    const r10 = now[k + 4], r11 = now[k + 5], r12 = now[k + 6]
    const r20 = now[k + 8], r21 = now[k + 9], r22 = now[k + 10]

    for (let n = 0; n < femaleNippleVertices.length; n++) {
      const i = 3 * femaleNippleVertices[n]
      const dx = femaleNippleDelta[3 * n]
      const dy = femaleNippleDelta[3 * n + 1]
      const dz = femaleNippleDelta[3 * n + 2]
      points[i] += r00 * dx + r01 * dy + r02 * dz
      points[i + 1] += r10 * dx + r11 * dy + r12 * dz
      points[i + 2] += r20 * dx + r21 * dy + r22 * dz
    }
  }

  private correctArmpits() {
    const { joints, now, points, rest, armpitVertices, armpitStrength, armpitUpper, armpitLift, armpitSide } = this
    if (this.torsoJoint < 0 || !armpitVertices.length) return
    const k = 12 * this.torsoJoint
    const r00 = now[k], r01 = now[k + 1], r02 = now[k + 2], tx = now[k + 3]
    const r10 = now[k + 4], r11 = now[k + 5], r12 = now[k + 6], ty = now[k + 7]
    const r20 = now[k + 8], r21 = now[k + 9], r22 = now[k + 10], tz = now[k + 11]

    const torsoFactor = armpitTorsoFactor(r11 / (Math.hypot(r01, r11, r21) || 1))
    if (!torsoFactor) return

    const elevation = [0, 0]
    for (let sideIndex = 0; sideIndex < 2; sideIndex++) {
      const upper = this.upperJoints[sideIndex]
      const elbow = this.elbowJoints[sideIndex]
      const shoulderPivot = joints[upper]?.pivot
      const elbowPivot = joints[elbow]?.pivot
      if (upper < 0 || elbow < 0 || !shoulderPivot || !elbowPivot) continue
      apply(now, 12 * upper, shoulderPivot, va)
      apply(now, 12 * upper, elbowPivot, vb).sub(va)
      // Upper-arm direction in torso-local coordinates: about -1 with the
      // arm hanging, 0 at shoulder height and +1 overhead. Torso uprightness
      // is applied separately above so a reclined press, whose humerus can
      // also point partly toward the head locally, is not mistaken for a
      // standing/seated overhead pose.
      const localY = r01 * vb.x + r11 * vb.y + r21 * vb.z
      const length = vb.length() || 1
      elevation[sideIndex] = torsoFactor * armpitElevationFactor(localY / length)
    }
    if (!elevation[0] && !elevation[1]) return

    for (let n = 0; n < armpitVertices.length; n++) {
      const side = armpitSide[n]
      const amount = armpitStrength[n] * elevation[side < 0 ? 0 : 1]
      if (amount <= 0) continue
      const i = 3 * armpitVertices[n]
      const dx = points[i] - tx
      const dy = points[i + 1] - ty
      const dz = points[i + 2] - tz
      let localX = r00 * dx + r10 * dy + r20 * dz
      let localY = r01 * dx + r11 * dy + r21 * dz
      let localZ = r02 * dx + r12 * dy + r22 * dz
      const pivot = joints[side < 0 ? this.upperJoints[0] : this.upperJoints[1]].pivot!
      // Blend the part of the deformation that followed the humerus back
      // toward its ribcage anchor. This is the runtime equivalent of
      // reducing the upper-arm skin weight only in the axilla and only as
      // the arm rises; it preserves the sculpted surface better than a
      // uniform inward push, which pinches the arm into a narrow neck.
      const blend = amount * armpitUpper[n] * ARMPIT_CORRECTION.torsoBlend
      localX += (rest[i] - localX) * blend
      localY += (rest[i + 1] - localY) * blend
      localZ += (rest[i + 2] - localZ) * blend
      localX -= side * ARMPIT_CORRECTION.inward * this.bodyScale * amount
      localY += ARMPIT_CORRECTION.lift * this.bodyScale * amount * armpitLift[n]
      localZ += (pivot.z - localZ) * ARMPIT_CORRECTION.depth * amount
      points[i] = r00 * localX + r01 * localY + r02 * localZ + tx
      points[i + 1] = r10 * localX + r11 * localY + r12 * localZ + ty
      points[i + 2] = r20 * localX + r21 * localY + r22 * localZ + tz
    }
  }

  private shade() {
    const { points: p, normals: n, triangles } = this
    n.fill(0)
    for (let i = 0; i < triangles.length; i += 3) {
      const a = 3 * triangles[i]
      const b = 3 * triangles[i + 1]
      const c = 3 * triangles[i + 2]
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2]
      const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]
      const x = uy * vz - uz * vy
      const y = uz * vx - ux * vz
      const z = ux * vy - uy * vx
      for (const k of [a, b, c]) {
        n[k] += x
        n[k + 1] += y
        n[k + 2] += z
      }
    }
    for (let i = 0; i < n.length; i += 3) {
      const length = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1
      n[i] /= length
      n[i + 1] /= length
      n[i + 2] /= length
    }
  }
}

const scratch = new Float64Array(12)
