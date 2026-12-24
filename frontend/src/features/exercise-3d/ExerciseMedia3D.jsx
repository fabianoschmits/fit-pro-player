import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { exerciseName } from '../../lib/exercises.js'
import { t } from '../../lib/i18n.js'
import Icon from '../../components/Icon.jsx'
import { EXERCISE_3D_DATA_BASE, exercise3dFor } from './catalog.js'
import { tattooFfp } from './assets/tattoo-ffp.js'
import './exercise-media-3d.css'

// The avatar always reads as a white figure on a continuous black media
// block, regardless of the surrounding app theme.
const AVATAR_BACKGROUND = 0x000000
const LOAD_TIMEOUT_MS = 15000
const preloadedClips = new Set()

// Lists can contain dozens of mapped exercises. Creating a WebGL context for
// every row would exhaust mobile browsers and download clips nobody can see,
// so only near-viewport media may hold one of a small number of player slots.
// Main media preempts thumbnails; queued/off-screen rows stay on the same
// black stage and start when a slot is released by scrolling.
export const EXERCISE_3D_MAX_ACTIVE_PLAYERS = (() => {
  if (typeof window === 'undefined') return 6
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches
  const narrow = Math.min(window.innerWidth || 0, window.innerHeight || 0) < 760
  return coarse || narrow ? 6 : 8
})()

const SLOT_PRIORITY = { execution: 100, media: 80, preview: 60, thumb: 20 }
const activeSlots = new Set()
const waitingSlots = []
let slotSequence = 0

function grantWaitingSlots() {
  waitingSlots.sort((a, b) => b.priority - a.priority || a.sequence - b.sequence)
  while (activeSlots.size < EXERCISE_3D_MAX_ACTIVE_PLAYERS && waitingSlots.length) {
    const token = waitingSlots.shift()
    if (token.cancelled) continue
    token.active = true
    activeSlots.add(token)
    token.onGrant()
  }
}

function requestPlayerSlot(priority, onGrant, onRevoke) {
  const token = {
    priority,
    sequence: slotSequence++,
    active: false,
    cancelled: false,
    onGrant,
    onRevoke,
  }
  if (activeSlots.size < EXERCISE_3D_MAX_ACTIVE_PLAYERS) {
    token.active = true
    activeSlots.add(token)
    onGrant()
  } else {
    const lowest = [...activeSlots].sort((a, b) => a.priority - b.priority || b.sequence - a.sequence)[0]
    if (lowest && priority >= lowest.priority + 40) {
      activeSlots.delete(lowest)
      lowest.active = false
      waitingSlots.push(lowest)
      lowest.onRevoke()
      token.active = true
      activeSlots.add(token)
      onGrant()
    } else {
      waitingSlots.push(token)
    }
  }
  return () => {
    token.cancelled = true
    const waitingIndex = waitingSlots.indexOf(token)
    if (waitingIndex >= 0) waitingSlots.splice(waitingIndex, 1)
    if (token.active) {
      token.active = false
      activeSlots.delete(token)
      grantWaitingSlots()
    }
  }
}

// Parsing several clips at once can starve a phone (and time every player
// out together), so at most three loads run concurrently; the rest wait on
// their black stage holding only a player slot, not CPU.
const MAX_CONCURRENT_LOADS = 3
let activeLoads = 0
const waitingLoads = []
function requestLoadSlot(priority) {
  return new Promise(resolve => {
    const token = { priority, sequence: slotSequence++, resolve, cancelled: false }
    waitingLoads.push(token)
    waitingLoads.sort((a, b) => b.priority - a.priority || a.sequence - b.sequence)
    grantLoadSlots()
  })
}
function grantLoadSlots() {
  while (activeLoads < MAX_CONCURRENT_LOADS && waitingLoads.length) {
    const token = waitingLoads.shift()
    if (token.cancelled) continue
    activeLoads += 1
    let released = false
    token.resolve(() => {
      if (released) return
      released = true
      activeLoads -= 1
      grantLoadSlots()
    })
  }
}

// Limited execution-only warm-up for the next mapped exercise. This fetches
// only that exercise's clip (plus the already lazy player chunk) during idle
// time; it never downloads the wider 3D library.
export function preloadExercise3d(exercise, sex) {
  const entry = exercise3dFor(exercise)
  if (!entry || !['male', 'female'].includes(sex) || typeof fetch !== 'function') return Promise.resolve(false)
  const url = `${EXERCISE_3D_DATA_BASE}/clips/${entry.clipId}-${sex}.bin`
  if (preloadedClips.has(url)) return Promise.resolve(true)
  preloadedClips.add(url)
  return Promise.all([
    import('./player/index.ts'),
    fetch(url, { cache: 'force-cache' }).then(response => {
      if (!response.ok) throw new Error(`${response.status} for ${url}`)
      return response.arrayBuffer()
    }),
  ]).then(() => true).catch(() => {
    preloadedClips.delete(url)
    return false
  })
}

let webglSupport
function webglAvailable() {
  if (!window.WebGLRenderingContext) return false
  if (webglSupport !== undefined) return webglSupport
  try {
    const canvas = document.createElement('canvas')
    const context = window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    webglSupport = Boolean(context)
    // The probe must not consume one of the scarce live contexts.
    context?.getExtension?.('WEBGL_lose_context')?.loseContext()
  } catch {
    webglSupport = false
  }
  return webglSupport
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches))
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!query) return undefined
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener?.('change', update)
    return () => query.removeEventListener?.('change', update)
  }, [])
  return reduced
}

/**
 * mode="execution" is the workout player: gentle auto-orbit plus the discreet
 * rotation-unlock button. Every other context uses mode="fixed": the exercise
 * loops from the clip's fixed home camera, with no orbit, drag, pinch, zoom or
 * rotation control, and pointer events pass through to the surrounding card.
 */
export default function ExerciseMedia3D({
  ex,
  playing = true,
  fallback = null,
  mode = 'fixed',
  variant = 'media',
  decorative = false,
}) {
  const entry = exercise3dFor(ex)
  const execution = mode === 'execution'
  const priority = execution ? SLOT_PRIORITY.execution : (SLOT_PRIORITY[variant] ?? SLOT_PRIORITY.media)
  // Same body selection as the rest of the app: explicit profile sex first,
  // then the body-map preference.
  const sex = useStore(s => (['male', 'female'].includes(s.S.profile?.sex)
    ? s.S.profile.sex
    : s.S.body === 'female' ? 'female' : 'male'))
  const canvasRef = useRef(null)
  const playerRef = useRef(null)
  const rootRef = useRef(null)
  const pointerRef = useRef(null)
  const draggedRef = useRef(false)
  const [status, setStatus] = useState('idle')
  const [nearViewport, setNearViewport] = useState(execution)
  const [visible, setVisible] = useState(execution)
  const [slotGranted, setSlotGranted] = useState(false)
  const [failedKey, setFailedKey] = useState(null)
  const [loadRetry, setLoadRetry] = useState(0)
  const [errorReason, setErrorReason] = useState(null)
  const [canvasGeneration, setCanvasGeneration] = useState(0)
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden)
  const [rotationUnlocked, setRotationUnlocked] = useState(false)
  const reducedMotion = useReducedMotion()
  const loadKey = entry ? `${entry.exerciseId}-${sex}-${mode}-${variant}` : null
  const attemptKey = loadKey ? `${loadKey}-${loadRetry}` : null
  const failed = Boolean(loadKey && failedKey === loadKey)
  const effectivePlaying = Boolean(
    playing
    && visible
    && documentVisible
    && (execution || !reducedMotion),
  )

  useEffect(() => {
    setRotationUnlocked(false)
    draggedRef.current = false
  }, [entry?.exerciseId, sex, execution])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !('IntersectionObserver' in window)) {
      setNearViewport(true)
      setVisible(true)
      return undefined
    }
    const rootMargin = execution || variant === 'media'
      ? '240px'
      : variant === 'preview' ? '120px' : '48px'
    const observer = new IntersectionObserver(([item]) => {
      setNearViewport(item.isIntersecting)
      setVisible(item.intersectionRatio > 0)
    }, { rootMargin, threshold: [0, 0.01] })
    observer.observe(root)
    return () => observer.disconnect()
  }, [execution, variant])

  useEffect(() => {
    const update = () => setDocumentVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    if (!entry || !nearViewport || failed) {
      setSlotGranted(false)
      if (!failed) setStatus(current => current === 'error' ? current : 'idle')
      return undefined
    }
    setStatus(current => current === 'ready' ? current : 'idle')
    return requestPlayerSlot(
      priority,
      () => setSlotGranted(true),
      () => {
        setSlotGranted(false)
        setStatus('idle')
      },
    )
  }, [entry, failed, nearViewport, priority])

  useEffect(() => {
    if (!entry || !slotGranted || failed) return undefined
    let alive = true
    let expired = false
    let player = null
    let timeout = null
    let releaseLoad = null
    // A disposed player force-loses its WebGL context; reusing that canvas
    // for the next player yields a dead context, so each load gets a fresh
    // canvas element.
    setCanvasGeneration(value => value + 1)
    setStatus('loading')
    if (!webglAvailable()) {
      setErrorReason('webgl-unavailable')
      setFailedKey(loadKey)
      setStatus('error')
      return () => { alive = false }
    }
    // three.js and the player stay in a lazy chunk, requested only for a
    // near-viewport mapped exercise that owns a player slot. While loading,
    // the stage stays black; the old sprite is reserved for a real error,
    // timeout or unavailable WebGL, so it never flashes first. The timeout
    // starts only once this load actually runs (see load queue above).
    requestLoadSlot(priority)
      .then(async release => {
        releaseLoad = release
        if (!alive) { release(); return }
        timeout = window.setTimeout(() => {
          expired = true
          if (playerRef.current === player) playerRef.current = null
          player?.dispose()
          release()
          if (alive) {
            setErrorReason('load-timeout')
            setFailedKey(loadKey)
            setStatus('error')
          }
        }, LOAD_TIMEOUT_MS)
        const { ExercisePlayer } = await import('./player/index.ts')
        if (!alive || expired || !canvasRef.current) { release(); return }
        player = new ExercisePlayer(canvasRef.current, {
          data: EXERCISE_3D_DATA_BASE,
          background: AVATAR_BACKGROUND,
          tattoo: tattooFfp,
          autoOrbit: execution,
          fixedCamera: !execution,
          pixelRatio: variant === 'thumb' ? 1 : variant === 'preview' ? 1.25 : 2,
        })
        playerRef.current = player
        // No worked-muscle paint on the avatar: Media's existing muscles
        // button/popup remains the place to inspect worked muscles.
        const loaded = await player.load(entry.clipId, sex)
        if (!alive || expired) {
          player.dispose()
          release()
          return
        }
        if (!loaded) throw new Error('Carregamento substituído.')
        window.clearTimeout(timeout)
        player.setRotationLocked(true)
        setStatus('ready')
        release()
      })
      .catch(error => {
        if (timeout) window.clearTimeout(timeout)
        releaseLoad?.()
        if (!alive || expired) return
        // A load superseded by a remount/queue animation is transient, not a
        // broken clip: retry instead of falling back to the sprite for good.
        if (String(error?.message || '').includes('substituído') && loadRetry < 3) {
          setStatus('idle')
          setLoadRetry(value => value + 1)
          return
        }
        setErrorReason(String(error?.message || error || 'load-error').slice(0, 120))
        setFailedKey(loadKey)
        setStatus('error')
      })
    return () => {
      alive = false
      if (timeout) window.clearTimeout(timeout)
      if (playerRef.current === player) playerRef.current = null
      player?.dispose()
      releaseLoad?.()
    }
  }, [attemptKey, entry, execution, failed, loadKey, loadRetry, priority, sex, slotGranted, variant])

  useEffect(() => {
    const player = playerRef.current
    if (!player || status !== 'ready') return
    effectivePlaying ? player.play() : player.pause()
    player.setAutoOrbit(execution && effectivePlaying && !reducedMotion)
  }, [effectivePlaying, execution, reducedMotion, status])

  useEffect(() => {
    const player = playerRef.current
    if (player && status === 'ready') player.setRotationLocked(!execution || !rotationUnlocked)
  }, [execution, rotationUnlocked, status])

  if (!entry) return fallback

  const onPointerDown = event => {
    if (!execution) return
    pointerRef.current = [event.clientX, event.clientY]
    draggedRef.current = false
  }
  const onPointerUp = event => {
    if (!execution) return
    const start = pointerRef.current
    pointerRef.current = null
    draggedRef.current = Boolean(start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 8)
  }
  const onClick = event => {
    // A drag that rotated the avatar must not also toggle play/pause in Media.
    if (!execution || !draggedRef.current) return
    draggedRef.current = false
    event.preventDefault()
    event.stopPropagation()
  }
  const toggleRotation = event => {
    event.preventDefault()
    event.stopPropagation()
    setRotationUnlocked(value => !value)
  }

  return (
    <div
      ref={rootRef}
      className={`exercise-media-3d is-black-avatar is-${variant}${execution ? ' is-execution' : ' is-fixed-camera'}${rotationUnlocked ? ' is-rotation-unlocked' : ''}`}
      data-exercise-3d={entry.exerciseId}
      data-exercise-3d-clip={entry.clipId}
      data-exercise-3d-sex={sex}
      data-exercise-3d-status={failed ? 'error' : status}
      data-exercise-3d-mode={execution ? 'execution' : 'fixed'}
      data-exercise-3d-camera={execution ? 'auto-orbit' : 'fixed'}
      data-exercise-3d-rotation={execution ? (rotationUnlocked ? 'unlocked' : 'locked') : 'none'}
      data-exercise-3d-shorts={sex === 'female' ? 'grey-tight-short' : 'grey-short'}
      data-exercise-3d-shorts-style="body-shell"
      data-exercise-3d-muscle-highlight="none"
      data-exercise-3d-error={errorReason || undefined}
      data-exercise-3d-playing={effectivePlaying && status === 'ready' ? 'true' : 'false'}
      aria-hidden={decorative || undefined}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClick={onClick}
    >
      <div className="exercise-media-3d-stage">
        {(status === 'loading' || status === 'idle') && !failed && (
          <div
            className="exercise-media-3d-loading"
            role={decorative ? undefined : 'status'}
            aria-label={decorative ? undefined : `${exerciseName(ex)} em 3D`}
            aria-hidden={decorative || undefined}
          >
            <span aria-hidden="true" />
          </div>
        )}
        {failed && <div className="exercise-media-3d-poster">{fallback}</div>}
        <canvas
          key={`${entry.exerciseId}-${sex}-${canvasGeneration}`}
          ref={canvasRef}
          className="exercise-media-3d-canvas"
          role={decorative ? undefined : 'img'}
          aria-hidden={decorative || undefined}
          aria-label={decorative ? undefined : `${exerciseName(ex)} em 3D${execution && rotationUnlocked ? '. Arraste para girar.' : ''}`}
        />
        {execution && status === 'ready' && (
          <button
            type="button"
            className="exercise-media-3d-rotation"
            aria-label={rotationUnlocked ? t('Lock rotation') : t('Unlock rotation')}
            aria-pressed={rotationUnlocked}
            onPointerDown={event => event.stopPropagation()}
            onClick={toggleRotation}
          >
            <Icon name={rotationUnlocked ? 'lock' : 'reset'} />
          </button>
        )}
      </div>
    </div>
  )
}
