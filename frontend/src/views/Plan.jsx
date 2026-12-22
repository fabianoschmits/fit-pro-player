import { getWeekStart, addCalendarDays } from '../lib/weekly-progress-calendar.js'
import PeriodizationContext from '../components/training/PeriodizationContext.jsx'
import { resolvePeriodizedPlan } from '../lib/training-periodization-core.js'
import { beginPersonalRoutineJourney } from '../lib/insights-journeys.js'
import { hasAssignedProgram } from '../lib/assigned-program.js'
import { PlanWeek, RoutineList } from '../components/training/TrainingPlanWorkspace.jsx'
import PlanLibrary from '../components/training/PlanLibrary.jsx'
import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { routineId, todayISO } from '../lib/format.js'
import { t } from '../lib/i18n.js'
import { effectiveRoutineId } from '../lib/history.js'
import { ensureStarterRoutines } from '../lib/starter.js'
import { planSetupProgress } from '../lib/ux.js'
import { dayAssignSheet, dayOverrideSheet, planToolsSheet } from '../sheets.jsx'
import Icon from '../components/Icon.jsx'
import { DEFAULT_GLYPH } from '../lib/glyphs.js'
import PlanProgress from '../components/PlanProgress.jsx'
import PlanWizard from '../components/PlanWizard.jsx'
import { ActionMenu, Button } from '../components/ui.jsx'
import AppHeader from '../components/AppHeader.jsx'

const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 0]
const DEFAULT_DAYS = [1, 3, 5]

export default function Plan() {
  const nav = useNavigate()
  const location = useLocation()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const [editingProfile, setEditingProfile] = useState(() => new URLSearchParams(location.search).get('profile') === 'edit')
  const [updatedDays, setUpdatedDays] = useState({})
  const receiveUpdates = useCallback(updates => setUpdatedDays(updates), [])


  if (!S.onboardingDone || editingProfile) {
    const closeEditor = () => { setEditingProfile(false); nav('/plan', { replace: true }) }
    return <><PlanLibrary /><PlanWizard editing={editingProfile} onCancel={closeEditor} onDone={closeEditor} /></>
  }

  const addRoutine = () => {
    const suffix = String.fromCharCode(65 + Math.min(S.routines.length, 25))
    const r = { id: routineId(), name: `${t('Routine')} ${suffix}`, emoji: DEFAULT_GLYPH, ex: [] }
    beginPersonalRoutineJourney(r.id,{hasName:Boolean(r.name)})
    update(state => { state.routines.push(r) })
    nav('/plan/r/' + r.id)
  }

  const today = todayISO()
  const period = resolvePeriodizedPlan(S, today)
  const displayed = S
  const planProgress = planSetupProgress(S)
  const mode = S.planMode === 'daily' ? 'daily' : 'weekly'
  const usingProfessionalPlan = hasAssignedProgram(S)
  const headerTitle = usingProfessionalPlan
    ? (S.activeLibraryTitle || 'Plano profissional')
    : mode === 'weekly' ? 'Seu plano semanal' : 'Seu plano diário'
  const headerSubtitle = usingProfessionalPlan
    ? 'Plano profissional ativo'
    : mode === 'daily' ? 'Organize seus treinos para começar quando quiser.' : t('Your weekly routine')

  const switchMode = nextMode => {
    if (nextMode === mode) return
    const currentId = effectiveRoutineId(S, today)
    update(state => {
      state.planMode = nextMode
      if (nextMode === 'weekly') {
        const hasWeek = WEEK_DAYS.some(day => state.week[day] && state.routines.some(r => r.id === state.week[day]))
        if (!hasWeek) {
          const ready = state.routines.length ? state.routines : ensureStarterRoutines(state)
          DEFAULT_DAYS.forEach((day, index) => { if (ready[index]) state.week[day] = ready[index].id })
        }
      } else if (state.dayPlan[today] === undefined && currentId) {
        state.dayPlan[today] = currentId
      }
    })
  }

  const selectDay = day => {
    if (period) return dayOverrideSheet(addCalendarDays(getWeekStart(new Date(), period.cycle.timeZone), (day + 6) % 7))
    if (!usingProfessionalPlan) return dayAssignSheet(day)
    const routine = S.routines.find(item => item.id === S.week[day] && item.assigned)
    if (routine) nav('/plan/r/' + routine.id)
  }

  const personalRoutines = S.routines.filter(routine => !routine.assigned)

  return <div className="plan-view page-scenery fpp-ui-view fpp-screen-plan">
    <AppHeader
      title={headerTitle}
      subtitle={headerSubtitle === headerTitle ? undefined : headerSubtitle}
      action={<div className="fpp-action-group"><Button variant="primary" icon="plus" onClick={addRoutine}>{t('New workout')}</Button><ActionMenu label={t('More')} items={[
        { id:'profile',label:t('Edit'),icon:'person',disabled:usingProfessionalPlan,onSelect:()=>{setEditingProfile(true);nav('/plan?profile=edit')} },
        { id:'tools',label:t('Tools'),icon:'gear',onSelect:planToolsSheet },
      ]} /></div>}
    />
    <button type="button" className="lrow tap" onClick={() => nav('/plan/periodization')}>{t('Training cycles')}<Icon name="chevronRight" /></button>
    <PeriodizationContext metadata={period?.metadata} />

    {planProgress && <PlanProgress progress={planProgress} />}

    {(period || mode === 'weekly') && <div className="training-plan-workspace"><PlanWeek state={displayed} updates={updatedDays} onDay={selectDay} disableRest={usingProfessionalPlan && !period} /></div>}

    <PlanLibrary onUpdates={receiveUpdates}>
      <RoutineList state={S} onOpen={id => nav('/plan/r/' + id)} routines={personalRoutines} title="Seus treinos criados" className="created-workouts" />
    </PlanLibrary>

    <details className="plan-mode-section"><summary>{t('Plan style')}</summary>
      <div className="plan-mode-card fpp-panel-content">
        {usingProfessionalPlan ? <div className="plan-professional-mode"><strong>Plano profissional ativo</strong><small>A prescrição é protegida. Escolha outro plano na sua biblioteca para alterar o que você executa.</small></div> : <><div><strong>{t('Change plan mode')}</strong><small>{t('Your profile, routines and history are kept in both modes.')}</small></div>
          <div className="plan-mode-options" role="group" aria-label={t("Plan style")}>
            <button type="button" className={mode === 'weekly' ? 'on' : ''} aria-pressed={mode === 'weekly'} onClick={() => switchMode('weekly')}><Icon name="calendar" /><span>{t('Weekly plan')}</span>{mode === 'weekly' && <Icon name="check" />}</button>
            <button type="button" className={mode === 'daily' ? 'on' : ''} aria-pressed={mode === 'daily'} onClick={() => switchMode('daily')}><Icon name="dumbbell" /><span>{t('Daily plan')}</span>{mode === 'daily' && <Icon name="check" />}</button>
          </div></>}
      </div>
    </details>
  </div>
}
