import { setLabel } from '../lib/history.js'
import { nextTimerSet } from '../lib/live-timer-native.js'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useUI } from '../store/useUI.js'
import { useStore } from '../store/useStore.js'
import { exOr, exerciseName } from '../lib/exercises.js'
import { t } from '../lib/i18n.js'
import { Button } from './ui.jsx'
import { FppProgress } from './FppFeedback.jsx'

const clock = sec => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')

// One bar, two meanings: the rest countdown between sets, and the work countdown during a
// timed set (issue #16). They are mutually exclusive by construction — startWork() stops any
// running rest — so the bar can never have to show both, and a work set gets its own colour
// plus a "Done" that logs the time actually held.
export default function RestTimer() {
  const timer = useUI(s => s.timer)
  const active = useStore(s => s.S.active)
  const displayUnit = useStore(s => s.S.displayUnit)
  const { addRest, stopRest } = useUI()
  const on = !!timer
  const sheetsOpen = useUI(state => state.sheets.length > 0)
  const ref = useRef(null)
  const [keyboard, setKeyboard] = useState(false)
  const visible = on && !sheetsOpen && !keyboard
  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return undefined
    const fit = () => setKeyboard(window.innerHeight - viewport.height > 120 && !!document.activeElement?.matches('input,textarea,[contenteditable="true"]'))
    fit(); viewport.addEventListener('resize', fit)
    return () => viewport.removeEventListener('resize', fit)
  }, [])
  useLayoutEffect(() => {
    if (!visible || !ref.current) { document.documentElement.style.setProperty('--rest-reserve', '0px'); return undefined }
    const measure = () => document.documentElement.style.setProperty('--rest-reserve', `${Math.ceil(ref.current?.getBoundingClientRect().height || 0) + 16}px`)
    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(ref.current)
    window.addEventListener('resize', measure)
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure); document.documentElement.style.setProperty('--rest-reserve', '0px') }
  }, [visible])
  // Timed holds use the inline overlay below the exercise animation; only classic rest
  // between rep sets keeps the floating bar above the tab menu.
  useEffect(() => {
    document.body.classList.toggle('resting', visible)
    return () => document.body.classList.remove('resting')
  }, [visible])
  if (!visible) return null
  const upcoming = nextTimerSet(active)

  return (
    <div ref={ref} id="timer" className="rest">
      <div className="head">
        <div className="rest-label">{t('Rest')}{upcoming && <span>{exerciseName(exOr(upcoming.entry.id))} · {t('Next set: {0}/{1}', upcoming.setIndex + 1, upcoming.entry.sets.length)} · {setLabel(upcoming.entry.id, upcoming.entry.sets[upcoming.setIndex], upcoming.entry.target, displayUnit)}</span>}</div>
        <div className="t">{clock(timer.left)}</div>
        <div className="bar"><FppProgress value={timer.left} max={timer.total} label={t('Rest')} aria-valuetext={clock(timer.left)} style={{ height: '100%' }} /></div>
      </div>
      <div className="acts">
        <Button size="sm" intent="quick" icon="minus" aria-label={`${t('Decrease')} 15s`} onClick={() => addRest(-15, timer)}>15s</Button>
        <Button size="sm" intent="quick" icon="plus" aria-label={`${t('Increase')} 15s`} onClick={() => addRest(15, timer)}>15s</Button>
        <Button size="sm" intent="quick" variant="primary" className="skip" onClick={() => stopRest(true, timer)}>{t('Skip')}</Button>
      </div>
    </div>
  )
}
