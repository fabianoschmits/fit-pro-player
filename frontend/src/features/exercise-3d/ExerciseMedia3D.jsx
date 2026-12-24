import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { exerciseName } from '../../lib/exercises.js'
import { t } from '../../lib/i18n.js'
import Icon from '../../components/Icon.jsx'
import { EXERCISE_3D_DATA_BASE, exercise3dFor } from './catalog.js'
import { tattooFfp } from './assets/tattoo-ffp.js'
import './exercise-media-3d.css'

// The execution avatar always reads as a white figure on a continuous black
// media block, regardless of the surrounding app theme.
const AVATAR_BACKGROUND = 0x000000
const LOAD_TIMEOUT_MS = 15000
const preloadedClips = new Set()

// Limited execution-only warm-up for the next mapped exercise. This fetches
// only that exercise's clip (plus the already lazy player chunk) during idle
// time; it never downloads the wider 3D library or runs outside execution.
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

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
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

export default function ExerciseMedia3D({ ex, playing = true, fallback = null }) {
  const entry = exercise3dFor(ex)
  // Same body selection as the rest of the app: explicit profile sex first,
  // then the body-map preference. No new execution option is introduced.
  const sex = useStore(s => (['male', 'female'].includes(s.S.profile?.sex)
    ? s.S.profile.sex
    : s.S.body === 'female' ? 'female' : 'male'))
  const canvasRef = useRef(null)
  const playerRef = useRef(null)
  const rootRef = useRef(null)
  const pointerRef = useRef(null)
  const draggedRef = useRef(false)
  const [status, setStatus] = useState('loading')
  const [visible, setVisible] = useState(true)
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden)
  const [rotationUnlocked, setRotationUnlocked] = useState(false)
  const reducedMotion = useReducedMotion()
  const effectivePlaying = Boolean(playing && visible && documentVisible)

  useEffect(() => {
    setRotationUnlocked(false)
    draggedRef.current = false
  }, [entry?.exerciseId, sex])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(([item]) => setVisible(item.isIntersecting), { threshold: 0.05 })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const update = () => setDocumentVisible(!document.hidden)
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  useEffect(() => {
    let alive = true
    let expired = false
    let player = null
    setStatus('loading')
    if (!entry || !webglAvailable()) {
      setStatus('error')
      return () => { alive = false }
    }
    // three.js and the player stay in a lazy chunk. They are requested only
    // when a mapped exercise reaches the workout execution screen. While
    // loading, the stage stays black; the old sprite is reserved for a real
    // error, timeout or unavailable WebGL, so it never flashes first.
    const timeout = window.setTimeout(() => {
      expired = true
      if (playerRef.current === player) playerRef.current = null
      player?.dispose()
      if (alive) setStatus('error')
    }, LOAD_TIMEOUT_MS)
    import('./player/index.ts')
      .then(async ({ ExercisePlayer }) => {
        if (!alive || expired || !canvasRef.current) return
        player = new ExercisePlayer(canvasRef.current, {
          data: EXERCISE_3D_DATA_BASE,
          background: AVATAR_BACKGROUND,
          tattoo: tattooFfp,
          autoOrbit: true,
        })
        playerRef.current = player
        // No worked-muscle paint on the avatar: Media's existing muscles
        // button/popup remains the place to inspect worked muscles.
        const loaded = await player.load(entry.clipId, sex)
        if (!alive || expired) {
          player.dispose()
          return
        }
        if (!loaded) throw new Error('Carregamento substituído.')
        window.clearTimeout(timeout)
        player.setRotationLocked(true)
        setStatus('ready')
      })
      .catch(() => {
        window.clearTimeout(timeout)
        if (alive && !expired) setStatus('error')
      })
    return () => {
      alive = false
      window.clearTimeout(timeout)
      if (playerRef.current === player) playerRef.current = null
      player?.dispose()
    }
  }, [entry, sex])

  useEffect(() => {
    const player = playerRef.current
    if (!player || status !== 'ready') return
    effectivePlaying ? player.play() : player.pause()
    player.setAutoOrbit(effectivePlaying && !reducedMotion)
  }, [effectivePlaying, reducedMotion, status])

  useEffect(() => {
    const player = playerRef.current
    if (player && status === 'ready') player.setRotationLocked(!rotationUnlocked)
  }, [rotationUnlocked, status])

  if (!entry) return fallback

  const onPointerDown = event => {
    pointerRef.current = [event.clientX, event.clientY]
    draggedRef.current = false
  }
  const onPointerUp = event => {
    const start = pointerRef.current
    pointerRef.current = null
    draggedRef.current = Boolean(start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 8)
  }
  const onClick = event => {
    // A drag that rotated the avatar must not also toggle play/pause in Media.
    if (!draggedRef.current) return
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
      className={`exercise-media-3d is-black-avatar${rotationUnlocked ? ' is-rotation-unlocked' : ''}`}
      data-exercise-3d={entry.exerciseId}
      data-exercise-3d-clip={entry.clipId}
      data-exercise-3d-sex={sex}
      data-exercise-3d-status={status}
      data-exercise-3d-rotation={rotationUnlocked ? 'unlocked' : 'locked'}
      data-exercise-3d-shorts={sex === 'female' ? 'grey-tight-short' : 'grey-short'}
      data-exercise-3d-shorts-style="smooth-lofted"
      data-exercise-3d-muscle-highlight="none"
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClick={onClick}
    >
      <div className="exercise-media-3d-stage">
        {status === 'loading' && (
          <div className="exercise-media-3d-loading" role="status" aria-label={`${exerciseName(ex)} em 3D`}>
            <span aria-hidden="true" />
          </div>
        )}
        {status === 'error' && <div className="exercise-media-3d-poster">{fallback}</div>}
        <canvas
          key={`${entry.exerciseId}-${sex}`}
          ref={canvasRef}
          className="exercise-media-3d-canvas"
          role="img"
          aria-label={`${exerciseName(ex)} em 3D${rotationUnlocked ? '. Arraste para girar.' : ''}`}
        />
        {status === 'ready' && (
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
