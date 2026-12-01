import BmiModal from '../components/BmiModal.jsx'
import { currentProfileWeight } from '../lib/profile.js'
import { calculateBmi } from '../lib/bmi.js'
import { profileMotivationMessage } from '../lib/profile-motivation.js'
import PeriodizationContext from '../components/training/PeriodizationContext.jsx'
import { resolvePeriodizedPlan } from '../lib/training-periodization-core.js'
import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useStore } from '../store/useStore.js'
import { maybeOpenPwaInstallPrompt } from '../components/PwaInstallPrompt.jsx'
import { exOr, exerciseName } from '../lib/exercises.js'
import { effectiveRoutine, effectiveRoutineId, streakWeeks, lastBW, workoutVolume, setsDone, setsDoneActive } from '../lib/history.js'
import { fmtNum, fmtDate, fmtDur, fmtTrainingVolume, todayISO, isoOf, DAYS, exCount, sentenceCase, workoutDuration } from '../lib/format.js'
import { t, dateLocale } from '../lib/i18n.js'
import { planSetupProgress } from '../lib/ux.js'
import { bwSheet, goalSheet, dayOverrideSheet, calendarSheet, startFlow, loadStarterPlan, bwDeltaColor, repeatWorkout, WorkoutRow, workoutDetailSheet } from '../sheets.jsx'
import LineChart from '../components/LineChart.jsx'
import Icon from '../components/Icon.jsx'
import { Button } from '../components/ui.jsx'
import { routineName } from '../lib/starter.js'
import PlanProgress from '../components/PlanProgress.jsx'
import { toDisplayMass } from '../lib/mass.js'
import { trainingComparisonHref } from '../components/training/TrainingComparisonPreview.jsx'
import { useWeeklyClock } from '../lib/use-weekly-clock.js'
import { useWeeklyHistory } from '../lib/use-weekly-history.js'
import { buildWeeklyPreview } from '../lib/weekly-progress-core.js'
import { addCalendarDays, calendarDate, getWeekStart, isCalendarDate } from '../lib/weekly-progress-calendar.js'
import '../home-weekly.css'

function nextPlannedWorkout(S, from) {
  for (let offset = 1; offset <= 14; offset++) {
    const date = new Date(from)
    date.setDate(from.getDate() + offset)
    const iso = isoOf(date)
    const routine = effectiveRoutine(S, iso)
    if (routine?.ex?.length) return { date, iso, routine }
  }
  return null
}

function SessionMetrics({ workout, unit = undefined }) {
  return <div className="home-now-metrics">
    <span><small>{t('Duration')}</small><b>{fmtDur(Math.max(0, (workout.end || workout.start) - workout.start))}</b></span>
    <span><small>{t('Sets')}</small><b>{setsDone(workout)}</b></span>
    <span><small>{t('Volume')}</small><b>{fmtTrainingVolume(workoutVolume(workout), unit).replace(/^Volume: /, '')}</b></span>
  </div>
}

export default function Home() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const location = useLocation()
  const { now, online, timeZone } = useWeeklyClock(S.profile?.timeZone || S.reminder?.tz)
  const { workouts, availability, scopeKey } = useWeeklyHistory(online)
  const currentWeek = getWeekStart(now, timeZone)
  const restored = location.state?.homeWeek
  const [selection, setSelection] = useState(() => restored?.scopeKey === scopeKey && isCalendarDate(restored.week) ? restored : null)
  const selectedWeek = selection?.scopeKey === scopeKey ? selection.week : currentWeek
  const weekOffset = Math.round((Date.parse(selectedWeek) - Date.parse(currentWeek)) / 604800000)
  const setWeekOffset = value => {
    const offset = typeof value === 'function' ? value(weekOffset) : value
    setSelection(offset === 0 ? null : { week: addCalendarDays(currentWeek, offset * 7), scopeKey })
  }
  const canComparePeriods = availability.canComparePeriods
  const summary = useMemo(() => buildWeeklyPreview({ workouts, weekStart: selectedWeek, now, timeZone, canComparePeriods }), [workouts, selectedWeek, now, timeZone, canComparePeriods])
  const [weightExpanded, setWeightExpanded] = useState(false)
  const reducedMotion = useReducedMotion()
  const lightTheme = S.theme === 'light'
  const toggleTheme = () => update(s => { s.theme = lightTheme ? 'dark' : 'light' })
  const themeIcon = lightTheme ? 'moon' : 'sun'
  const themeLabel = lightTheme ? t('Dark') : t('Light')

  useEffect(() => maybeOpenPwaInstallPrompt(), [S.onboardingDone, S.pwaInstallPrompt])

  const today = new Date()
  const isoToday = todayISO()
  const routine = effectiveRoutine(S, isoToday)
  const todayWorkout = [...S.workouts].reverse().find(workout => workout.d === isoToday) || null
  const nextWorkout = nextPlannedWorkout(S, today)
  const bw = lastBW(S)
  const prevBW = S.bodyweight.length > 1 ? S.bodyweight[S.bodyweight.length - 2] : null
  const delta = bw && prevBW ? bw.w - prevBW.w : null
  const lastWorkout = S.workouts.length ? S.workouts[S.workouts.length - 1] : null
  const recentWorkouts = [...S.workouts].reverse().slice(0, 2)
  const planProgress = planSetupProgress(S)
  const displayUnit = S.displayUnit || 'kg'
  const displayMass = value => toDisplayMass(value, displayUnit)

  const monday = new Date(`${selectedWeek}T12:00:00`)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  const doneDays = new Set(weekOffset <= 0 ? summary.days.filter(day => day.workouts > 0).map(day => day.date) : [])
  const strip = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday)
    date.setDate(monday.getDate() + i)
    const iso = isoOf(date)
    const effectiveId = availability.scopeMatches ? effectiveRoutineId(S, iso) : null
    const override = S.dayPlan[iso] !== undefined
    const done = doneDays.has(iso)
    const dot = done ? ' done' : override && effectiveId ? ' ovr' : effectiveId ? ' plan' : ''
    strip.push(<button type="button" key={iso} className={'wday' + (iso === calendarDate(now, timeZone) ? ' today' : '')} onClick={() => dayOverrideSheet(iso)}
      aria-label={date.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}>
      <span className="lbl">{t(DAYS[date.getDay()])}</span><span className="num">{date.getDate()}</span><span className={'dot' + dot} />
    </button>)
  }
  const weekLabel = weekOffset === 0
    ? t('This week')
    : `${monday.getDate()} ${monday.toLocaleDateString(dateLocale(), { month: 'short' })} - ${sunday.getDate()} ${sunday.toLocaleDateString(dateLocale(), { month: 'short' })}`
  const workoutsThisWeek = summary.metrics.workouts
  const plannedPerWeek = resolvePeriodizedPlan(S, isoToday) ? Array.from({ length: 7 }, (_, day) => { const date = new Date(monday); date.setDate(monday.getDate() + day); return effectiveRoutineId(S, isoOf(date)) }).filter(Boolean).length : S.planMode === 'daily' ? 0 : Object.keys(S.week).filter(key => S.week[key]).length
  const bwPoints = S.bodyweight.slice(-90).map(entry => ({ t: new Date(entry.d).getTime(), y: displayMass(entry.w), d: entry.d, iso: entry.d }))
  const weightStart = bwPoints[0]
  const weightTrend = weightStart && bw ? bw.w - S.bodyweight.slice(-90)[0].w : null
  const chartHeight = weightExpanded ? 228 : 104
  /** @type {import('framer-motion').Transition} */
  const weightTransition = { type: 'spring', duration: 0.42, bounce: 0 }

  const active = S.active
  const activeTotal = active?.entries.reduce((count, entry) => count + entry.sets.length, 0) || 0
  const activeDone = setsDoneActive(active)
  const activeIndex = active?.entries.length ? Math.min(active.cur || 0, active.entries.length - 1) : -1
  const activeEntry = activeIndex >= 0 ? active.entries[activeIndex] : null
  const matchingPrevious = routine?.id
    ? [...S.workouts].reverse().find(workout => workout.routineId === routine.id || workout.name === routineName(routine))
    : null
  const routineMuscles = routine?.ex
    ? [...new Set(routine.ex.map(entry => exOr(entry.id).tg || exOr(entry.id).bp).filter(Boolean))].slice(0, 3)
    : []

  const renderNow = () => {
    if (active) return <section className="home-now home-now--active">
      <div className="home-now-top">
        <span className="home-now-kicker">{t('{0} — in progress', active.name)}</span>
      </div>
      <h2>{active.name}</h2><PeriodizationContext metadata={active.periodization} />
      <div className="home-now-context">
        {activeEntry ? <><b>{t('Exercise {0} / {1}', activeIndex + 1, active.entries.length)}</b><span>{exerciseName(exOr(activeEntry.id))}</span></> : <span>{t('Freestyle workout — add your first exercise.')}</span>}
      </div>
      <div className="home-now-progress"><i style={{ '--progress': activeTotal ? activeDone / activeTotal : 0 }} /></div>
      <div className="home-now-progress-label"><span>{t('{0} sets', `${activeDone}/${activeTotal}`)}</span></div>
      <div className="home-now-actions fpp-spaced-actions">
        <Button variant="primary" icon={active.start ? 'play' : 'timer'} onClick={() => nav('/workout')}>{active.start ? t('Resume') : t('Start workout')}</Button>
      </div>
    </section>

    if (todayWorkout) return <section className="home-now home-now--done">
      <div className="home-now-top">
        <span className="home-now-kicker">{t('Workout complete!')}</span>
      </div>
      <h2>{todayWorkout.name}</h2>
      <SessionMetrics workout={todayWorkout} unit={displayUnit} />
      {nextWorkout && <div className="home-next-session"><span>{t('Next')}</span><b>{routineName(nextWorkout.routine)}</b><small>{fmtDate(nextWorkout.iso, true)}</small></div>}
      <div className="home-now-actions fpp-spaced-actions">
        <Button variant="plain" size="sm" onClick={() => workoutDetailSheet(todayWorkout)}>{t('Details')}</Button>
        <Button variant="ghost" size="sm" onClick={() => nav(trainingComparisonHref(todayWorkout.id))}>{t('Ver músculos treinados')}</Button>
      </div>
    </section>

    if (routine?.ex?.length) return <section className="home-now home-now--planned">
      <div className="home-now-top">
        <span className="home-now-kicker">{t("Today's plan")}</span>
      </div>
      <h2>{routineName(routine)}</h2><PeriodizationContext metadata={resolvePeriodizedPlan(S, isoToday)?.metadata} />
      <div className="home-now-context home-now-context--wrap">
        <b>{exCount(routine.ex.length)}</b>
        {routineMuscles.map(muscle => <span key={muscle}>{sentenceCase(t(muscle))}</span>)}
      </div>
      {matchingPrevious && workoutDuration(matchingPrevious) > 0 && <div className="home-last-session"><span>{t('Last time')}</span><b>{fmtDur(workoutDuration(matchingPrevious))}</b><small>{fmtDate(matchingPrevious.d, true)}</small></div>}
      <div className="home-now-actions fpp-spaced-actions">
        <Button variant="primary" icon="play" onClick={() => startFlow(routine.id)}>{t('Start {0}', routineName(routine))}</Button>
      </div>
    </section>

    if (routine) return <section className="home-now home-now--rest">
      <div className="home-now-top"><span className="home-now-kicker">{t("Today's plan")}</span></div>
      <h2>{routineName(routine)}</h2><PeriodizationContext metadata={resolvePeriodizedPlan(S, isoToday)?.metadata} />
      <p>{t('No exercises yet — add your first one.')}</p>
      <div className="home-now-actions fpp-spaced-actions">
        <Button variant="primary" icon="plus" onClick={() => nav('/plan/r/' + routine.id)}>{t('Add exercise')}</Button>
      </div>
    </section>

    if (!S.routines.length) return <section className="home-now home-now--setup">
      <div className="home-now-top"><span className="home-now-kicker">{t('Welcome!')}</span></div>
      <h2>{t('Build my own plan')}</h2>
      <p>{t('Set up your weekly routine to get going — or load a ready-made Push / Pull / Legs plan.')}</p>
      <div className="home-now-actions fpp-spaced-actions">
        <Button variant="primary" icon="plus" onClick={() => nav('/plan')}>{t('Build my own plan')}</Button>
        <Button variant="plain" onClick={() => { loadStarterPlan(); nav('/plan') }}>{t('Load starter plan (PPL)')}</Button>
      </div>
    </section>

    return <section className="home-now home-now--rest">
      <div className="home-now-top"><span className="home-now-kicker">{t('Rest today')}</span></div>
      <h2>{nextWorkout ? routineName(nextWorkout.routine) : t('Freestyle')}</h2>
      <div className="home-now-context home-now-context--rest">
        {nextWorkout ? <span>{t('Next workout')} · {fmtDate(nextWorkout.iso, true)} · {exCount(nextWorkout.routine.ex.length)}</span> : <span>{t('Freestyle workout — add your first exercise.')}</span>}
      </div>
      <div className="home-now-actions home-now-actions--rest">
        {lastWorkout && <Button size="sm" variant="primary" onClick={() => repeatWorkout(lastWorkout)}>{t('Repeat {0}', lastWorkout.name)}</Button>}
        <Button size="sm" variant={lastWorkout ? 'plain' : 'primary'} onClick={() => nav('/workout')}>{lastWorkout ? t('Start another workout') : t('Start workout')}</Button>
      </div>
    </section>
  }

  return <div className="narrow home-view fpp-ui-view fpp-screen-home">
    <div className="hdr home-titlebar">
      <div><h1>{t('Today')}</h1><div className="sub">{today.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}</div></div>
      <button
        type="button"
        className="iconbtn home-theme-toggle"
        onClick={toggleTheme}
        aria-label={themeLabel}
        title={themeLabel}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={themeIcon}
            className="home-theme-toggle-icon"
            initial={reducedMotion ? false : { opacity: 0, scale: .72, rotate: lightTheme ? -28 : 28 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: .72, rotate: lightTheme ? 28 : -28 }}
            transition={reducedMotion ? { duration: 0 } : { type: 'spring', duration: .28, bounce: 0 }}
          >
            <Icon name={themeIcon} />
          </motion.span>
        </AnimatePresence>
      </button>
    </div>

    <div data-home-section="next-action">{renderNow()}</div>
    {S.motivationTone !== 'off' && <details className="home-motivation"><summary>{profileMotivationMessage(today.getDate())}</summary><p>{t('One workout at a time.')}</p></details>}
    {planProgress && <PlanProgress progress={planProgress} />}

    <section className="home-week-block" data-home-section="week-progress">
      <div className="home-section-head">
        <div><h2>{weekLabel}</h2><span aria-live="polite" data-home-week-count>{availability.status === 'loading' ? t('Updating your history…') : weekOffset > 0 ? t('Future day') : <>
          {(workoutsThisWeek > 0 || availability.canShowEmpty) && (weekOffset < 0 && workoutsThisWeek === 0 ? t('No workouts in this period yet.') : <>{workoutsThisWeek}{weekOffset === 0 && plannedPerWeek ? ` / ${plannedPerWeek}` : ''} {t(weekOffset === 0 ? 'Workouts' : 'Completed workouts')}{weekOffset === 0 && availability.scopeMatches && <> · {t('{0} week streak', streakWeeks(S))}</>}</>)}
          {availability.updating ? <> · {t('Updating your history…')}</> : !availability.historyComplete ? <> · {t(availability.unavailable ? 'Your history is not available on this device yet.' : 'History partially available.')}</> : null}
        </>}</span></div>
        <div className="home-week-actions">
          <button className="iconbtn" onClick={() => setWeekOffset(offset => offset - 1)} aria-label={t('Previous week')}><Icon name="chevronLeft" /></button>
          <button className="iconbtn" onClick={() => setWeekOffset(0)} aria-label={t('This week')} disabled={weekOffset === 0}><Icon name="dot" /></button>
          <button className="iconbtn" onClick={() => setWeekOffset(offset => offset + 1)} aria-label={t('Next week')}><Icon name="chevronRight" /></button>
          <button className="iconbtn" onClick={() => calendarSheet()} aria-label={t('Toggle month calendar')}><Icon name="calendar" /></button>
        </div>
      </div>
      <div className="week home-week-strip">{strip}</div>
      {selectedWeek <= currentWeek && <Link className="home-week-summary-link" to={`/progress/weekly?week=${calendarDate(selectedWeek, timeZone)}`} state={{ weeklyBackTo: '/home', homeWeek: { week: selectedWeek, scopeKey } }}>
        <Icon name="chart" /><span>{t('View weekly summary')}</span><Icon name="chevronRight" />
      </Link>}
    </section>

    <motion.section layout={!reducedMotion} transition={weightTransition} data-home-section="secondary-progress" className={'home-weight-block' + (weightExpanded ? ' is-expanded' : '')}>
      <div className="home-section-head">
        <div><h2><Link to="/progress/weight">{t('Body weight')}</Link></h2>{bw && <span>{fmtDate(bw.d, true)}</span>}</div>
        <div className="row home-weight-actions">
          <Button size="sm" variant="ghost" onClick={async () => (await import('../store/useUI.js')).useUI.getState().openSheet(close => <BmiModal bmi={calculateBmi(currentProfileWeight(S), S.profile?.heightCm)} heightCm={S.profile?.heightCm} weightKg={currentProfileWeight(S)} unit={displayUnit} close={close} />, { className: 'bmi-sheet' })}>{t('BMI')}</Button>
          <Button size="sm" variant="ghost" icon="target" onClick={goalSheet}>{S.targetW ? fmtNum(displayMass(S.targetW)) : t('Goal')}</Button>
          <Button size="sm" variant="tinted" icon="plus" onClick={() => bwSheet()}>{t('Log')}</Button>
          {bw && <button type="button" className="home-weight-expand" aria-expanded={weightExpanded} aria-label={t(weightExpanded ? 'Collapse' : 'Expand')} onClick={() => setWeightExpanded(expanded => !expanded)}>
            <Icon name={weightExpanded ? 'chevronUp' : 'chevronDown'} />
          </button>}
        </div>
      </div>
      {bw ? <>
        <div className="home-weight-reading">
          <button type="button" onClick={() => bwSheet({ date: bw.d || isoToday })} title={t('Edit current weight')} aria-label={t('Edit current weight')}>
            <strong>{fmtNum(displayMass(bw.w))}</strong><span>{displayUnit}</span>
          </button>
          {!!delta && <span style={{ color: bwDeltaColor(delta, bw.w) }}><Icon name={delta > 0 ? 'arrowUp' : 'arrowDown'} />{fmtNum(displayMass(Math.abs(delta)))} {displayUnit}</span>}
          {S.targetW && <small><Icon name="target" />{Math.abs(S.targetW - bw.w) < 0.05 ? t('reached!') : t(S.targetW > bw.w ? '{0} to gain' : '{0} to lose', `${fmtNum(displayMass(Math.abs(S.targetW - bw.w)))} ${displayUnit}`)}</small>}
        </div>
        <motion.div layout={!reducedMotion} transition={weightTransition} className="chart home-weight-chart">
          <LineChart points={bwPoints} h={chartHeight} unit={displayUnit} goal={displayMass(S.targetW)} animateGeometry={!reducedMotion} onPointEdit={point => bwSheet({ date: point.iso || point.d || isoToday })} />
        </motion.div>
        {weightExpanded && <motion.div className="home-weight-details" initial={reducedMotion ? false : { opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={reducedMotion ? undefined : { opacity: 0, y: -3 }} transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}>
          <span><small>{t('Progress')}</small><b style={{ color: weightTrend == null ? 'var(--label)' : bwDeltaColor(weightTrend, bw.w) }}>{weightTrend == null || Math.abs(weightTrend) < 0.05 ? '—' : `${weightTrend > 0 ? '+' : '−'}${fmtNum(displayMass(Math.abs(weightTrend)))} ${displayUnit}`}</b></span>
          <span><small>{t('Goal')}</small><b>{S.targetW ? `${fmtNum(displayMass(S.targetW))} ${displayUnit}` : '—'}</b></span>
          <span><small>{t('Last time')}</small><b>{weightStart ? fmtDate(weightStart.iso, true) : '—'}</b></span>
        </motion.div>}
      </> : <div className="home-weight-empty"><span>{t("No entries yet — log your weight to start the curve. It's also asked before every workout.")}</span><Button size="sm" variant="primary" icon="plus" onClick={() => bwSheet()}>{t('Log')}</Button></div>}
    </motion.section>

    {recentWorkouts.length > 0 && <section className="home-recent-block">
      <div className="home-section-head">
        <div><h2>{t('Recent workouts')}</h2><span>{t(S.workouts.length === 1 ? '{0} workout total' : '{0} workouts total', S.workouts.length)}</span></div>
        <Button size="sm" variant="ghost" trailingIcon="chevronRight" onClick={() => nav('/history')}>{t('All')}</Button>
      </div>
      <div className="list home-recent-list">{recentWorkouts.map(workout => <WorkoutRow key={workout.id} w={workout} onClick={() => workoutDetailSheet(workout)} />)}</div>
    </section>}
  </div>
}
