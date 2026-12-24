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
const MAX_LOAD_ATTEMPTS = 5
const RECOVERY_DELAYS_MS = [4000, 10000, 20000, 30000]
const preloadedClips = new Set()

// Collapsed rows/cards keep their previous BodyMap/sprite thumbnails and do
// not create WebGL contexts. This component is reserved for principal or
// expanded exercise media (plus workout execution), but several expanded
// surfaces can still coexist behind sheets, so player slots remain bounded.
// The newest principal/expanded media preempts older equal-priority media;
// a revoked surface reacquires a slot when the expanded one closes.
export const EXERCISE_3D_MAX_ACTIVE_PLAYERS = (() => {
  if (typeof window === 'undefined') return 4
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches
  const narrow = Math.min(window.innerWidth || 0, window.innerHeight || 0) < 760
  // iOS can drop WebGL contexts well before the desktop limit when several
  // expanded sheets remain mounted behind the current one. Four principal
  // players are enough for execution plus stacked expanded surfaces and
  // materially reduce context-loss fallbacks on phones.
  return coarse || narrow ? 4 : 6
})()

const SLOT_PRIORITY = { execution: 100, media: 80, preview: 80, thumb: 20 }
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
    if (lowest && (priority > lowest.priority || (priority >= SLOT_PRIORITY.media && priority === lowest.priority))) {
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
// out together), so at most three loads run concurrently. Queued loads are
// cancellable: a collapsed/revoked surface must never keep the expanded
// exercise waiting behind work nobody can see.
const MAX_CONCURRENT_LOADS = 3
let activeLoads = 0
const waitingLoads = []
function requestLoadSlot(priority) {
  const token = { priority, sequence: slotSequence++, cancelled: false, release: null, resolve: null }
  const promise = new Promise(resolve => { token.resolve = resolve })
  waitingLoads.push(token)
  waitingLoads.sort((a, b) => b.priority - a.priority || a.sequence - b.sequence)
  grantLoadSlots()
  return {
    promise,
    cancel() {
      token.cancelled = true
      const waitingIndex = waitingLoads.indexOf(token)
      if (waitingIndex >= 0) waitingLoads.splice(waitingIndex, 1)
      token.release?.()
    },
  }
}
function grantLoadSlots() {
  while (activeLoads < MAX_CONCURRENT_LOADS && waitingLoads.length) {
    const token = waitingLoads.shift()
    if (token.cancelled) continue
    activeLoads += 1
    let released = false
    token.release = () => {
      if (released) return
      released = true
      activeLoads -= 1
      grantLoadSlots()
    }
    token.resolve(token.release)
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
  if (webglSupport) return true
  try {
    const canvas = document.createElement('canvas')
    const context = window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    // Only cache success. A failed probe can simply mean the phone had too
    // many live contexts at that instant; caching false would trap every
    // later expanded exercise on the old sprite for the whole session.
    webglSupport = Boolean(context) || undefined
    // The probe must not consume one of the scarce live contexts.
    context?.getExtension?.('WEBGL_lose_context')?.loseContext()
  } catch {
    webglSupport = undefined
  }
  return Boolean(webglSupport)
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
  const [visible, setVisible] = useState(true)
  const [slotGranted, setSlotGranted] = useState(false)
  const [failedKey, setFailedKey] = useState(null)
  const [loadRetry, setLoadRetry] = useState(0)
  const [recoveryCycle, setRecoveryCycle] = useState(0)
  const attemptsRef = useRef(0)
  const lastRecoveryAtRef = useRef(0)
  const previousVisibleRef = useRef(true)
  const [errorReason, setErrorReason] = useState(null)
  const [canvasGeneration, setCanvasGeneration] = useState(0)
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden)
  const [rotationUnlocked, setRotationUnlocked] = useState(false)
  const reducedMotion = useReducedMotion()
  const loadKey = entry ? `${entry.exerciseId}-${sex}-${mode}-${variant}` : null
  const attemptKey = loadKey ? `${loadKey}-${loadRetry}` : null
  const failed = Boolean(loadKey && failedKey === loadKey)
  // Expanded/principal media is an explicit request to see the exercise
  // executing, matching the previous guide animation. Reduced-motion still
  // disables the execution camera orbit below, but must not freeze the
  // expanded avatar on one frame.
  const effectivePlaying = Boolean(playing && visible && documentVisible)

  useEffect(() => {
    setRotationUnlocked(false)
    draggedRef.current = false
  }, [entry?.exerciseId, sex, execution])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !('IntersectionObserver' in window)) {
      setVisible(true)
      return undefined
    }
    // Visibility only pauses playback. It never gates loading: an expanded
    // exercise inside a sheet/scroll container must start even if the
    // observer's first callback races the sheet's opening animation.
    const observer = new IntersectionObserver(([item]) => {
      setVisible(item.intersectionRatio > 0)
    }, { rootMargin: '240px', threshold: [0, 0.01] })
    observer.observe(root)
    return () => observer.disconnect()
  }, [execution])

  useEffect(() => {
    // The player updates this DOM attribute directly per frame; keeping it
    // out of JSX prevents unrelated parent rerenders (landing clock, sheet
    // state) from resetting the QA frame counter to zero.
    rootRef.current?.setAttribute('data-exercise-3d-frame', '0')
  }, [loadKey])

  useEffect(() => {
    const update = () => setDocumentVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    attemptsRef.current = 0
    setRecoveryCycle(0)
    setFailedKey(current => current === loadKey ? current : null)
  }, [loadKey])

  useEffect(() => {
    if (!failed) return undefined
    let recovered = false
    const recover = () => {
      if (recovered || document.hidden) return
      const now = Date.now()
      if (now - lastRecoveryAtRef.current < 1500) return
      recovered = true
      lastRecoveryAtRef.current = now
      attemptsRef.current = 0
      setErrorReason(null)
      setFailedKey(null)
      setStatus('idle')
      setLoadRetry(value => value + 1)
    }
    const delay = RECOVERY_DELAYS_MS[Math.min(recoveryCycle, RECOVERY_DELAYS_MS.length - 1)]
    const timer = window.setTimeout(() => {
      setRecoveryCycle(value => value + 1)
      recover()
    }, delay)
    window.addEventListener('online', recover)
    window.addEventListener('focus', recover)
    window.addEventListener('pageshow', recover)
    document.addEventListener('visibilitychange', recover)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('online', recover)
      window.removeEventListener('focus', recover)
      window.removeEventListener('pageshow', recover)
      document.removeEventListener('visibilitychange', recover)
    }
  }, [failed, recoveryCycle])

  useEffect(() => {
    const wasVisible = previousVisibleRef.current
    previousVisibleRef.current = visible
    if (!failed || wasVisible || !visible || document.hidden) return
    const now = Date.now()
    if (now - lastRecoveryAtRef.current < 1500) return
    lastRecoveryAtRef.current = now
    attemptsRef.current = 0
    setErrorReason(null)
    setFailedKey(null)
    setStatus('idle')
    setLoadRetry(value => value + 1)
  }, [failed, visible])

  useEffect(() => {
    if (!entry || failed) {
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
  }, [entry, failed, priority])

  useEffect(() => {
    if (!entry || !slotGranted || failed) return undefined
    let alive = true
    let expired = false
    let player = null
    let timeout = null
    let retryTimer = null
    let loadRequest = null
    let releaseLoad = null
    const fail = reason => {
      if (!alive) return
      setErrorReason(String(reason || 'load-error').slice(0, 120))
      setFailedKey(loadKey)
      setStatus('error')
    }
    const scheduleRetry = (reason, allowExpired = false) => {
      if (!alive || (expired && !allowExpired)) return false
      if (attemptsRef.current >= MAX_LOAD_ATTEMPTS) return false
      attemptsRef.current += 1
      const delay = Math.min(4000, 350 * (2 ** (attemptsRef.current - 1)))
      setErrorReason(String(reason || 'load-error').slice(0, 120))
      setStatus('loading')
      retryTimer = window.setTimeout(() => {
        if (alive) setLoadRetry(value => value + 1)
      }, delay)
      return true
    }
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
    // principal/expanded mapped exercise that owns a player slot. While loading,
    // the stage stays black; the old sprite is reserved for a real error,
    // timeout or unavailable WebGL, so it never flashes first. The timeout
    // starts only once this load actually runs (see load queue above).
    loadRequest = requestLoadSlot(priority)
    loadRequest.promise
      .then(async release => {
        releaseLoad = release
        if (!alive) { release(); return }
        timeout = window.setTimeout(() => {
          expired = true
          if (playerRef.current === player) playerRef.current = null
          player?.dispose()
          release()
          if (alive && !scheduleRetry('load-timeout', true)) fail('load-timeout')
        }, LOAD_TIMEOUT_MS)
        const { ExercisePlayer } = await import('./player/index.ts')
        if (!alive || expired || !canvasRef.current) { release(); return }
        player = new ExercisePlayer(canvasRef.current, {
          data: EXERCISE_3D_DATA_BASE,
          background: AVATAR_BACKGROUND,
          tattoo: tattooFfp,
          autoOrbit: execution,
          fixedCamera: !execution,
          pixelRatio: 2,
          onFrame: frame => rootRef.current?.setAttribute('data-exercise-3d-frame', String(frame)),
          onContextLost: () => {
            if (!alive || expired) return
            if (playerRef.current === player) playerRef.current = null
            if (!scheduleRetry('webgl-context-lost')) fail('webgl-context-lost')
          },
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
        // An expanding sheet can report a zero-sized canvas for a few frames.
        // Wait for the real box and a lit render before declaring the load
        // black; otherwise a timing race consumes retries and falls back to
        // the sprite even though the clip itself loaded correctly.
        let visiblePixels = false
        const pixelDeadline = Date.now() + 3000
        while (alive && !expired && Date.now() <= pixelDeadline) {
          player.resize()
          visiblePixels = player.hasVisiblePixels()
          if (visiblePixels) break
          await new Promise(resolve => window.setTimeout(resolve, 120))
        }
        if (!alive || expired) {
          player.dispose()
          release()
          return
        }
        if (!visiblePixels) throw new Error('render-black')
        window.clearTimeout(timeout)
        attemptsRef.current = 0
        setRecoveryCycle(0)
        setErrorReason(null)
        player.setRotationLocked(true)
        setStatus('ready')
        release()
      })
      .catch(error => {
        if (timeout) window.clearTimeout(timeout)
        releaseLoad?.()
        if (!alive || expired) return
        // Network/SW hiccups, superseded loads, lost WebGL contexts and a
        // first black render are all transient in the reported flow: the
        // avatar appears once, then the old sprite returns on revisit.
        // Retry every load failure on a fresh canvas with backoff. Only a
        // failure that survives the whole attempt budget may show fallback,
        // and the recovery effect above retries that state again instead of
        // trapping this mounted surface on the sprite.
        const message = String(error?.message || error || 'load-error')
        if (scheduleRetry(message)) return
        fail(message)
      })
    return () => {
      alive = false
      if (timeout) window.clearTimeout(timeout)
      if (retryTimer) window.clearTimeout(retryTimer)
      loadRequest?.cancel()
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
