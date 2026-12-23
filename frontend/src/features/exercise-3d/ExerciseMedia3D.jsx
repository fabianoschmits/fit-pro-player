import { useEffect, useRef, useState } from 'react'
import { useStore } from '../../store/useStore.js'
import { exerciseName } from '../../lib/exercises.js'
import {
  EXERCISE_3D_DATA_BASE,
  clampExercise3dSpeed,
  exercise3dFor,
} from './catalog.js'
import './exercise-media-3d.css'

const THEME_COLORS = {
  dark: { accent: 0x14b8a6, background: 0x101418 },
  light: { accent: 0x0f8b8d, background: 0xeef2f6 },
}

function webglAvailable() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}

function currentTheme(override) {
  if (override === 'light' || override === 'dark') return override
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export default function ExerciseMedia3D({
  ex,
  playing = true,
  fallback = null,
  compact = false,
  controls = 'full',
  theme = undefined,
  sex: controlledSex = undefined,
  forceFail = false,
  onMetrics = undefined,
}) {
  const entry = exercise3dFor(ex)
  const storeBody = useStore(s => s.S.body)
  const canvasRef = useRef(null)
  const playerRef = useRef(null)
  const rootRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [sex, setSex] = useState(controlledSex || (storeBody === 'female' ? 'female' : 'male'))
  const [userPlaying, setUserPlaying] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches)
  const [speed, setSpeed] = useState(1)
  const [muscle, setMuscle] = useState(0)
  const [mistakeId, setMistakeId] = useState('')
  const [wrong, setWrong] = useState(true)
  const [frame, setFrame] = useState(0)
  const [frames, setFrames] = useState(0)
  const [visible, setVisible] = useState(true)
  const [resolvedTheme, setResolvedTheme] = useState(() => currentTheme(theme))
  const metricsRef = useRef(onMetrics)
  metricsRef.current = onMetrics
  const effectivePlaying = Boolean(playing && userPlaying && visible && !document.hidden)

  useEffect(() => { if (controlledSex) setSex(controlledSex) }, [controlledSex])
  useEffect(() => { setResolvedTheme(currentTheme(theme)) }, [theme])
  useEffect(() => {
    if (theme) return undefined
    const observer = new MutationObserver(() => setResolvedTheme(currentTheme()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => observer.disconnect()
  }, [theme])

  useEffect(() => {
    const root = rootRef.current
    if (!root || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(([item]) => setVisible(item.isIntersecting), { threshold: 0.05 })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let alive = true
    let player = null
    setStatus('loading')
    setError('')
    setMuscle(0)
    setMistakeId('')
    setWrong(true)
    if (!entry || forceFail || !webglAvailable()) {
      setStatus('error')
      setError(forceFail ? 'Falha simulada para validar o fallback.' : 'WebGL indisponível neste aparelho.')
      return () => { alive = false }
    }
    const started = performance.now()
    let firstFrameAt = null
    import('./player/index.ts')
      .then(async ({ ExercisePlayer }) => {
        if (!alive || !canvasRef.current) return
        const colors = THEME_COLORS[currentTheme(theme)]
        player = new ExercisePlayer(canvasRef.current, {
          data: EXERCISE_3D_DATA_BASE,
          accent: colors.accent,
          background: colors.background,
          onFrame: nextFrame => {
            if (firstFrameAt === null) {
              firstFrameAt = performance.now()
              metricsRef.current?.({
                exerciseId: entry.exerciseId,
                clipId: entry.clipId,
                sex,
                firstFrameMs: Math.round(firstFrameAt - started),
              })
            }
            if (alive) setFrame(nextFrame)
          },
          onMuscle: nextMuscle => { if (alive) setMuscle(nextMuscle) },
        })
        playerRef.current = player
        const opacity = entry.muscles.map(item => Math.max(0.22, item.share))
        const loaded = await player.load(entry.clipId, sex, opacity)
        if (!alive) return
        if (!loaded) throw new Error('Carregamento substituído.')
        player.speed = clampExercise3dSpeed(speed)
        setFrames(player.frames)
        setStatus('ready')
        metricsRef.current?.({
          exerciseId: entry.exerciseId,
          clipId: entry.clipId,
          sex,
          loadMs: Math.round(performance.now() - started),
          frames: player.frames,
          fps: player.fps,
        })
      })
      .catch(cause => {
        if (!alive) return
        setStatus('error')
        setError(cause?.message || 'Não foi possível carregar o exercício 3D.')
      })
    return () => {
      alive = false
      if (playerRef.current === player) playerRef.current = null
      player?.dispose()
    }
    // Speed/theme are applied by effects below without reloading assets.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry, ex?.id, sex, forceFail])

  useEffect(() => {
    const player = playerRef.current
    if (!player || status !== 'ready') return
    effectivePlaying ? player.play() : player.pause()
  }, [effectivePlaying, status])

  useEffect(() => {
    const player = playerRef.current
    if (player) player.speed = clampExercise3dSpeed(speed)
  }, [speed, status])

  useEffect(() => {
    const player = playerRef.current
    if (!player || status !== 'ready') return
    const colors = THEME_COLORS[resolvedTheme]
    player.setColors(colors.accent, colors.background)
  }, [resolvedTheme, status])

  useEffect(() => {
    const player = playerRef.current
    if (player && status === 'ready') player.select(muscle)
  }, [muscle, status])

  useEffect(() => {
    const player = playerRef.current
    if (!player || status !== 'ready' || !entry) return
    const mistake = entry.mistakes.find(item => item.id === mistakeId) || null
    player.compare(mistake, wrong)
  }, [entry, mistakeId, wrong, status])

  if (!entry) return fallback
  const stop = event => event.stopPropagation()
  const showControls = controls !== 'none' && status === 'ready'
  const fullControls = controls === 'full' && !compact

  return (
    <div
      ref={rootRef}
      className={`exercise-media-3d${compact ? ' is-compact' : ''} is-${resolvedTheme}`}
      data-exercise-3d={entry.exerciseId}
      data-exercise-3d-status={status}
      onClick={stop}
      onPointerDown={stop}
    >
      <div className="exercise-media-3d-stage">
        {status !== 'ready' && <div className="exercise-media-3d-poster" aria-hidden={status === 'error'}>{fallback}</div>}
        <canvas
          key={`${entry.exerciseId}-${sex}-${forceFail}`}
          ref={canvasRef}
          className="exercise-media-3d-canvas"
          role="img"
          aria-label={`${exerciseName(ex)} em 3D. Arraste para girar.`}
        />
        {status === 'loading' && <div className="exercise-media-3d-status" role="status">Carregando exercício 3D…</div>}
        {status === 'error' && (
          <div className="exercise-media-3d-error" role="alert">
            <strong>3D indisponível</strong>
            <span>{error} Mostrando a animação atual.</span>
          </div>
        )}
        <span className="exercise-media-3d-badge">3D piloto</span>
      </div>

      {showControls && (
        <div className="exercise-media-3d-controls" onClick={stop} onPointerDown={stop}>
          <div className="exercise-media-3d-row">
            <button type="button" onClick={() => setUserPlaying(value => !value)} aria-label={userPlaying ? 'Pausar exercício 3D' : 'Reproduzir exercício 3D'}>
              {userPlaying ? 'Pausar' : 'Reproduzir'}
            </button>
            <button type="button" onClick={() => playerRef.current?.resetView()}>Centralizar</button>
            <div className="exercise-media-3d-segmented" role="group" aria-label="Corpo do exercício 3D">
              <button type="button" className={sex === 'male' ? 'on' : ''} aria-pressed={sex === 'male'} onClick={() => setSex('male')}>Masculino</button>
              <button type="button" className={sex === 'female' ? 'on' : ''} aria-pressed={sex === 'female'} onClick={() => setSex('female')}>Feminino</button>
            </div>
          </div>
          {fullControls && <>
            <div className="exercise-media-3d-row exercise-media-3d-fields">
              <label>Velocidade
                <select value={speed} onChange={event => setSpeed(clampExercise3dSpeed(event.target.value))}>
                  <option value="0.25">0,25×</option><option value="0.5">0,5×</option>
                  <option value="1">1×</option><option value="1.5">1,5×</option><option value="2">2×</option>
                </select>
              </label>
              <label>Músculo
                <select value={muscle} onChange={event => setMuscle(Number(event.target.value))}>
                  <option value="0">Todos</option>
                  {entry.muscles.map((item, index) => <option key={item.name} value={index + 1}>{item.label}</option>)}
                </select>
              </label>
              <label>Forma
                <select value={mistakeId} onChange={event => { setMistakeId(event.target.value); setWrong(true) }}>
                  <option value="">Correta</option>
                  {entry.mistakes.map(item => <option key={item.id} value={item.id}>Erro: {item.label}</option>)}
                </select>
              </label>
              {mistakeId && (
                <button type="button" onClick={() => setWrong(value => !value)}>
                  {wrong ? 'Ver forma correta' : 'Ver erro'}
                </button>
              )}
            </div>
            <label className="exercise-media-3d-seek">
              <span>Quadro {frame + 1}/{frames || '—'}</span>
              <input
                type="range" min="0" max={Math.max(0, frames - 1)} value={Math.min(frame, Math.max(0, frames - 1))}
                aria-label="Avançar quadro do exercício 3D"
                onChange={event => {
                  const next = Number(event.target.value)
                  setFrame(next)
                  playerRef.current?.seek(next)
                }}
              />
            </label>
            <p className="exercise-media-3d-hint">Arraste no corpo para girar. Use pinça ou roda do mouse para aproximar. Toque num músculo para isolá-lo.</p>
          </>}
        </div>
      )}
    </div>
  )
}
