import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { professionalDate } from '../../../lib/professional-ux.js'
import { t } from '../../../lib/i18n.js'
import { buildProfessionalStudentSummary } from '../../../lib/professional-student-view-model.js'
import { BODY_MEASUREMENT_BY_ID } from '../../../lib/body-measurements.js'
import { weeklyExerciseCatalog, exerciseName } from '../../../lib/exercises.js'
import { addCalendarDays } from '../../../lib/weekly-progress-calendar.js'
import { professionalStudentSectionLocation } from '../../../lib/professional-workspace-navigation.js'
import LineChart from '../../LineChart.jsx'
import WeeklyActivityChart from '../../training/weekly/WeeklyActivityChart.jsx'
import WeeklyProgressComparison from '../../training/weekly/WeeklyProgressComparison.jsx'
import WeeklyMuscleSummary from '../../training/weekly/WeeklyMuscleSummary.jsx'
import WeeklyPerformanceSummary from '../../training/weekly/WeeklyPerformanceSummary.jsx'
import { StudentWeekMetrics } from './ProfessionalStudentOverview.jsx'
import { Button } from '../../ui.jsx'
export default function ProfessionalStudentEvolution({ detail, studentId, insights }) {
 const { state }=useLocation(),nav=useNavigate(),[period,setPeriod]=useState('90'),[measure,setMeasure]=useState(''),[week,setWeek]=useState(undefined),[exercise,setExercise]=useState(null)
 const summary=useMemo(()=>buildProfessionalStudentSummary({detail,insightsContext:insights?.data,weekStart:week}),[detail,insights?.data,week])
 const catalog=useMemo(()=>weeklyExerciseCatalog([]),[])
 const now=Date.now(),cutoff=period==='all'?0:now-Number(period)*86400000
 const points=(rows,key)=>rows.map(row=>({d:row.measured_on,t:Date.parse(row.measured_on+'T12:00:00Z'),y:Number(key?row.measurements_cm?.[key]:row.weight_kg)})).filter(p=>p.t>=cutoff&&Number.isFinite(p.y)&&p.y>0).sort((a,b)=>a.t-b.t)
 const weight=points(detail.weightHistory||[],null),measurements=detail.measurements||[]
 const keys=[...new Set(measurements.flatMap(row=>Object.keys(row.measurements_cm||{})))]
 const selected=measure||keys[0],bodyPoints=points(measurements,selected)
 const chart=(values,unit)=>{
  if(!values.length) return <p className="fpp-empty-inline">{t('No data yet')}</p>
  const first=values[0],last=values.at(-1)
  return <>
   {values.length>1 && <LineChart points={values} unit={unit}/>}
   <p className="student-chart-summary"><strong>{last.y} {unit}</strong><small>{professionalDate(last.d)}</small></p>
   {values.length>1 && <small>{professionalDate(first.d)} · {first.y} {unit}</small>}
  </>
 }
 const openWorkout=id=>{const workout=summary.records.find(w=>w.id===id);if(workout)nav(professionalStudentSectionLocation(studentId,'history')+'&execution='+encodeURIComponent(workout.executionId),{state})}
 return <div className="professional-student-evolution coach-card"><h2>Progresso do aluno</h2><p className="muted">Peso, medidas e treinos compartilhados com você.</p><h3>{t('Body progress')}</h3>
  {!detail.relationshipActive&&<p>{t('Vínculo encerrado')} · {t('Historical snapshot')}</p>}
  <label>{t('Period')}<select value={period} onChange={e=>setPeriod(e.target.value)}>{[['30','30 days'],['90','90 days'],['all','All available']].map(([value,label])=><option key={value} value={value}>{t(label)}</option>)}</select></label>
  <div className="professional-chart-grid"><section className="coach-card"><h3>{t('Weight')}</h3>{chart(weight,'kg')}</section><section className="coach-card"><h3>{t('Body measurements')}</h3>{keys.length>0&&<label>{t('Measurement')}<select value={selected} onChange={e=>setMeasure(e.target.value)}>{keys.map(key=><option key={key} value={key}>{t(BODY_MEASUREMENT_BY_ID[key]?.label||key)}</option>)}</select></label>}{chart(bodyPoints,'cm')}</section></div>
  <h2>{t('Training progress')}</h2><div className="row-actions"><Button onClick={()=>setWeek(addCalendarDays(summary.period.start,-7))}>{t('Previous week')}</Button><Button onClick={()=>setWeek(undefined)}>{t('This week')}</Button></div>
  <p>{professionalDate(summary.period.start)} – {professionalDate(addCalendarDays(summary.period.end,-1))}</p><StudentWeekMetrics summary={summary}/>
  <WeeklyActivityChart summary={summary} onDay={date=>nav(professionalStudentSectionLocation(studentId,'history')+'&from='+date+'&to='+date,{state})}/>
  <WeeklyProgressComparison summary={summary}/>
  <WeeklyPerformanceSummary performance={summary.performance} exerciseCatalog={catalog} onExercise={setExercise}/>
  {exercise&&<section><h3>{exerciseName(catalog.get(exercise)||{id:exercise,n:t('Unknown exercise')})}</h3>{summary.records.filter(w=>w.entries.some(entry=>entry.id===exercise)).map(w=><Button key={w.executionId} variant="ghost" onClick={()=>openWorkout(w.id)}>{w.name||t('Workout')} · {w.completedAt?.slice(0,10)}</Button>)}</section>}
  {summary.muscles.ranking.length>0&&<WeeklyMuscleSummary muscles={summary.muscles} body={detail.profile?.sex==='female'?'female':'male'} workouts={summary.workouts} onWorkout={openWorkout} exerciseCatalog={catalog}/>}
 </div>
}
