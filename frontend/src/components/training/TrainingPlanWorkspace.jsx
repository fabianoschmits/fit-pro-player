import { estimateWorkoutDuration } from '../../lib/workout-duration.js'
import { effectiveRoutine } from '../../lib/history.js'
import { getWeekStart, addCalendarDays } from '../../lib/weekly-progress-calendar.js'
import { DAYN, DAYS, exCount } from '../../lib/format.js'
import { routineName } from '../../lib/starter.js'
import { t } from '../../lib/i18n.js'
import RoutineMuscleThumb from '../RoutineMuscleThumb.jsx'
import Icon from '../Icon.jsx'
import { Button, ActionMenu } from '../ui.jsx'
import { useState } from 'react'
import './mobile-training.css'
const WEEK = [1, 2, 3, 4, 5, 6, 0]
export function PlanWeek({ state = undefined, onDay = undefined, disableRest = false, updates = {}, variant = 'personal' }) {
  return <section className={variant === 'professional' ? 'professional-editable-week' : undefined} aria-label={t('Week schedule')}><h4 className="sec">{t('Week schedule')}</h4><div className="plan-week-card"><div className="plan-week-grid">
    {WEEK.map(day => { const routine = state.trainingCycles?.length ? effectiveRoutine(state, addCalendarDays(getWeekStart(new Date()), (day + 6) % 7)) : state.routines.find(r => r.id === state.week[day]); return <div key={day} className="plan-day-column">
      <span className="plan-day-marker">{routine?.assigned && <span className="plan-day-professional"><Icon name="shield" /><span>Prof.</span></span>}</span>
      <button className={'plan-day' + (routine ? ' on' : '') + (routine?.assigned ? ' professional' : '')} disabled={!onDay || (disableRest && !routine)} aria-label={`${t(DAYN[day])}: ${routine ? routineName(routine) : t('Rest')}`} onClick={() => onDay?.(day)}>
        <span className="plan-day-label">{t(DAYS[day])}</span><span className="plan-day-icon">{routine ? <RoutineMuscleThumb routine={routine} body={state.body} /> : <Icon name="moon" />}</span><span className="plan-day-name">{routine ? routineName(routine) : t('Rest')}</span>
      </button>
      <span className="plan-day-marker plan-day-update">{updates[day] && 'Atualizado'}</span>
    </div> })}
  </div></div></section>
}
export function RoutineList({ state = undefined, onOpen = undefined, onAdd = undefined, routines = state.routines, title = t('Routines'), className = '', pageSize = 5, renderRoutineDetails = undefined, variant = 'personal', onRoutineAction = undefined }) {
  const [visible, setVisible] = useState(pageSize)
  const shown = routines.slice(0, visible)
  return <section className={className} aria-label={title}><div className="row between plan-section-head"><h4 className="sec">{title}</h4>{onAdd && <Button size="sm" variant="tinted" icon="plus" onClick={onAdd}>{t(variant === 'professional' ? 'New workout' : 'New')}</Button>}</div>
    <div className="list plan-routine-list">{shown.map(routine => {
      const assignedDays = WEEK.filter(day => state?.week?.[day] === routine.id);
      return <div className={variant === 'professional' ? 'professional-routine-row' : 'plan-routine-row'} key={routine.id}><button className="item" onClick={() => onOpen(routine.id)}>
        <span className="lrow-i"><RoutineMuscleThumb routine={routine} body={state.body} /></span>
        <span className="grow">
          <span className="tt">{routineName(routine)}</span>
          <span className="ss">{exCount(routine.ex.length)}{variant==='professional' && <> · {routine.ex.reduce((n,e)=>n+Number(e.sets||0),0)} {t('Sets')} · ~{Math.ceil(estimateWorkoutDuration(routine.ex,state)/60)} min</>}</span>{variant==='professional'&&!assignedDays.length&&<span className="ss">{t('Not included in delivery')}</span>}
        </span>
        {assignedDays.length > 0 && (
          <span className={`routine-assigned-days count-${Math.min(assignedDays.length, 7)}`}>
            {assignedDays.map(day => <span key={day} className="routine-assigned-day" aria-label={t(DAYN[day])}>{t(assignedDays.length > 1 ? DAYS[day] : DAYN[day])}</span>)}
          </span>
        )}
        <Icon name="chevronRight" />
      </button>{onRoutineAction&&<ActionMenu label={t('More')} items={['duplicate','remove'].map(action=>({id:action,label:t(action==='duplicate'?'Duplicate':'Remove'),icon:action==='duplicate'?'clipboard':'trash',onSelect:()=>onRoutineAction(action,routine.id)}))}/>}{renderRoutineDetails?.(routine)}</div>
    })}</div>
    {routines.length > shown.length && <Button className="plan-show-more" variant="ghost" onClick={() => setVisible(count => count + pageSize)}>{t("Show more")}</Button>}
  </section>
}
export default function TrainingPlanWorkspace({ state = undefined, onDay = undefined, onOpen = undefined, onAdd = undefined, routines = undefined, routineTitle = undefined, children = undefined, renderRoutineDetails = undefined, variant = 'personal', onRoutineAction = undefined }) {
 return <div className="training-plan-workspace"><div className="cols plan-cols"><RoutineList state={state} onOpen={onOpen} onAdd={onAdd} routines={routines} variant={variant} onRoutineAction={onRoutineAction} renderRoutineDetails={renderRoutineDetails} title={routineTitle} className="created-workouts" /><PlanWeek state={state} onDay={onDay} variant={variant} /></div>{children}</div>
}
