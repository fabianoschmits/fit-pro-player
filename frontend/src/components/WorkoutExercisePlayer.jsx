import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { exOr, exerciseName } from '../lib/exercises.js'
import { lastEntryFor, bestWeightFor, setLabel, modeOf, isBw, isPerSide, sideReps, repStep, EFFORT, effortOf, stepEffort, capEffort } from '../lib/history.js'
import { fmtNum, fmtDate, sentenceCase } from '../lib/format.js'
import { isWarmupRow } from '../lib/workout-model.js'
import { fromDisplayMass, toDisplayMass } from '../lib/mass.js'
import { t } from '../lib/i18n.js'
import { exerciseDetailSheet } from '../sheets.jsx'
import AnimatedDetails from './AnimatedDetails.jsx'
import Media from './Media.jsx'
import { preloadExercise3d } from '../features/exercise-3d/ExerciseMedia3D.jsx'
import WorkSetOverlay from './WorkSetOverlay.jsx'
import Icon from './Icon.jsx'
import { Button, Check, NumberField } from './ui.jsx'
import { Elapsed } from '../views/Workout.jsx'
import MetricInfoButton from './MetricInfoButton.jsx'

function ExerciseTitle({ name }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const title = ref.current
    if (!title) return
    let alive = true
    const fit = () => {
      if (!alive || !title.clientWidth || !title.clientHeight) return
      title.style.fontSize = ''
      const maximum = Math.floor(parseFloat(window.getComputedStyle(title).fontSize) || 21)
      let low = 10, high = maximum, best = 10
      while (low <= high) {
        const size = Math.floor((low + high) / 2)
        title.style.fontSize = `${size}px`
        const text = title.firstElementChild.getBoundingClientRect()
        if (text.height <= title.clientHeight + 0.5 && title.scrollWidth <= title.clientWidth + 1) {
          best = size
          low = size + 1
        } else high = size - 1
      }
      title.style.fontSize = `${best}px`
    }
    fit()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null
    observer?.observe(title)
    if (!observer) window.addEventListener('resize', fit)
    void document.fonts?.ready.then(fit)
    return () => { alive = false; observer?.disconnect(); window.removeEventListener('resize', fit) }
  }, [name])
  return <h2 ref={ref} className="wp-exercise-title workout-exercise-name" title={name}><span>{name}</span></h2>
}

export default function WorkoutExercisePlayer({ entryIdx, compact = undefined, locked = false, onStartWorkout = undefined, onToggle = undefined, onField = undefined, onStartTimed = undefined,
  onAddSet = undefined, onPrevious = undefined, onNext = undefined, previousDisabled = undefined, nextDisabled = undefined, exerciseDots = undefined, queueDetails = undefined }) {
  const S = useStore(s => s.S)
  const working = useUI(s => s.work)
  const timer = useUI(s => s.timer)
  const manualSet = useUI(s => s.manualSet)
  const [floats, setFloats] = useState([])
  const nextFloatId = useRef(1)
  const [setsOpen, setSetsOpen] = useState(false)
  const previouslyDone = useRef(false)
  const entry = S.active?.entries[entryIdx]
  const allDone = !!entry?.sets.length && entry.sets.every(s => s.done)
  useEffect(() => {
    if (allDone && !previouslyDone.current) setSetsOpen(false)
    previouslyDone.current = allDone
  }, [allDone])
  useEffect(() => { setSetsOpen(false) }, [entryIdx, entry?.id])
  const nextExerciseId = S.active?.entries[entryIdx + 1]?.id
  const avatarSex = ['male', 'female'].includes(S.profile?.sex) ? S.profile.sex : S.body === 'female' ? 'female' : 'male'
  useEffect(() => {
    if (!nextExerciseId) return undefined
    let cancelled = false
    const preload = () => { if (!cancelled) void preloadExercise3d(nextExerciseId, avatarSex) }
    const idleId = typeof window.requestIdleCallback === 'function'
      ? window.requestIdleCallback(preload, { timeout: 2500 })
      : null
    const timeoutId = idleId == null ? window.setTimeout(preload, 1200) : null
    return () => {
      cancelled = true
      if (idleId != null) window.cancelIdleCallback?.(idleId)
      if (timeoutId != null) window.clearTimeout(timeoutId)
    }
  }, [avatarSex, nextExerciseId])
  if (!entry) return null

  const ex = exOr(entry.id)
  const displayUnit = S.displayUnit || 'kg'
  const cfg = { ...(entry.target || {}), id: entry.id }
  const mode = modeOf(cfg)
  const cardio = mode === 'cardio'
  const timed = mode === 'time'
  const nextPending = entry.sets.findIndex(s => !s.done)
  const completedCount = entry.sets.filter(s => s.done).length
  const sessionId = `${S.active.id}:${S.active.start}`
  const runningIndex = entry.sets.findIndex((s, i) => !s.done && (
    ((working?.phase === 'work' || working?.phase === 'confirmation') && working.entryIdx === entryIdx && working.setIdx === i)
    || (manualSet?.sessionId === sessionId && manualSet.entryIdx === entryIdx && manualSet.setIdx === i && manualSet.exerciseId === entry.id)
  ))
  const currentIndex = runningIndex >= 0 ? runningIndex : nextPending
  const current = entry.sets[currentIndex]
  const resting = !!timer || working?.phase === 'rest'
  const anyRunning = !!manualSet || (working?.phase === 'work' || working?.phase === 'confirmation')
  const fieldsLocked = locked || anyRunning
  const executing = !locked && !resting && runningIndex >= 0
  const ready = !locked && !resting && !anyRunning && currentIndex >= 0
  const phaseNumber = i => entry.sets.slice(0, i + 1).filter(s => isWarmupRow(s) === isWarmupRow(entry.sets[i])).length
  const currentNumber = currentIndex >= 0 ? phaseNumber(currentIndex) : 0
  const hintId = `set-execution-${entryIdx}-${currentIndex}`

  const bw = !cardio && isBw(cfg)
  const added = bw && entry.sets.some(s => s.w > 0)
  const loadCol = { f: 'w', step: fromDisplayMass(displayUnit === 'lb' ? 5 : 1, displayUnit), dec: true, hd: bw ? t('Added ({0})', displayUnit) : t('Weight ({0})', displayUnit) }
  const repCol = { f: 'r', step: repStep(cfg), dec: false, hd: t('Reps') }
  const col1 = cardio ? { f: 'min', step: 1, dec: false, hd: t('Duration (min)') }
    : timed ? { f: 'sec', step: 5, dec: false, hd: t('Seconds') } : bw && !added ? repCol : loadCol
  const col2 = cardio ? { f: 'speed', step: 0.5, dec: true, hd: t('Speed (km/h)') }
    : timed ? (bw && !added ? null : loadCol) : bw && !added ? null : repCol
  const kind = ['rir', 'rpe'].includes(cfg.effort) ? cfg.effort : effortOf(S)
  const col3 = mode === 'reps' && EFFORT[kind] ? { ...EFFORT[kind], eff: kind, dec: true, opt: true, hd: t(EFFORT[kind].hd) } : null
  const columns = [{ col: col1, cls: 'w' }, ...(col2 ? [{ col: col2, cls: 'r' }] : []), ...(col3 ? [{ col: col3, cls: 'eff' }] : [])]
  const metricHelp = col => col.eff === 'rir'
    ? 'Repetições em reserva: quantas você ainda conseguiria fazer antes da falha.'
    : col.eff === 'rpe'
      ? 'Esforço percebido: o quão perto da falha esta série ficou, numa escala de 1 a 10.'
      : col.f === 'r'
        ? 'Quantidade de vezes que você executa o movimento nesta série.'
        : ''

  const bump = (s, i, col, direction) => {
    if (fieldsLocked) return
    const value = col.eff ? stepEffort(col.eff, s[col.f], direction)
      : Math.max(0, Math.round(((s[col.f] || 0) + direction * col.step) * 100) / 100)
    const floatId = nextFloatId.current++
    const btnKey = `${col.f}-${direction > 0 ? 'inc' : 'dec'}`
    setFloats(prev => [...prev, { id: floatId, btnKey, symbol: direction > 0 ? '+' : '−' }])
    setTimeout(() => {
      setFloats(prev => prev.filter(f => f.id !== floatId))
    }, 700)
    onField(i, col.f, value)
  }
  const cell = (s, i, col, cls, labelled = false) => {
    const decFloats = floats.filter(f => f.btnKey === `${col.f}-dec`)
    const incFloats = floats.filter(f => f.btnKey === `${col.f}-inc`)
    // Conversion precision stays in the stored kg value; two displayed decimals
    // keep fractional plates readable without exposing conversion artifacts.
    const displayMass = col.f === 'w' ? toDisplayMass(s[col.f] ?? 0, displayUnit) : null
    return <div className={'stp ' + cls}>
      {labelled && <span className="wp-set-field-label">{col.hd}</span>}
      <button type="button" className="wp-bump-btn" aria-label={`${t('Decrease')} ${col.hd}`} disabled={fieldsLocked} onClick={() => bump(s, i, col, -1)}>
        <Icon name="minus" />
        {decFloats.map(f => <span key={f.id} className="wp-bump-float wp-bump-float--minus" aria-hidden="true">{f.symbol}</span>)}
      </button>
      <span className="val"><NumberField decimal={col.dec} nullable={col.opt}
        value={col.f === 'w' ? (displayMass == null ? '' : Math.round(displayMass * 100) / 100) : (s[col.f] ?? '')}
        aria-label={col.hd} disabled={fieldsLocked}
        onChange={v => onField(i, col.f, col.eff ? capEffort(col.eff, v) : col.f === 'w' ? fromDisplayMass(v, displayUnit) : v)} /></span>
      <button type="button" className="wp-bump-btn" aria-label={`${t('Increase')} ${col.hd}`} disabled={fieldsLocked} onClick={() => bump(s, i, col, 1)}>
        <Icon name="plus" />
        {incFloats.map(f => <span key={f.id} className="wp-bump-float wp-bump-float--plus" aria-hidden="true">{f.symbol}</span>)}
      </button>
    </div>
  }

  const startSet = () => {
    if (!ready) return
    if (timed) onStartTimed(currentIndex)
    else useUI.getState().startManualSet(sessionId, entryIdx, currentIndex)
  }
  const completeSet = () => {
    if (!executing) return
    if ((working?.phase === 'work' || working?.phase === 'confirmation') && working.entryIdx === entryIdx && working.setIdx === currentIndex) useUI.getState().finishWorkEarly()
    else onToggle(currentIndex)
  }
  const last = lastEntryFor(S, entry.id)
  const lastLabels = last ? last.sets.filter(s => !isWarmupRow(s)).map(s => setLabel(entry.id, s, last.target, displayUnit)) : []
  const best = cardio ? 0 : Math.max(bestWeightFor(S, entry.id), (S.exWeights[entry.id] || {}).w || 0)
  const plan = entry.plan

  return <section className={'wp-exercise-player' + (locked ? ' is-locked' : '') + (allDone ? ' is-complete' : '')} data-exidx={entryIdx}>
    <div className="wp-media-card">
      <div className="wp-card-clock" aria-label={t('Elapsed')}><Icon name="clock" /><span><Elapsed active={S.active} /></span></div>
      <div className="wp-exercise-header">
        <ExerciseTitle name={exerciseName(ex)} />
        <div className="wp-exercise-target">{current ? setLabel(entry.id, current, entry.target, displayUnit) : t('Exercise complete')}{cardio && <span>{t('Cardio')}</span>}</div>
        {entry.replacedFrom && <div className="workout-exercise-replacement"><Icon name="shuffle" /><span>{t('Replaces {0}', exerciseName(exOr(entry.replacedFrom)))}</span></div>}
      </div>
      <div className="wp-media"><Media ex={ex} key={entry.id} compact={compact} execution3d /></div>

      <button type="button" className="wp-exercise-nav wp-exercise-nav--previous" aria-label={t('Previous exercise')} disabled={previousDisabled || !onPrevious} onClick={onPrevious}><Icon name="chevronLeft" /></button>
      <button type="button" className="wp-exercise-nav wp-exercise-nav--next" aria-label={t('Next exercise')} disabled={nextDisabled || !onNext} onClick={onNext}><Icon name="chevronRight" /></button>
      <button type="button" className="wp-expand" aria-label={t('Details')} onClick={() => exerciseDetailSheet(ex)}><Icon name="expand" /></button>
    </div>
    {exerciseDots}
    {current && <div className="wp-current-set">
      <div className="exercise-input-status"><span>{isWarmupRow(current) ? t('Warm-up') : t('Sets')} {currentNumber}/{entry.sets.filter(s => isWarmupRow(s) === isWarmupRow(current)).length}</span>
        {!cardio && !timed && isPerSide(cfg) && <span className="wp-per-side">{t('{0} per side', fmtNum(sideReps(current.r)))}</span>}
      </div>
      <div className="wp-current-controls" data-metrics={columns.length}>
        {columns.map(({ col, cls }) => <div className="wp-metric" key={col.f}>{metricHelp(col)
          ? <MetricInfoButton className="wp-metric-label" label={col.hd} description={metricHelp(col)} disabled={locked} />
          : <span className="wp-metric-label">{col.hd}</span>}{cell(current, currentIndex, col, cls)}</div>)}
      </div>
    </div>}
    {locked && onStartWorkout ? <Button variant="primary" intent="quick" icon="play" className="wp-main-action exercise-start-card" onClick={onStartWorkout}>{t('Start workout')}</Button>
      : current && <Button variant="primary" intent="quick" icon={resting ? 'moon' : executing ? 'check' : 'play'}
        className={'wp-main-action' + (executing ? ' set-action is-executing' : ready ? ' set-start-action' : resting ? ' is-resting' : '')}
        disabled={!executing && !ready} aria-describedby={hintId}
        aria-label={resting ? t('Resting') : `${executing ? t('Complete set') : t('Start set')} ${currentNumber}`}
        onClick={executing ? completeSet : startSet}>
        {executing && <span className="wp-execution-signal" aria-hidden="true"><span /></span>}
        {resting ? t('Resting') : executing ? t('Complete set') : `${t('Start set')} ${currentNumber}`}
      </Button>}
    {current && !locked && <div id={hintId} className={'set-execution-hint' + (resting ? ' is-resting' : '')}>
      <strong><Icon name={resting ? 'moon' : executing ? 'flame' : 'play'} />{resting ? t('Resting') : executing ? t('Performing set') : t('Start set')}</strong>
      <span>{resting ? t('When rest ends, tap play to start the next set.') : executing ? t('Tap the highlighted check field when you finish this set.') : t('Tap play to start this set.')}</span>
    </div>}
    <div className="wp-series-status"><span>{t('Séries concluídas')}: {completedCount} · {t('Pendentes')}: {entry.sets.length - completedCount}</span><strong>{completedCount}/{entry.sets.length}</strong></div>
    <div className="wp-series-track" role="progressbar" aria-label={t('Sets')} aria-valuemin={0} aria-valuemax={entry.sets.length} aria-valuenow={completedCount}>
      {entry.sets.map((s, i) => <span key={i} title={`${t('Sets')} ${i + 1}: ${s.done ? t('Done') : i === currentIndex ? t('Série atual') : t('Pendentes')}`}
        className={'wp-series-segment' + (s.done ? ' is-done' : i === currentIndex ? ' is-current' : '') + (isWarmupRow(s) ? ' is-warmup' : '') + (executing && i === currentIndex ? ' is-executing' : '')}>{executing && i === currentIndex && <span className="wp-execution-signal" aria-hidden="true"><span /></span>}</span>)}
    </div>
    {queueDetails}
    {/* A timed superset may already show its next member while the previous member owns rest. */}
    <WorkSetOverlay entryIdx={working?.phase === 'rest' ? working.entryIdx : entryIdx} />
    {allDone && <Button intent="quick" className="ex-done-banner" icon="check" trailingIcon={setsOpen ? 'minimize' : 'expand'}
      aria-label={setsOpen ? t('Collapse') : t('Expand sets')} aria-expanded={setsOpen} onClick={() => setSetsOpen(value => !value)}>
      {t('Exercise complete')} · {entry.sets.length} {entry.sets.length === 1 ? t('set') : t('sets')}
    </Button>}
    <AnimatedDetails className="wp-series-details" open={setsOpen} onOpenChange={setSetsOpen}>
      <summary>{t('Sets')} <span>{completedCount}/{entry.sets.length}</span></summary>
      <div className={'exercise-input-card' + (locked ? ' is-locked' : '')}>
        <div className={'sethead' + (col3 ? ' eff3' : '')}><span className="n-sp" /><span className="w-sp">{col1.hd}</span>{col2 && <span className="r-sp">{col2.hd}</span>}{col3 && <span className="eff-sp">{col3.hd}</span>}<span className="ck-sp" /></div>
        {entry.sets.map((s, i) => {
          const warm = isWarmupRow(s)
          const warmBefore = i > 0 && isWarmupRow(entry.sets[i - 1])
          const number = phaseNumber(i)
          return <div key={i}>
            {warm && !warmBefore && <div className="setph">{t('Warm-up')}</div>}
            {!warm && warmBefore && <div className="setsep" />}
            <div className={'setrow' + (warm ? ' is-warmup' : '') + (s.done ? ' done' : '') + (i === currentIndex ? ' is-current' : '') + (col3 ? ' eff3' : '')} aria-current={i === currentIndex ? 'step' : undefined}>
              <div className="n">{number}</div>
              {columns.map(({ col, cls }) => <Fragment key={col.f}>{cell(s, i, col, cls, true)}</Fragment>)}
              {s.done ? <Check checked onChange={() => onToggle(i)} playMode disabled={locked || anyRunning} className="set-action"
                ariaLabel={`${warm ? t('Warm-up') : t('Sets')} ${number}: ${t('Done')}`} />
                : <span className="wp-set-status" aria-label={i === runningIndex ? t('Performing set') : i === currentIndex ? t('Série atual') : t('Pendentes')}><Icon name={i === runningIndex ? 'flame' : i === currentIndex && resting ? 'moon' : 'play'} /></span>}
            </div>
          </div>
        })}
      </div>
      {onAddSet && <Button size="sm" variant="ghost" icon="plus" className="wp-add-set-btn" disabled={locked} onClick={onAddSet}>{t('Add set')}</Button>}
    </AnimatedDetails>
    {(ex.tg || ex.bp || ex.eq || cfg.notes || last || best > 0 || (plan?.why && plan.kind !== 'off')) && <AnimatedDetails className="wp-exercise-details">
      <summary>{t('Details')}</summary>
      {(ex.tg || ex.bp) && <span className="tag">{sentenceCase(t(ex.tg || ex.bp))}</span>}
      {ex.eq && <span className="tag">{sentenceCase(t(ex.eq))}</span>}
      {best > 0 && <span className="tag nocap">{t('Best:')} {fmtNum(toDisplayMass(best, displayUnit))} {displayUnit}</span>}
      {cfg.notes && <p className="muted">{cfg.notes}</p>}
      {last && <div className="workout-last-values"><div className="grow"><small>{t('Last time')} · {fmtDate(last.d)}</small><strong>{lastLabels.slice(0, 3).join(' · ')}{lastLabels.length > 3 ? ` · +${lastLabels.length - 3}` : ''}</strong></div></div>}
      {plan?.why && plan.kind !== 'off' && <div className={'progline' + (plan.kind === 'deload' ? ' warn' : '')}><Icon name={plan.kind === 'up' ? 'arrowUp' : plan.kind === 'deload' ? 'arrowDown' : 'lightbulb'} /><span>{t(...plan.why)}</span></div>}
    </AnimatedDetails>}
  </section>
}
