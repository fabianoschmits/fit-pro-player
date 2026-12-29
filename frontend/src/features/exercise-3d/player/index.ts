/* Adapted from talktofit-3d-exercises by Mustafa Cihat Aykaş, commit 80680b74a694138bb78b3e05ccd2ad7b6cb7c073.
 * Licensed under the MIT License; see THIRD_PARTY_LICENSES.md. Fit Pro Player execution patches are
 * documented in ../README.md. */
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Library, type Asset, type Framing, type Header, type Sex } from './asset'
import { GYM_SHORTS } from './shorts'
import { Skin, type Weights } from './skin'

export { Library, readClip } from './asset'
export type { ClipHeader, Framing, Header, RigHeader, Sex } from './asset'
export { Skin } from './skin'
export type { Weights } from './skin'

export interface Mistake {
  /** The form to show, for example "tempo". */
  id: string
  /** The part of the body to look at, for example "elbow". */
  region: string
}

export interface PlayerOptions {
  /** Address of the data folder. */
  data: string
  /** Same-origin subset tried when the primary data base fails. */
  dataFallback?: string | string[]
  background?: THREE.ColorRepresentation | null
  /** Black lettering projected onto the avatar's left chest. */
  tattoo?: string
  /** Gentle automatic camera orbit while manual rotation is locked. */
  autoOrbit?: boolean
  /** Fixed home camera: no rotate, zoom or pan controls at all. */
  fixedCamera?: boolean
  /** Cap device-pixel ratio for small list/preview canvases. */
  pixelRatio?: number
  onFrame?: (frame: number) => void
  /** The browser dropped the WebGL context (not a deliberate dispose). */
  onContextLost?: () => void
  /** A click on the body: 1 is the first muscle, 0 is none. */
  onMuscle?: (muscle: number) => void
}

const FOV = 6
const TEXTURE_TIMEOUT_MS = 7000
function withTextureTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Texture timed out: ${label}`)), TEXTURE_TIMEOUT_MS)
    }),
  ]).finally(() => clearTimeout(timer))
}
const STEEL = [0xd4dcde, 0xbac1c2]
const AVATAR_WHITE = 0xf2f5f7
const EQUIPMENT_TEAL = 0x0f766e
const ease = (t: number) => t * t * (3 - 2 * t)
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches

interface View {
  target: THREE.Vector3
  /** From the target to the camera, one unit long. */
  from: THREE.Vector3
  distance: number
}

interface Loaded {
  skin: Skin
  group: THREE.Group
  body: THREE.BufferGeometry
  shorts: THREE.BufferGeometry
  shortsVertices: Uint32Array
  props: [joint: number | null, object: THREE.Object3D][]
  parts: THREE.Mesh[]
}

/** Plays one exercise at a time in a canvas. */
export class ExercisePlayer {
  readonly library: Library
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200)
  private readonly controls: OrbitControls
  private readonly size: ResizeObserver
  private readonly skins = new Map<Sex, Promise<THREE.Texture>>()
  private tattooTexture: Promise<THREE.Texture | null> | null = null
  private loaded: Loaded | null = null
  private request: AbortController | null = null
  private raf = 0
  private last = 0
  private clock = 0
  private running = true
  private weights: Weights = { good: 1 }
  private change: { from: Weights; to: string; time: number } | null = null
  private move: { from: View; to: View; time: number } | null = null
  private home: View | null = null
  private rotationLocked = true
  private autoOrbitEnabled = false
  private orbitBase = 0
  private orbitTime = 0
  private disposed = false
  private down = [0, 0]
  private readonly onPointerDown = (e: PointerEvent) => (this.down = [e.clientX, e.clientY])
  private readonly onPointerUp = (e: PointerEvent) => {
    if (Math.hypot(e.clientX - this.down[0], e.clientY - this.down[1]) < 5) this.pick(e)
  }
  private readonly onContextLost = (event: Event) => {
    event.preventDefault()
    if (!this.disposed) this.options.onContextLost?.()
  }
  private mistake: Mistake | null = null
  private wrong = false
  speed = 1

  constructor(
    readonly canvas: HTMLCanvasElement,
    private readonly options: PlayerOptions,
  ) {
    this.library = new Library(options.data.replace(/\/$/, ''), [options.dataFallback ?? []].flat().map(base => base.replace(/\/$/, '')))
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
    this.renderer.setPixelRatio(Math.min(options.pixelRatio ?? 2, devicePixelRatio))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 0.92
    this.setColors(options.background ?? 0x000000)
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x2b333b, 1.15))
    for (const [strength, ...at] of [[1.65, -2.5, 5, 3.5], [0.75, 2, 2, -3], [0.42, 1, 0, 2]]) {
      const light = new THREE.DirectionalLight(0xffffff, strength)
      light.position.set(at[0], at[1], at[2])
      this.scene.add(light)
    }
    this.autoOrbitEnabled = Boolean(options.autoOrbit)
    this.controls = new OrbitControls(this.camera, canvas)
    this.controls.enablePan = false
    this.controls.enableRotate = !options.fixedCamera
    this.controls.enableZoom = !options.fixedCamera
    this.controls.autoRotate = false
    // Manual rotation starts locked. Keeping touch-action at pan-y means a
    // drag over the animation still scrolls the execution page normally.
    this.controls.enabled = false
    canvas.style.touchAction = 'pan-y'
    this.controls.addEventListener('start', () => {
      this.move = null
    })
    this.controls.addEventListener('change', () => this.wake())
    this.size = new ResizeObserver(() => this.resize())
    this.size.observe(canvas)
    canvas.addEventListener('pointerdown', this.onPointerDown)
    canvas.addEventListener('pointerup', this.onPointerUp)
    canvas.addEventListener('webglcontextlost', this.onContextLost)
  }

  get playing() {
    return this.running
  }

  get frame() {
    return Math.floor(this.clock)
  }

  get frames() {
    return this.loaded?.skin.frames ?? 0
  }

  get fps() {
    return this.loaded?.skin.clip.header.fps ?? 30
  }

  async load(id: string, sex: Sex) {
    if (this.disposed) throw new Error('Player disposed')
    this.running = true
    this.request?.abort()
    const request = (this.request = new AbortController())
    const clip = await this.library.clip(id, sex, request.signal)
    const { rig, prop, stationary } = clip.header
    const [bones, moving, fixed, texture, tattoo] = await Promise.all([
      this.library.rig(rig),
      prop ? this.library.equipment(prop) : null,
      stationary ? this.library.equipment(stationary) : null,
      this.texture(sex),
      this.tattoo(),
    ])
    if (request.signal.aborted) return false
    const skin = new Skin(clip, bones)
    this.clear()

    const group = new THREE.Group()
    const body = new THREE.BufferGeometry()
    const count = skin.weld.length
    for (const [name, size] of [['position', 3], ['normal', 3]] as const) {
      body.setAttribute(name, new THREE.BufferAttribute(new Float32Array(count * size), size))
    }
    body.setAttribute('uv', new THREE.BufferAttribute(bones.array('uv', Uint16Array), 2, true))
    const tattooData = new Float32Array(count * 3)
    skin.weld.forEach((id, i) => tattooData.set(skin.tattoo.subarray(3 * id, 3 * id + 3), 3 * i))
    body.setAttribute('tattoo', new THREE.BufferAttribute(tattooData, 3))
    const femaleNippleSmooth = new Float32Array(count)
    skin.weld.forEach((id, i) => { femaleNippleSmooth[i] = skin.femaleNippleBumpSmooth[id] })
    body.setAttribute('femaleNippleSmooth', new THREE.BufferAttribute(femaleNippleSmooth, 1))
    body.setIndex(new THREE.BufferAttribute(skin.indices, 1))
    const figure = new THREE.Mesh(body, this.skinMaterial(texture, tattoo))
    figure.frustumCulled = false
    group.add(figure)
    const shorts = shortsMesh(skin, sex)
    group.add(shorts.mesh)

    if (fixed) group.add(equipment(fixed))
    const props: Loaded['props'] = []
    if (moving) {
      const mesh = equipment(moving)
      const joints = skin.propJoints.length ? skin.propJoints : [null]
      joints.forEach((joint, i) => props.push([joint, i ? mesh.clone() : mesh]))
      group.add(...props.map(([, object]) => object))
    }
    const parts: THREE.Mesh[] = []
    for (const part of clip.header.parts ?? []) {
      const mesh = primitive(part)
      group.add(mesh)
      if (part.length === 4) parts.push(mesh)
      else stretch(mesh, part, 4)
    }
    // No floor tint: the stage must remain the project's exact #000000 black.
    this.scene.add(group)
    this.loaded = { skin, group, body, shorts: shorts.geometry, shortsVertices: shorts.vertices, props, parts }

    this.clock = 0
    this.last = 0
    this.weights = { good: 1 }
    this.change = this.move = this.mistake = null
    this.wrong = false
    this.home = this.view(clip.header.camera)
    this.rotationLocked = true
    this.controls.enabled = false
    this.controls.autoRotate = false
    this.canvas.style.touchAction = 'pan-y'
    this.look(this.home)
    // The canvas may have been mounted inside an expanding sheet whose first
    // ResizeObserver callback has not run yet. Measure it now so framing is
    // based on the real expanded box, not the renderer's default size.
    this.resize()
    this.orbitBase = this.controls.getAzimuthalAngle()
    this.orbitTime = 0
    this.draw()
    this.wake()
    return true
  }

  play() {
    this.running = true
    this.wake()
  }

  pause() {
    this.running = false
    this.wake()
  }

  seek(frame: number) {
    if (!this.frames) return
    this.clock = ((Math.round(frame) % this.frames) + this.frames) % this.frames
    this.draw()
    this.wake()
  }

  /** Move to a mistake form. `wrong` picks the mistake or the good form. */
  compare(mistake: Mistake | null, wrong = true) {
    if (!this.loaded) return
    const place = mistake?.region !== this.mistake?.region
    this.mistake = mistake
    this.wrong = Boolean(mistake) && wrong
    const to = this.wrong ? mistake!.id : 'good'
    if (still()) {
      this.change = null
      this.weights = { [to]: 1 }
      this.draw()
    } else if (this.weights[to] !== 1) {
      this.change = { from: { ...this.weights }, to, time: 0 }
    } else {
      this.change = null
    }
    if (place) {
      const guide = mistake && this.loaded.skin.clip.header.guides?.[mistake.region]
      const view = guide ? this.view(guide) : this.home
      if (view) this.go(view)
    }
    this.wake()
  }

  resetView() {
    if (!this.home) return
    this.orbitBase = Math.atan2(this.home.from.x, this.home.from.z)
    this.orbitTime = 0
    this.go(this.home)
    this.wake()
  }

  /**
   * Lock or unlock manual rotation. While locked, the gentle automatic orbit
   * may move the camera and page scrolling remains available. Unlocking
   * pauses the orbit for drag/pinch; locking resumes it from the current
   * angle instead of jumping back to the initial view.
   */
  setRotationLocked(locked: boolean) {
    if (locked && !this.rotationLocked) {
      this.orbitBase = this.controls.getAzimuthalAngle()
      this.orbitTime = 0
    }
    this.rotationLocked = locked
    this.controls.enabled = !locked && !this.options.fixedCamera
    this.controls.autoRotate = false
    this.canvas.style.touchAction = locked || this.options.fixedCamera ? 'pan-y' : 'none'
    if (!locked) this.move = null
    this.wake()
  }

  setAutoOrbit(enabled: boolean) {
    this.autoOrbitEnabled = enabled
    this.wake()
  }

  setColors(background: THREE.ColorRepresentation | null) {
    this.scene.background = background === null ? null : new THREE.Color(background)
    this.wake()
  }

  /**
   * Rebind a pooled player to the surface that currently owns it. Sequential
   * exercises on iOS must reuse a small number of WebGL contexts: creating
   * and force-losing a fresh context for every opened exercise eventually
   * leaves later exercises stuck on the loading spinner.
   */
  configure(options: Pick<PlayerOptions, 'autoOrbit' | 'fixedCamera' | 'onFrame' | 'onContextLost'>) {
    if (this.disposed) return
    this.options.autoOrbit = options.autoOrbit
    this.options.fixedCamera = options.fixedCamera
    this.options.onFrame = options.onFrame
    this.options.onContextLost = options.onContextLost
    this.autoOrbitEnabled = Boolean(options.autoOrbit)
    this.rotationLocked = true
    this.controls.enableRotate = !options.fixedCamera
    this.controls.enableZoom = !options.fixedCamera
    this.controls.enabled = false
    this.controls.autoRotate = false
    this.canvas.style.touchAction = 'pan-y'
  }

  /** Clear the loaded exercise while keeping the renderer/context reusable. */
  resetForReuse() {
    if (this.disposed) return
    this.request?.abort()
    this.request = null
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.running = false
    this.last = 0
    this.clock = 0
    this.change = null
    this.move = null
    this.mistake = null
    this.wrong = false
    this.home = null
    this.rotationLocked = true
    this.controls.enabled = false
    this.controls.autoRotate = false
    this.canvas.style.touchAction = 'pan-y'
    this.options.onFrame = undefined
    this.options.onContextLost = undefined
    this.clear()
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    if (this.disposed) return
    this.disposed = true
    this.request?.abort()
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.size.disconnect()
    this.canvas.removeEventListener('pointerdown', this.onPointerDown)
    this.canvas.removeEventListener('pointerup', this.onPointerUp)
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost)
    this.controls.dispose()
    this.clear()
    for (const skin of this.skins.values()) void skin.then((t) => t.dispose())
    void this.tattooTexture?.then((t) => t?.dispose())
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas
    if (!clientWidth || !clientHeight) return
    this.renderer.setSize(clientWidth, clientHeight, false)
    this.camera.aspect = clientWidth / clientHeight
    this.camera.updateProjectionMatrix()
    const header = this.loaded?.skin.clip.header
    if (header) {
      this.home = this.view(header.camera)
      const guide = this.mistake && header.guides?.[this.mistake.region]
      this.move = null
      this.look(guide ? this.view(guide) : this.home)
      if (this.rotationLocked) {
        this.orbitBase = this.controls.getAzimuthalAngle()
        this.orbitTime = 0
      }
    }
    this.wake()
  }

  /**
   * Render once and confirm the avatar/equipment actually produced lit
   * pixels. A dead/lost WebGL context or a camera framed outside the stage
   * otherwise reports "ready" while the user sees a permanent black box.
   */
  hasVisiblePixels() {
    if (!this.loaded || !this.canvas.clientWidth || !this.canvas.clientHeight) return false
    this.draw()
    this.renderer.render(this.scene, this.camera)
    const gl = this.renderer.getContext()
    const width = gl.drawingBufferWidth
    const height = gl.drawingBufferHeight
    if (!width || !height) return false
    const row = new Uint8Array(width * 4)
    const rowStep = Math.max(1, Math.floor(height / 28))
    const columnStep = Math.max(1, Math.floor(width / 72))
    let lit = 0
    for (let y = 0; y < height; y += rowStep) {
      gl.readPixels(0, y, width, 1, gl.RGBA, gl.UNSIGNED_BYTE, row)
      for (let x = 0; x < width; x += columnStep) {
        const offset = x * 4
        if (Math.max(row[offset], row[offset + 1], row[offset + 2]) > 24) lit += 1
      }
    }
    return lit >= 12
  }

  private clear() {
    if (!this.loaded) return
    this.scene.remove(this.loaded.group)
    this.loaded.group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.geometry.dispose()
      for (const material of [object.material].flat() as THREE.Material[]) {
        if (material instanceof THREE.MeshBasicMaterial) material.map?.dispose()
        material.dispose()
      }
    })
    this.loaded = null
  }

  private texture(sex: Sex) {
    let skin = this.skins.get(sex)
    if (!skin) {
      skin = withTextureTimeout<THREE.Texture>(
        new THREE.TextureLoader().loadAsync(this.library.skin(sex)),
        this.library.skin(sex),
      ).then((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        // The rigs count v from the top of the picture.
        texture.flipY = false
        texture.needsUpdate = true
        texture.anisotropy = 4
        return texture
      })
      skin.catch(() => {
        if (this.skins.get(sex) === skin) this.skins.delete(sex)
      })
      this.skins.set(sex, skin)
    }
    return skin
  }

  private tattoo() {
    if (!this.options.tattoo) return Promise.resolve(null)
    if (!this.tattooTexture) {
      const tattoo = withTextureTimeout<THREE.Texture>(
        new THREE.TextureLoader().loadAsync(this.options.tattoo),
        'tattoo',
      )
        .then((texture) => {
          texture.colorSpace = THREE.SRGBColorSpace
          texture.anisotropy = 8
          return texture
        })
        .catch(() => {
          if (this.tattooTexture === tattoo) this.tattooTexture = null
          return null
        })
      this.tattooTexture = tattoo
    }
    return this.tattooTexture
  }

  private skinMaterial(map: THREE.Texture, tattoo: THREE.Texture | null) {
    // Keep the source texture only as subtle relief. Using it as the diffuse map
    // would bring back skin/clothing colours; the execution avatar itself is white,
    // with the lights above preserving muscle volume and movement readability.
    const material = new THREE.MeshStandardMaterial({
      color: AVATAR_WHITE,
      bumpMap: map,
      bumpScale: 0.012,
      roughness: 0.62,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.tattoo_map = { value: tattoo }
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          '#include <common>\nattribute vec3 tattoo;\nvarying vec3 vTattoo;\n'
            + 'attribute float femaleNippleSmooth;\nvarying float vFemaleNippleSmooth;',
        )
        .replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\nvTattoo = tattoo;\nvFemaleNippleSmooth = femaleNippleSmooth;',
        )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vTattoo;\nuniform sampler2D tattoo_map;\n'
            + 'varying float vFemaleNippleSmooth;',
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#ifdef USE_BUMPMAP
            // The source bump relief draws a raised disc at each female
            // breast apex. Fade only that relief out at the apex; muscle
            // relief elsewhere on the body is unchanged.
            normal = perturbNormalArb(
              - vViewPosition,
              normal,
              dHdxy_fwd() * (1.0 - clamp(vFemaleNippleSmooth, 0.0, 1.0)),
              faceDirection
            );
          #endif`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          // Uniform white avatar: no worked-muscle paint/highlight. Only the
          // black FFP tattoo is composited over the body material.
          if (vTattoo.z > 0.001 && all(greaterThanEqual(vTattoo.xy, vec2(0.0))) && all(lessThanEqual(vTattoo.xy, vec2(1.0)))) {
            float ink = smoothstep(0.06, 0.5, texture2D(tattoo_map, vTattoo.xy).a) * clamp(vTattoo.z, 0.0, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0), ink);
          }`,
        )
    }
    material.customProgramCacheKey = () => `fpp-exercise-3d-smooth-female-apex-${tattoo ? 'tattoo' : 'plain'}`
    return material
  }

  private draw() {
    if (!this.loaded) return
    const { skin, body, shorts, shortsVertices, props, parts } = this.loaded
    skin.pose(this.frame, this.weights)
    const position = body.getAttribute('position').array as Float32Array
    const normal = body.getAttribute('normal').array as Float32Array
    for (let i = 0; i < skin.weld.length; i++) {
      const k = 3 * skin.weld[i]
      for (let c = 0; c < 3; c++) {
        position[3 * i + c] = skin.points[k + c]
        normal[3 * i + c] = skin.normals[k + c]
      }
    }
    body.getAttribute('position').needsUpdate = true
    body.getAttribute('normal').needsUpdate = true
    const shortsPosition = shorts.getAttribute('position').array as Float32Array
    const shortsNormal = shorts.getAttribute('normal').array as Float32Array
    shortsVertices.forEach((id, i) => {
      const k = 3 * id
      const offset = skin.shorts[k + 2]
      for (let c = 0; c < 3; c++) {
        shortsPosition[3 * i + c] = skin.points[k + c] + skin.normals[k + c] * offset
        shortsNormal[3 * i + c] = skin.normals[k + c]
      }
    })
    shorts.getAttribute('position').needsUpdate = true
    shorts.getAttribute('normal').needsUpdate = true
    for (const [joint, object] of props) {
      if (joint === null) object.position.copy(skin.bar)
      else skin.hold(joint, object.position, object.quaternion)
    }
    parts.forEach((part, i) => stretch(part, skin.ends, 6 * i))
    this.options.onFrame?.(this.frame)
  }

  private wake() {
    if (this.disposed) return
    this.raf ||= requestAnimationFrame((time) => this.tick(time))
  }

  private tick(time: number) {
    this.raf = 0
    // A tab in the background must not jump ahead when it comes back.
    const dt = Math.min(1 / 12, this.last ? (time - this.last) / 1000 : 0)
    this.last = time
    let stale = false
    if (this.loaded) {
      if (this.change) {
        const change = this.change
        change.time += dt
        const t = Math.min(1, change.time / 0.6)
        this.weights = Object.fromEntries(Object.entries(change.from).map(([k, w]) => [k, w * (1 - ease(t))]))
        this.weights[change.to] = (this.weights[change.to] ?? 0) + ease(t)
        if (t === 1) {
          this.weights = { [change.to]: 1 }
          this.change = null
        }
        stale = true
      }
      if (this.move) {
        const move = this.move
        move.time += dt
        const t = ease(Math.min(1, move.time / 0.44))
        this.look({
          target: move.from.target.clone().lerp(move.to.target, t),
          from: move.from.from.clone().lerp(move.to.from, t).normalize(),
          distance: move.from.distance + (move.to.distance - move.from.distance) * t,
        })
        if (t === 1) this.move = null
      }
      if (this.running) {
        const before = this.frame
        const rush = this.loaded.skin.rushes ? (this.weights.tempo ?? 0) : 0
        this.clock = (this.clock + dt * this.fps * Math.min(2, Math.max(0.25, this.speed || 1)) * (1 + rush)) % this.frames
        stale ||= before !== this.frame
      }
      if (stale) this.draw()
      if (!this.options.fixedCamera && this.autoOrbitEnabled && this.rotationLocked && this.running && !this.move && !still()) {
        // Oscillate about 28 degrees either side of the current base angle
        // over 14 seconds: visibly moving, but the exercise stays readable
        // and never turns its back to the user by default.
        this.orbitTime += dt
        const desired = this.orbitBase + Math.sin((this.orbitTime * Math.PI * 2) / 14) * 0.49
        let delta = desired - this.controls.getAzimuthalAngle()
        delta = Math.atan2(Math.sin(delta), Math.cos(delta))
        if (delta) {
          const offset = this.camera.position.clone().sub(this.controls.target)
          offset.applyAxisAngle(up, delta)
          this.camera.position.copy(this.controls.target).add(offset)
          this.camera.lookAt(this.controls.target)
        }
      }
      if (!this.mistake && !this.move && (this.running || !this.rotationLocked)) this.controls.update(dt)
    }
    this.renderer.render(this.scene, this.camera)
    if (this.loaded && (this.running || this.change || this.move)) this.wake()
    else this.last = 0
  }

  private view({ center, from, height, width }: Framing): View {
    const tall = Math.max(height, width / this.camera.aspect)
    return {
      target: new THREE.Vector3(...center),
      from: new THREE.Vector3(...from).normalize(),
      distance: tall / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))),
    }
  }

  private look({ target, from, distance }: View) {
    this.controls.target.copy(target)
    this.camera.position.copy(target).addScaledVector(from, distance)
    this.camera.lookAt(target)
  }

  private go(to: View) {
    if (still()) return this.look(to)
    const from = this.camera.position.clone().sub(this.controls.target)
    const distance = from.length()
    this.move = { from: { target: this.controls.target.clone(), from: from.normalize(), distance }, to, time: 0 }
  }

  private pick(event: PointerEvent) {
    if (!this.loaded || !this.options.onMuscle) return
    const box = this.canvas.getBoundingClientRect()
    const ray = new THREE.Raycaster()
    ray.setFromCamera(
      new THREE.Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2),
      this.camera,
    )
    const { points, triangles, clip } = this.loaded.skin
    const [a, b, c, hit] = [0, 0, 0, 0].map(() => new THREE.Vector3())
    let nearest = Infinity
    let muscle = 0
    let start = 0
    clip.header.counts.forEach((size, group) => {
      for (let i = start; i < start + size; i += 3) {
        a.fromArray(points, 3 * triangles[i])
        b.fromArray(points, 3 * triangles[i + 1])
        c.fromArray(points, 3 * triangles[i + 2])
        if (!ray.ray.intersectTriangle(a, b, c, false, hit)) continue
        const distance = hit.distanceTo(ray.ray.origin)
        if (distance < nearest) {
          nearest = distance
          muscle = group
        }
      }
      start += size
    })
    this.options.onMuscle(muscle)
  }
}

/**
 * Recolour equipment for the black stage without losing part separation:
 * steel stays light grey, dark parts become graphite, and strongly coloured
 * source parts become a restrained FPP teal. This avoids both invisible black
 * equipment and the original multicolour look.
 */
function equipmentColor(source: number) {
  if (STEEL.includes(source)) return 0xaeb9c2
  const color = new THREE.Color(source)
  const hsl = { h: 0, s: 0, l: 0 }
  color.getHSL(hsl)
  if (hsl.s > 0.42 && hsl.l > 0.14 && hsl.l < 0.86) return EQUIPMENT_TEAL
  const lightness = THREE.MathUtils.clamp(0.2 + hsl.l * 0.52, 0.2, 0.68)
  return new THREE.Color().setHSL(0.58, 0.08, lightness).getHex()
}


/**
 * A deformable clothing shell derived from the body's own pelvis/thigh
 * triangles. It is offset along the posed normals, so the waistband and leg
 * hems move with the avatar instead of looking like paint. The female shell
 * stays tight; the male shell has a little more room at the leg opening.
 */
function shortsMesh(skin: Skin, sex: Sex) {
  const compact = new Map<number, number>()
  const vertices: number[] = []
  const indices: number[] = []
  const vertex = (id: number) => {
    let index = compact.get(id)
    if (index === undefined) {
      index = vertices.length
      compact.set(id, index)
      vertices.push(id)
    }
    return index
  }
  for (let i = 0; i < skin.triangles.length; i += 3) {
    const a = skin.triangles[i]
    const b = skin.triangles[i + 1]
    const c = skin.triangles[i + 2]
    if (skin.shorts[3 * a] > 0.5 && skin.shorts[3 * b] > 0.5 && skin.shorts[3 * c] > 0.5) {
      indices.push(vertex(a), vertex(b), vertex(c))
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vertices.length * 3), 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(vertices.length * 3), 3))
  const colors = new Float32Array(vertices.length * 3)
  const base = new THREE.Color(sex === 'female' ? GYM_SHORTS.female : GYM_SHORTS.male)
  const band = new THREE.Color(GYM_SHORTS.band)
  const color = new THREE.Color()
  vertices.forEach((id, i) => {
    color.copy(base).lerp(band, skin.shorts[3 * id + 1] * GYM_SHORTS.bandStrength)
    colors.set([color.r, color.g, color.b], 3 * i)
  })
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: GYM_SHORTS.roughness,
      metalness: 0,
      side: THREE.DoubleSide,
    }),
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 1
  mesh.name = sex === 'female' ? 'grey-tight-gym-shorts' : 'grey-short-gym-shorts'
  return { mesh, geometry, vertices: new Uint32Array(vertices) }
}

function equipment(asset: Asset<Header>) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(asset.floats('positions'), 3))
  geometry.setAttribute('normal', new THREE.BufferAttribute(asset.floats('normals'), 3))
  geometry.setIndex(new THREE.BufferAttribute(asset.array('indices', Uint16Array), 1))
  let start = 0
  const materials = asset.header.colors.map((color, i) => {
    geometry.addGroup(start, asset.header.counts[i], i)
    start += asset.header.counts[i]
    return new THREE.MeshStandardMaterial({ color: equipmentColor(color), roughness: 0.52, metalness: 0.18, side: THREE.DoubleSide })
  })
  return new THREE.Mesh(geometry, materials)
}

/** Benches, bands and machines are made of cylinders, boxes and balls. */
function primitive([shape, width, depth, color]: number[]) {
  const geometry =
    shape === 0 ? new THREE.CylinderGeometry(0.5, 0.5, 1, 24) : shape === 1 ? new THREE.BoxGeometry() : new THREE.SphereGeometry(0.5, 24, 16)
  const roughness = STEEL.includes(color) ? 0.32 : 0.68
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: equipmentColor(color), roughness, metalness: STEEL.includes(color) ? 0.42 : 0.08 }),
  )
  mesh.scale.set(width, 1, depth)
  return mesh
}

const up = new THREE.Vector3(0, 1, 0)
const head = new THREE.Vector3()
const tail = new THREE.Vector3()

function stretch(mesh: THREE.Mesh, ends: ArrayLike<number>, at: number) {
  tail.set(ends[at], ends[at + 1], ends[at + 2])
  head.set(ends[at + 3], ends[at + 4], ends[at + 5])
  const length = tail.distanceTo(head)
  mesh.visible = length > 0.0001
  if (!mesh.visible) return
  mesh.position.lerpVectors(tail, head, 0.5)
  mesh.scale.y = length
  mesh.quaternion.setFromUnitVectors(up, head.sub(tail).divideScalar(length))
}

