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
const AVATAR_COLORS = { accent: 0x14b8a6, background: 0x000000 }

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
    let player = null
    setStatus('loading')
    if (!entry || !webglAvailable()) {
      setStatus('error')
      return () => { alive = false }
    }
    // three.js and the player stay in a lazy chunk. They are requested only
    // when a mapped exercise reaches the workout execution screen.
    import('./player/index.ts')
      .then(async ({ ExercisePlayer }) => {
        if (!alive || !canvasRef.current) return
        player = new ExercisePlayer(canvasRef.current, {
          data: EXERCISE_3D_DATA_BASE,
          accent: AVATAR_COLORS.accent,
          background: AVATAR_COLORS.background,
          tattoo: tattooFfp,
          autoOrbit: true,
        })
        playerRef.current = player
        const opacity = entry.muscles.map(item => Math.max(0.22, item.share))
        const loaded = await player.load(entry.clipId, sex, opacity)
        if (!alive) return
        if (!loaded) throw new Error('Carregamento substituído.')
        player.setRotationLocked(true)
        setStatus('ready')
      })
      .catch(() => {
        if (alive) setStatus('error')
      })
    return () => {
      alive = false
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
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onClick={onClick}
    >
      <div className="exercise-media-3d-stage">
        {status !== 'ready' && <div className="exercise-media-3d-poster">{fallback}</div>}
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
            <span>{rotationUnlocked ? t('Lock') : t('Rotate')}</span>
          </button>
        )}
      </div>
    </div>
  )
}
