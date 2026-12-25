import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/useStore.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'
import ExerciseMuscleThumb from './ExerciseMuscleThumb.jsx'
import ExerciseGuideAnimation from './ExerciseGuideAnimation.jsx'
import ExerciseMedia3D from '../features/exercise-3d/ExerciseMedia3D.jsx'
import { hasExercise3d } from '../features/exercise-3d/catalog.js'
import { hasExerciseGuideAsset } from '../lib/exercise-guide-assets.js'
import { useDialogFocus } from '../lib/dialog-focus.js'

const MUSCLES_EXIT_MS = 140

// Opening an exercise is an explicit request to see the movement, so playback starts on
// mount even when the OS asks to reduce motion (common on Windows). The leftover desktop
// click that opens the sheet is ignored so it cannot pause the animation immediately.
export default function Media({ ex, id = undefined, compact = undefined, minimizable = undefined, execution3d = false, avatarSex = undefined }) {
  const mediaSize = useStore(s => s.S.mediaSize)
  const update = useStore(s => s.update)
  const mini = minimizable && mediaSize === 'mini'
  const [playing, setPlaying] = useState(true)
  const [musclesOpen, setMusclesOpen] = useState(false)
  const [musclesClosing, setMusclesClosing] = useState(false)
  const ignoreClickUntil = useRef(0)
  const resumeAfterMuscles = useRef(false)
  const musclesTriggerRef = useRef(null)
  const musclesCloseRef = useRef(null)
  const musclesDialogRef = useRef(null)
  const musclesCloseTimer = useRef(null)
  const musclesTitleId = useId()
  useEffect(() => {
    window.clearTimeout(musclesCloseTimer.current)
    setPlaying(true)
    setMusclesOpen(false)
    setMusclesClosing(false)
    resumeAfterMuscles.current = false
    ignoreClickUntil.current = Date.now() + 450
  }, [ex?.id, mini])
  useEffect(() => () => window.clearTimeout(musclesCloseTimer.current), [])
  const toggleSize = e => { e.stopPropagation(); update(s => { s.mediaSize = mini ? 'full' : 'mini' }) }
  const hasGuideAnimation = hasExerciseGuideAsset(ex)
  // Media is only mounted for principal/expanded exercise animation (and
  // execution). Collapsed rows/cards keep their previous BodyMap/sprite
  // thumbnails; execution keeps auto-orbit/rotation and every expanded
  // non-execution Media uses the avatar with a fixed camera.
  const use3d = hasExercise3d(ex)
  const togglePlayback = e => {
    e.stopPropagation()
    if (musclesOpen || Date.now() < ignoreClickUntil.current) return
    if (mini) {
      update(s => { s.mediaSize = 'full' })
      return
    }
    if (!hasGuideAnimation && !use3d) return
    setPlaying(p => !p)
  }
  const openMuscles = e => {
    e.stopPropagation()
    musclesTriggerRef.current = e.currentTarget
    e.currentTarget.focus({ preventScroll: true })
    resumeAfterMuscles.current = playing
    setPlaying(false)
    setMusclesClosing(false)
    setMusclesOpen(true)
  }
  const finishClosingMuscles = useCallback(() => {
    window.clearTimeout(musclesCloseTimer.current)
    musclesCloseTimer.current = null
    setMusclesOpen(false)
    setMusclesClosing(false)
    if (resumeAfterMuscles.current && !mini) setPlaying(true)
    resumeAfterMuscles.current = false
    const trigger = musclesTriggerRef.current
    if (trigger?.isConnected) trigger.focus({ preventScroll: true })
  }, [mini])
  const closeMuscles = useCallback((e, immediate = false) => {
    e?.preventDefault?.()
    e?.stopPropagation?.()
    if (!musclesOpen || musclesClosing) return
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (immediate || reducedMotion) {
      finishClosingMuscles()
      return
    }
    setMusclesClosing(true)
    musclesCloseTimer.current = window.setTimeout(finishClosingMuscles, MUSCLES_EXIT_MS)
  }, [finishClosingMuscles, musclesClosing, musclesOpen])
  useDialogFocus(musclesDialogRef, { active: musclesOpen && !musclesClosing, titleId: musclesTitleId, onClose: () => closeMuscles(null, true) })
  useEffect(() => {
    if (!musclesOpen || musclesClosing) return undefined
    musclesCloseRef.current?.focus({ preventScroll: true })
    const onKeyDown = event => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      event.stopImmediatePropagation?.()
      closeMuscles(null, true)
    }
    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [closeMuscles, musclesClosing, musclesOpen])
  useEffect(() => {
    if (!musclesOpen || typeof document === 'undefined') return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [musclesOpen])
  const keepDialogFocus = event => {
    if (event.key !== 'Tab') return
    event.preventDefault()
    musclesCloseRef.current?.focus({ preventScroll: true })
  }
  return (
    <div
      className={'exmedia' + (compact ? ' compact' : '') + (mini ? ' mini' : '')}
      id={id}
      onClick={togglePlayback}
    >
      {use3d
        ? <ExerciseMedia3D ex={ex} avatarSex={avatarSex} playing={playing} mode={execution3d ? 'execution' : 'fixed'} variant="media" fallback={hasGuideAnimation ? <ExerciseGuideAnimation ex={ex} playing={playing} fallback={<ExerciseMuscleThumb ex={ex} full />} /> : <ExerciseMuscleThumb ex={ex} full />} />
        : hasGuideAnimation
          ? <ExerciseGuideAnimation ex={ex} playing={playing} fallback={<ExerciseMuscleThumb ex={ex} full />} />
          : <ExerciseMuscleThumb ex={ex} full />}
      {minimizable && (
        <button className="media-size-toggle" onClick={toggleSize}>
          <Icon name={mini ? 'expand' : 'minimize'} />
        </button>
      )}
      {!mini && (hasGuideAnimation || use3d) && (
        <button ref={musclesTriggerRef} className="media-muscles" onClick={openMuscles} aria-label={t('Show muscles')}>
          <Icon name="figureStrength" />
        </button>
      )}
      {!mini && (hasGuideAnimation || use3d) && (
        <button className="media-playback" onClick={togglePlayback} aria-label={playing ? t('tap to pause') : t('tap to play')}>
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
      )}
      {musclesOpen && typeof document !== 'undefined' && createPortal(
        <div className={`media-muscles-scrim${musclesClosing ? ' is-closing' : ''}`} onClick={closeMuscles}>
          <div
            className="media-muscles-pop"
            ref={musclesDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={musclesTitleId}
            tabIndex={-1}
            onClick={e => e.stopPropagation()}
            onKeyDown={keepDialogFocus}
          >
            <button ref={musclesCloseRef} className="media-muscles-close" onClick={closeMuscles} aria-label={t('Close')}>
              <Icon name="xmark" />
            </button>
            <div id={musclesTitleId} className="media-muscles-title">{t('Worked muscles')}</div>
            <ExerciseMuscleThumb ex={ex} popup />
          </div>
        </div>,
        document.body,
      )}
    </div>
  )
}

export function Thumb({ ex }) {
  // History rows keep the previous BodyMap/muscle thumbnail. The 3D avatar
  // appears only after the entry is expanded.
  return <ExerciseMuscleThumb ex={ex} />
}
