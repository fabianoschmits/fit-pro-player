import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../../store/useStore.js'
import { EXIDX, exerciseName } from '../../lib/exercises.js'
import { lastBW, streakWeeks, setLabel, modeOf, effortOf, metricModeForEntry, metricRowsForEntry, bestWeightForEntry, workoutVolume } from '../../lib/history.js'
import { fmtNum, fmtDate, todayISO, weekKey, sentenceCase } from '../../lib/format.js'
import { t } from '../../lib/i18n.js'
import { bwSheet, goalSheet, calendarSheet, workoutDetailSheet, bwDeltaColor } from '../../sheets.jsx'
import LineChart from '../../components/LineChart.jsx'
import Heatmap from '../../components/Heatmap.jsx'
import Icon from '../../components/Icon.jsx'
import BodyMap, { BodyMapLegend } from '../../components/BodyMap.jsx'
import { loadOfWorkouts, rankOf, MUSCLE_NAME } from '../../lib/muscles.js'
import { fatigueOf, strengthOf, STRENGTH_FLOOR } from '../../lib/recovery.js'
import { strengthExerciseRowsForMuscle } from '../../lib/strength-exercises.js'
import { fatigueStateOf } from '../../lib/recovery-view.js'
import { e1rmSeries, best1RM } from '../../lib/onerm.js'
import {
  displayScale, scaleName, toScale, avgRir, effortSummary, effortWeeks,
  effortHistogram, isHardSet, HARD_RIR
} from '../../lib/effort.js'
import { Button, Segmented, SelectRow, Row } from '../../components/ui.jsx'
import AppHeader from '../../components/AppHeader.jsx'
import TipOnce from '../../components/TipOnce.jsx'
import { toDisplayMass } from '../../lib/mass.js'
import TrainingComparisonPreview, { trainingSessionsByRecent } from '../../components/training/TrainingComparisonPreview.jsx'
import WeeklyProgressPreview from '../../components/training/weekly/WeeklyProgressPreview.jsx'


// Which muscles the training in a window actually hit — and, the point of the card,
// which ones it keeps missing. Shading is relative within the window (lib/muscles.js).


export const FATIGUE_LEVELS = [
  { at: 0, level: 0 },
  { at: 0.15, level: 1 },
  { at: 0.25, level: 2 },
  { at: 0.4, level: 3 },
  { at: 0.55, level: 4, exclusive: true },
]

export const STRENGTH_LEVELS = [
  { at: STRENGTH_FLOOR, level: 0 },
  { at: 0.625, level: 1 },
  { at: 0.75, level: 2 },
  { at: 0.875, level: 3 },
  { at: 1, level: 4 },
]

function useNow() {
  const [, setTick] = useState(0)
  useEffect(() => {
    const iv = setInterval(() => setTick(tick => tick + 1), 60000)
    return () => clearInterval(iv)
  }, [])
  return Date.now()
}

/**
 * Return the whole weeks since a completed muscle-training timestamp.
 *
 * @param {number} now Current render-time timestamp in milliseconds.
 * @param {number} lastTrained Timestamp of the latest completed training event.
 * @returns {number} Non-negative whole weeks, including zero for ages under seven days.
 */
export function weeksSinceTraining(now, lastTrained) {
  return Math.max(0, Math.floor((now - lastTrained) / 86400000 / 7))
}

function FatigueLegend() {
  return <div className="hm-legend hm-fatigue" aria-label={t('Fatigue')}>
    <span>{t('Fatigued')}</span><div className="hm-c l4" />
    <span>{t('Recovering')}</span><div className="hm-c l2" />
    <span>{t('Ready')}</span><div className="hm-c l0" />
  </div>
}

function StrengthLegend() {
  return <div className="hm-legend hm-strength" aria-label={t('Strength')}>
    <span>1 <span className="dim">{t('full')}</span></span><div className="hm-c l4" /><div className="hm-c l3" /><div className="hm-c l2" />
    <div className="hm-c l1" /><div className="hm-c l0" /><span>{fmtNum(STRENGTH_FLOOR)} <span className="dim">{t('floor')}</span></span>
  </div>
}

function fatigueLabel(value) {
  const state = fatigueStateOf(value)
  return t(state === 'ready' ? 'Ready' : state === 'recovering' ? 'Recovering' : 'Fatigued')
}

function MuscleBalance({ S }) {
  const [view, setView] = useState('balance')
  const [win, setWin] = useState(7)
  const [hard, setHard] = useState(false)
  const [sel, setSel] = useState(null)
  const now = useNow()
  const workouts = S.workouts
  // The user's own last registered bodyweight drives bodyweight-exercise tonnage.
  const bodyweightKg = useMemo(() => {
    const entries = S.bodyweight || []
    if (!entries.length) return null
    const last = entries.slice().sort((a, b) => String(a.d).localeCompare(String(b.d))).at(-1)
    if (!last || !(last.w > 0)) return null
    return last.w
  }, [S.bodyweight])
  const fatigue = useMemo(() => fatigueOf(workouts, now, { bodyweightKg, unit: 'kg' }), [workouts, now, bodyweightKg])
  const strength = useMemo(() => strengthOf(workouts, now), [workouts, now])
  const muscleExercises = useMemo(() => (sel ? strengthExerciseRowsForMuscle(S, now, sel) : []), [S, now, sel])

  const toggleSel = m => setSel(s => (s === m ? null : m))
  const inWin = S.workouts.filter(w =>
    win === 0 ? true
      : win === 7 ? weekKey(w.d) === weekKey(todayISO())
        : (w.start || new Date(w.d).getTime()) > now - win * 86400000)
  // Counting only the sets taken near failure turns the map from "where did the volume go"
  // into "where did the stimulus go" — a muscle can lead on sets and still never be trained
  // hard. Offered only when the window holds ratings at all, since with none the hard map
  // would just be empty and read as "you trained nothing".
  const rated = inWin.some(w => w.entries.some(e => e.sets.some(s => s.done && isHardSet(s))))
  const on = hard && rated
  const load = loadOfWorkouts(inWin, on ? isHardSet : null)
  const volWin = S.workouts.filter(w => (w.start || new Date(w.d).getTime()) > now - 90 * 86400000)
  const vol90 = loadOfWorkouts(volWin, null)
  const { worked, missed } = rankOf(load)
  const { worked: strengthOrder } = rankOf(strength)
  const detrained = strengthOrder.filter(slug => strength[slug] < 1)
  const top = worked.slice(0, 4)
  const max = worked.length ? load[worked[0]] : 0
  const sets = m => Math.round((load[m] || 0) * 10) / 10

  return <div className="card stats-balance-card fpp-polished-card">
    <Segmented className="seg-range" value={view} onChange={setView}
      options={[{ value: 'balance', label: t('Muscle balance') }, { value: 'fatigue', label: t('Fatigue') }, { value: 'strength', label: t('Strength') }]} />
    {view === 'balance' ? <>
      <div className="row between" style={{ marginBottom: 8 }}>
        <h2 style={{ margin: 0 }}>{t('Muscle balance')} <span className="dim" style={{ textTransform: 'none', letterSpacing: 0 }}>· {on ? t('by hard sets') : t('by sets worked')}</span></h2>
        {rated && <Button size="sm" icon="flame" style={on ? { color: 'var(--yellow)' } : undefined}
          onClick={() => { setHard(h => !h); setSel(null) }}>{on ? t('Hard') : t('All')}</Button>}
      </div>
      <Segmented className="seg-range" value={win} onChange={v => { setWin(v); setSel(null) }}
        options={[{ value: 7, label: t('Week') }, { value: 30, label: '30d' }, { value: 90, label: '90d' }, { value: 0, label: t('All') }]} />
      {inWin.length ? <div className="stats-balance-content">
        <div className="stats-bodymap-pane">
          <BodyMap className="tappable" load={load} body={S.body} selected={sel}
            onMuscle={m => setSel(s => (s === m ? null : m))} />
          <BodyMapLegend />
        </div>
        <div className="stats-muscle-readings">
          {sel && <div className="mrow" style={{ borderTop: 'var(--hair) solid var(--sep)', marginTop: 4, paddingTop: 10 }}>
            <span className="nm"><b>{t(MUSCLE_NAME[sel])}</b></span>
            <span className="v">{sets(sel) ? t('{0} sets', sets(sel)) : on ? t('no hard sets') : t('not trained')}</span>
          </div>}
          {!sel && top.map(m => <div key={m} className="mrow">
            <span className="nm">{t(MUSCLE_NAME[m])}</span>
            <span className="bar"><i style={{ width: Math.round(load[m] / max * 100) + '%', background: on ? 'var(--yellow)' : undefined }} /></span>
            <span className="v">{t('{0} sets', sets(m))}</span>
          </div>)}
          {missed.length > 0 && <>
            <h4 className="sec" style={{ marginTop: 12 }}>{on ? t('No hard sets in this period') : t('Not trained in this period')}</h4>
            <div className="mchips">{missed.map(m => <span key={m} className="mchip miss">{sentenceCase(t(MUSCLE_NAME[m]))}</span>)}</div>
          </>}
          {!missed.length && worked.length > 0 &&
            <div className="muted small" style={{ marginTop: 10 }}>{on
              ? t('Every muscle group got at least one hard set in this period.')
              : t('Every muscle group got some work in this period.')}</div>}
        </div>
      </div> : <div className="stats-balance-content">
        <div className="stats-bodymap-pane">
          <BodyMap className="tappable" load={load} body={S.body} selected={sel}
            onMuscle={m => setSel(s => (s === m ? null : m))} />
          <BodyMapLegend />
        </div>
        <div className="muted small stats-muscle-readings">{t('No workouts in this period yet.')}</div>
      </div>}
    </> : view === 'fatigue' ? <>
      <h2>{t('Fatigue')}</h2>
      <div className="stats-balance-content">
        <div className="stats-bodymap-pane">
          <BodyMap className="tappable hm-fatigue" load={fatigue} thresholds={FATIGUE_LEVELS} body={S.body} selected={sel} onMuscle={toggleSel} />
          <FatigueLegend />
        </div>
        <div className="stats-muscle-readings">
          <div className="muted small">{t('Fatigue shows how recently each muscle was trained. High means rest.')}</div>
          {sel && <div className="mrow" style={{ borderTop: 'var(--hair) solid var(--sep)', marginTop: 10, paddingTop: 10 }}>
            <span className="nm"><b>{t(MUSCLE_NAME[sel])}</b></span>
            <span className="v">{fatigueLabel(fatigue[sel])}</span>
          </div>}
        </div>
      </div>
    </> : <>
      <h2>{t('Strength')}</h2>
      <div className="stats-balance-content">
        <div className="stats-bodymap-pane">
          <BodyMap className="tappable hm-strength" load={strength} thresholds={STRENGTH_LEVELS} body={S.body} selected={sel} onMuscle={toggleSel} />
          <StrengthLegend />
        </div>
        <div className="stats-muscle-readings">
          <div className="muted small">{t('Strength shows retained muscle strength. Train again to reset it.')}</div>
          {sel && <>
            <h4 className="sec" style={{ marginTop: 14 }}>{t('Exercises')} · {t(MUSCLE_NAME[sel])}</h4>
            {muscleExercises.length ? muscleExercises.map(row => (
              <div key={row.id} className="mrow" style={{ minHeight: 48, alignItems: 'stretch' }}>
                <span className="nm" style={{ whiteSpace: 'normal', lineHeight: 1.35, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {row.name}
                    {row.primary === sel
                      ? <span className="dim" style={{ fontSize: 11, marginLeft: 6 }}>{t('primary')}</span>
                      : <span className="dim" style={{ fontSize: 11, marginLeft: 6 }}>{t('secondary')}</span>}
                  </span>
                  <span className="small dim" style={{ display: 'block', fontWeight: 400 }}>{t('Est. 1RM')}: {fmtNum(toDisplayMass(row.est, S.displayUnit || 'kg'))} {S.displayUnit || 'kg'} · {fmtDate(row.estDate, true)}</span>
                </span>
                <span className="bar" style={{ alignSelf: 'center' }}><i style={{ width: '100%', background: 'linear-gradient(to right, var(--acc) ' + Math.round(row.decay * 100) + '%, var(--surface-2) ' + Math.round(row.decay * 100) + '%)' }} /></span>
                <span className="v" style={{ alignSelf: 'center' }}>{fmtNum(toDisplayMass(row.current, S.displayUnit || 'kg'))} {S.displayUnit || 'kg'}<span className="dim"> · {Math.round(row.decay * 100)}%</span></span>
              </div>
            )) : <div className="muted small">{t('No exercises with an estimated 1RM yet.')}</div>}
          </>}
          {!sel && <div className="muted small" style={{ marginTop: 10 }}>{t('Tap a muscle to see its exercises.')}</div>}
          {detrained.map(slug => <div key={slug} className="mrow">
            <span className="nm">{t(MUSCLE_NAME[slug])}</span>
            <span className="bar"><i style={{ width: Math.round(strength[slug] * 100) + '%' }} /></span>
            <span className="v">{t('{0} sets', fmtNum(vol90[slug] || 0))}</span>
          </div>)}
        </div>
      </div>
    </>}
  </div>
}


// How hard the training was — the half of the picture a volume chart cannot show. Everything
// is computed in RIR (lib/effort.js) and converted to whichever scale this profile reads.
// Every number carries how much of the training it speaks for: rating is optional and off by
// default, so a partly rated history is the normal case, and an average without its
// denominator would quietly speak for sets that were never rated.
function EffortCard({ S }) {
  const [win, setWin] = useState(90)
  const kind = displayScale(S)
  const hd = scaleName(kind)
  const sum = effortSummary(S, win)
  const weeks = effortWeeks(S, win)
  const hist = effortHistogram(S, win)
  const maxBin = Math.max(1, ...hist.map(b => b.n))
  // The week's set count rides along in the tooltip, because the pair is the reading:
  // volume up with effort up is fatigue piling up, volume up with effort flat is adaptation.
  const pts = weeks.map(w => ({ t: w.t, y: toScale(kind, w.rir), note: t('{0} sets', w.sets) }))
  // Bins run hardest-first in both scales: RIR 0 and RPE 10 are the same set.
  const binLabel = b => kind === 'rpe' ? (b.tail ? '≤ 6' : String(10 - b.rir)) : (b.tail ? b.rir + '+' : String(b.rir))

  return <div className="card stats-effort-card fpp-polished-card">
    <h2>{t('Effort')} <span className="dim" style={{ textTransform: 'none', letterSpacing: 0 }}>· {t('how close to failure')}</span></h2>
    <Segmented className="seg-range" value={win} onChange={setWin}
      options={[{ value: 30, label: '30d' }, { value: 90, label: '90d' }, { value: 365, label: '1Y' }, { value: 0, label: t('All') }]} />
    {sum.rated === 0 ? <div className="muted small">{t('No rated sets in this period.')}</div> : <>
      <div className="row between" style={{ alignItems: 'flex-end', gap: 12 }}>
        <div>
          <div className="stat-v">{sum.avg == null ? '—' : fmtNum(toScale(kind, sum.avg)) + ' ' + hd}</div>
          <div className="small dim">{t('average effort')}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="stat-v" style={{ color: 'var(--yellow)' }}>{sum.hardPct == null ? '—' : Math.round(sum.hardPct * 100) + '%'}</div>
          <div className="small dim">{t('at {0} {1} or harder', hd, fmtNum(toScale(kind, HARD_RIR)))}</div>
        </div>
      </div>
      <div className="small dim" style={{ marginTop: 8 }}>{t('{0} of {1} finished sets rated', sum.rated, sum.done)}</div>
      {effortOf(S) === 'none' && <div className="small" style={{ color: 'var(--yellow)', marginTop: 4 }}>
        {t('Effort per set is switched off — turn it on in Settings to keep rating.')}
      </div>}
      {pts.length > 1 && <>
        <h4 className="sec" style={{ marginTop: 12 }}>{t('Week by week')}</h4>
        <div className="chart"><LineChart points={pts} h={140} unit={hd} color="var(--yellow)" invert={kind === 'rir'} /></div>
      </>}
      <h4 className="sec" style={{ marginTop: 12 }}>{t('Where the sets land')}</h4>
      {hist.map(b => <div key={b.rir} className="mrow">
        <span className="nm">{hd} {binLabel(b)}</span>
        <span className="bar"><i style={{ width: Math.round(b.n / maxBin * 100) + '%', background: b.rir <= HARD_RIR ? 'var(--yellow)' : 'var(--label-3)' }} /></span>
        <span className="v">{b.n ? b.n + ' · ' + Math.round(b.pct * 100) + '%' : '—'}</span>
      </div>)}
      <div className="small dim" style={{ marginTop: 8 }}>
        {t('Most working sets belong close to failure without living there — half at the floor and half at the top average out to a healthy-looking middle.')}
      </div>
    </>}
  </div>
}

// Stats = the analytics hub: all charts, progress and history live here.
export default function ProgressSections({ section = 'overview' }) {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const [range, setRange] = useState(0)
  const [params] = useSearchParams()
  const [exId, setExId] = useState(() => params.get('exercise'))
  useEffect(() => {
    const requested = params.get('exercise')
    if (requested) { setExId(requested); document.getElementById('exercise-progress')?.scrollIntoView({ block: 'start' }) }
  }, [params])
  const [exMetric, setExMetric] = useState('top')
  const workouts = S.workouts
  const displayUnit = S.displayUnit || 'kg'
  const displayMass = useCallback(value => toDisplayMass(value, displayUnit), [displayUnit])

  const bwPts = useMemo(() => {
    let raw = S.bodyweight
    if (range > 0) {
      const cutoff = Date.now() - range * 86400000
      raw = raw.filter(b => new Date(b.d).getTime() >= cutoff)
    }
    return raw.map(b => ({ t: new Date(b.d).getTime(), y: displayMass(b.w), d: b.d }))
  }, [S.bodyweight, range, displayMass])

  const volPts = useMemo(() => {
    return [...workouts].reverse().map(w => ({
      t: w.start || new Date(w.d).getTime(),
      y: displayMass(workoutVolume(w)),
      d: w.d
    }))
  }, [workouts, displayMass])

  const totalVolume = useMemo(() => workouts.reduce((sum, w) => sum + workoutVolume(w), 0), [workouts])
  const now = Date.now()
  const kind = displayScale(S)
  const hd = scaleName(kind)

  const bw30 = S.bodyweight.filter(b => new Date(b.d).getTime() > now - 30 * 86400000)
  const bwDelta30 = bw30.length > 1 ? bw30[bw30.length - 1].w - bw30[0].w : null
  const displayBwDelta30 = bwDelta30 == null ? null : Math.sign(bwDelta30) * displayMass(Math.abs(bwDelta30))
  const monthW = workouts.filter(w => String(w.d || '').slice(0, 7) === todayISO().slice(0, 7)).length

  const nameOf = id => {
    const ex = EXIDX[id] || workouts.flatMap(w => w.entries).find(e => e.id === id)
    return ex ? exerciseName(ex) : id
  }
  const currentOf = id => {
    for (let i = workouts.length - 1; i >= 0; i--) {
      const en = workouts[i].entries.find(e => e.id === id)
      if (!en) continue
      const mode = metricModeForEntry(en) || modeOf({ id })
      const rows = metricRowsForEntry(en, mode)
      const mx = mode === 'reps' ? bestWeightForEntry(en) : Math.max(0, ...rows.map(s => mode === 'cardio' ? (s.speed || 0) : mode === 'time' ? (s.sec || 0) : (s.w || 0)))
      if (mx > 0) return { mx, unit: mode === 'cardio' ? 'km/h' : mode === 'time' ? 's' : displayUnit }
    }
    return { mx: 0, unit: displayUnit }
  }
  const exHist = [...new Set(workouts.flatMap(w => w.entries.map(e => e.id)))].filter(id => EXIDX[id] || nameOf(id) !== id)
  const exCurrent = Object.fromEntries(exHist.map(id => [id, currentOf(id)]))
  exHist.sort((a, b) => exCurrent[b].mx - exCurrent[a].mx || nameOf(a).localeCompare(nameOf(b)))
  const curEx = exId && exHist.includes(exId) ? exId : exHist[0] || null
  // A completed reps work row is authoritative for strength metrics, even when the parent
  // target also contains timed/cardio work. Entries without reps rows use their selected mode.
  const curMode = curEx ? (() => {
    for (let i = workouts.length - 1; i >= 0; i--) {
      const en = workouts[i].entries.find(e => e.id === curEx)
      if (en) {
        const mode = metricModeForEntry(en)
        if (mode) return mode
      }
    }
    return modeOf({ id: curEx })
  })() : 'reps'
  const curCardio = curMode === 'cardio'
  const curTimed = curMode === 'time'
  const metric = s => curCardio ? (s.speed || 0) : curTimed ? (s.sec || 0) : (s.w || 0)
  const exUnit = curCardio ? 'km/h' : curTimed ? 's' : displayUnit
  let exPts = [], exList = [], exBest = 0
  if (curEx) {
    workouts.forEach(w => {
      const en = w.entries.find(e => e.id === curEx)
      if (en) {
        const loggedMode = metricModeForEntry(en)
        if (loggedMode !== curMode) return
        const doneSets = metricRowsForEntry(en, curMode)
        const mx = curMode === 'reps' ? bestWeightForEntry(en) : Math.max(0, ...doneSets.map(metric))
        if (mx > 0) {
          exPts.push({ t: w.start || w.end || new Date(w.d).getTime(), y: mx, d: w.d, sets: doneSets, target: en.target })
          if (mx > exBest) exBest = mx
        }
      }
    })
    exList = exPts.slice(-5).reverse()
  }
  // Estimated 1RM (issue #18) — only reps-mode training produces one, so cardio and timed
  // work simply have no points and the toggle stays hidden.
  const e1Pts = curEx && curMode === 'reps' ? e1rmSeries(S, curEx) : []
  const e1Best = curEx && curMode === 'reps' ? best1RM(S, curEx) : null
  const showE1 = e1Pts.length > 0
  // Effort on this exercise, per session. It rides on the top-set curve as well as having a
  // curve of its own, because the two only mean something together: the same weight moved
  // with more left in the tank is progress a weight-only chart draws as a flat line.
  const exRir = exPts.map(p => avgRir(p.sets))
  const showEff = exRir.filter(v => v != null).length >= 3
  const effPts = exPts.map((p, i) => (exRir[i] == null ? null : { t: p.t, y: toScale(kind, exRir[i]), d: p.d })).filter(Boolean)
  const onE1 = showE1 && exMetric === 'e1rm'
  const onEff = showEff && exMetric === 'effort'
  const topPts = exPts.map((p, i) => ({
    t: p.t, y: curCardio || curTimed ? p.y : displayMass(p.y), d: p.d,
    // 0 RIR (nothing left) is a full dot, 4+ a faint one; unrated sessions keep the plain line.
    m: exRir[i] == null ? null : 1 - Math.min(4, Math.max(0, exRir[i])) / 4,
    note: exRir[i] == null ? undefined : hd + ' ' + fmtNum(toScale(kind, exRir[i]))
  }))
  const exOpts = [{ value: 'top', label: t('Top set') }]
  if (showE1) exOpts.push({ value: 'e1rm', label: t('Est. 1RM') })
  if (showEff) exOpts.push({ value: 'effort', label: t('Effort') })

  const titles = {overview:t('Progress'),exercises:t('Exercise progress'),muscles:t('Muscle groups worked'),activity:t('Monthly activity'),weight:t('Body weight')}
  return <div className="stats-view fpp-ui-view fpp-screen-stats">
    <AppHeader title={titles[section]} subtitle={section === 'overview' ? t('Progress & history') : undefined} backTo={section === 'overview' ? undefined : '/progress'}
      action={<button className="iconbtn" aria-label={t('History')} onClick={() => nav('/progress/history')}><Icon name="history" /></button>} />
    {section === 'overview' && <>
    <section className="stats-overview" aria-label={t('Stats')}>
      <div><span>{t('Workouts')}</span><b>{workouts.length}</b></div>
      <div><span>{t('This month')}</span><b>{monthW}</b></div>
      <div><span>{t('Week streak')}</span><b>{streakWeeks(S)}</b></div>
      <div><span>{t('Weight 30d')}</span><b style={{ color: bwDelta30 === null ? 'inherit' : bwDeltaColor(bwDelta30, (lastBW(S) || {}).w || 0) }}>{displayBwDelta30 === null ? '—' : (displayBwDelta30 > 0 ? '+' : '') + fmtNum(displayBwDelta30) + ' ' + displayUnit}</b></div>
    </section>

    <WeeklyProgressPreview />
    <TrainingComparisonPreview workout={trainingSessionsByRecent(workouts)[0] || null} />
    <section className="sect"><h2>{t('Details')}</h2><div className="sect-b">{[
      ['/progress/exercises','Exercise progress','chartLine'],['/progress/muscles','Muscle groups worked','person'],['/progress/activity','Monthly activity','calendar'],['/progress/weight','Body weight','target'],['/progress/history','History','history'],['/progress/body','Body measurements','person'],['/progress/photos','Progress photos','camera'],
    ].map(([path,title,icon])=><Row key={path} title={t(title)} icon={icon} accessory="chevron" onClick={()=>nav(path)} />)}</div></section>
    </>}
    {section === 'muscles' && <MuscleBalance S={S} />}
    {section === 'exercises' && <>
    <TipOnce id="e1rm-tip">
      <span>{t('Est. 1RM is a calculated guess from your best set — useful for tracking progress, not a tested max.')}</span>
    </TipOnce>
    <div className="card stats-exercise-card" id="exercise-progress">
      <div className="stats-card-heading">
        <div><h2>{t('Exercise progress')}</h2>{curEx && <span>{nameOf(curEx)}</span>}</div>
        {exBest > 0 && <b>{t('Best:')} {fmtNum(onE1 ? displayMass(e1Best?.est) : (curCardio || curTimed ? exBest : displayMass(exBest)))} {onE1 ? displayUnit : exUnit}</b>}
      </div>
      {exHist.length ? <>
        <div className="stats-exercise-picker">
          <h4 className="sec">{t('Exercise')}</h4>
          <div className="sect-b">
            <SelectRow title="" sheetTitle={t('Exercise progress')} value={curEx} onChange={setExId}
              options={exHist.map(id => ({ value: id, label: nameOf(id) + (exCurrent[id].mx ? ' — ' + fmtNum(exCurrent[id].unit === displayUnit ? displayMass(exCurrent[id].mx) : exCurrent[id].mx) + ' ' + exCurrent[id].unit : '') }))} />
          </div>
        </div>
        {exOpts.length > 1 && <Segmented className="seg-range" value={onEff ? 'effort' : onE1 ? 'e1rm' : 'top'} onChange={setExMetric} options={exOpts} />}
        <div className="chart">
          {onEff
            ? <LineChart points={effPts} h={150} unit={hd} color="var(--yellow)" invert={kind === 'rir'} />
            : <LineChart points={onE1 ? e1Pts.map(point => ({ t: point.t, y: displayMass(point.y), d: point.d })) : topPts} h={150} unit={exUnit} color="var(--blue)" />}
        </div>
        <div className="stats-exercise-history">{exList.map((point, index) => <div key={index}>
          <span>{fmtDate(point.d, true)}</span><b>{point.sets.map(set => setLabel(curEx, set, point.target, displayUnit)).join(' · ')}</b>
        </div>)}</div>
        <div className="small dim stats-exercise-note">
          {onEff ? t('Average effort per workout') : onE1 ? t('Estimated 1RM per workout') : curCardio ? t('Top speed per workout') : curTimed ? t('Longest hold per workout') : t('Best set weight per workout')}
        </div>
        {onE1 && <div className="small dim" style={{ marginTop: 4 }}>
          {t('Best estimate from {0} on {1} — an estimate, not a tested max.', fmtNum(displayMass(e1Best.w)) + ' ' + displayUnit + ' × ' + e1Best.r, fmtDate(e1Best.d, true))}
        </div>}
        {!onEff && !onE1 && showEff && <div className="small dim" style={{ marginTop: 4 }}>
          {t('A fuller dot means less left in the tank — the same weight at a lower {0} is progress the line alone does not show.', hd)}
        </div>}
      </> : <div className="muted small">{t('Finish your first workout to see progress curves here.')}</div>}
    </div>

    </>}
    {section === 'weight' && <>
    <div className="card stats-weight-card">
        <div className="row between" style={{ marginBottom: 8 }}>
          <h2 style={{ margin: 0 }}>{t('Body weight')}</h2>
          <div className="row" style={{ gap: 8 }}>
            <Button size="sm" icon="target" onClick={goalSheet}>{S.targetW ? fmtNum(displayMass(S.targetW)) : t('Goal')}</Button>
            <Button size="sm" icon="plus" onClick={() => bwSheet()}>{t('Log')}</Button>
          </div>
        </div>
        <Segmented className="seg-range" value={range} onChange={setRange}
          options={[{ value: 30, label: '1M' }, { value: 90, label: '3M' }, { value: 365, label: '1Y' }, { value: 0, label: t('All') }]} />
        <div className="chart"><LineChart points={bwPts} h={160} unit={displayUnit} goal={displayMass(S.targetW)} /></div>
    </div>

    <section className="sect"><h2>{t('History')}</h2><div className="sect-b">{[...S.bodyweight].sort((a,b)=>b.d.localeCompare(a.d)).map(entry=><Row key={entry.d} title={fmtDate(entry.d,true)} value={`${fmtNum(displayMass(entry.w))} ${displayUnit}`} accessory="chevron" onClick={()=>bwSheet({date:entry.d})} />)}</div></section>
    </>}
    {section === 'activity' && <>
    <div className="cols">
        <div className="card stats-activity-card">
          <h2>{t('Monthly activity')} <span className="dim" style={{ textTransform: 'none', letterSpacing: 0 }}>· {t('by time trained')}</span></h2>
          <Heatmap S={S} onDay={iso => { const ws = workouts.filter(w => w.d === iso); if (ws.length === 1) workoutDetailSheet(ws[0]); else if (ws.length) calendarSheet(iso) }} />
        </div>
        <EffortCard S={S} />
    </div>

    <div className="card stats-volume-card">
        <h2>{t('Total Volume Lifted')}</h2>
        <div className="chart"><LineChart points={volPts} h={140} unit={displayUnit} color="var(--purple)" /></div>
        <div className="small dim stats-volume-total">
          {t('Total all-time volume: ')} <b className="accent">{fmtNum(displayMass(totalVolume))} {displayUnit}</b>
        </div>
    </div>
    </>}
  </div>
}
export function ExerciseProgressSection(){return <ProgressSections section="exercises" />}
export function MuscleProgressSection(){return <ProgressSections section="muscles" />}
export function ActivityProgressSection(){return <ProgressSections section="activity" />}
export function WeightProgressSection(){return <ProgressSections section="weight" />}
