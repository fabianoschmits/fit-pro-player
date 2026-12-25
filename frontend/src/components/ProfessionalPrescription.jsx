import { compareTraining } from '../lib/training-comparison.js'
import { weeklyExerciseCatalog, exerciseName } from '../lib/exercises.js'
import { CHECKIN_REASON_LABELS } from '../lib/training-checkin-data.js'
import ExerciseCard from './training/ExerciseCard.jsx'
import { normalizeWeeklyPlan } from '../lib/professional-program.js'
import { t } from '../lib/i18n.js'
import { professionalExecutionDurationMs, professionalExecutionHasRecordedDuration } from '../lib/professional-execution-display.js'

const dayNames = { sunday: 'Domingo', monday: 'Segunda', tuesday: 'Terça', wednesday: 'Quarta', thursday: 'Quinta', friday: 'Sexta', saturday: 'Sábado' }
export const professionalDayLabel = day => t(dayNames[day] || day || '—')
const catalog=weeklyExerciseCatalog([])
const nameOf = id => exerciseName(catalog.get(id) || { id, n: t('Unknown exercise') })

export function ProfessionalPrescription({ plan = {}, entries = undefined, unit = 'kg', avatarSex = undefined }) {
  const days = entries ? { session: entries } : normalizeWeeklyPlan(plan)
  return <div className="professional-prescription">{Object.entries(days).map(([day, items]) => <div key={day}>
    {day !== 'session' && <h4>{professionalDayLabel(day)}</h4>}
    {items.map((entry, index) => <ExerciseCard showPrescription key={`${entry.exerciseId || entry.id}-${index}`} entry={{ ...entry, id: entry.exerciseId || entry.id, weight: entry.load ?? entry.weight ?? 0 }} unit={unit} exerciseCatalog={catalog} avatarSex={avatarSex} />)}
  </div>)}</div>
}

export function ProfessionalSessionDetail({ execution, sharedCheckin = undefined, avatarSex = undefined }) {
  const payload = execution.payload || {}
  const prescription = payload.prescription || payload.prescribedEntries || execution.prescription_snapshot?.exercises || []
  const actual = payload.entries || []
  const comparison=compareTraining({...payload,id:payload.workoutId||execution.id})
  const unit = payload.massUnit || payload.unit || 'kg'
  return <div className="professional-session-detail">
    {payload.flex?.mode === 'adapted' && <p className="muted small">FPP Flex · tempo escolhido: {payload.flex.targetMinutes} min · {payload.flex.outline?.filter(item => !item.selected).length || 0} exercícios retirados pelo tempo</p>}
    <div><h4>{t('Planned')}</h4>{prescription.length ? <ProfessionalPrescription entries={prescription} unit={unit} avatarSex={avatarSex} /> : <p className="muted">{t('Prescrição não disponível nesta execução.')}</p>}</div>
    <div><h4>{t('Adjusted by Flex')}</h4>{comparison.hasAdjusted?<><p>{comparison.summary.adjustedSets} {t('Sets')}</p>{payload.comparison?.adjusted?.map((entry,index)=><p key={index}>{nameOf(entry.exerciseId || entry.id)} · {entry.workSets} {t('Sets')}</p>)}<p>{t('Only saved prescription details are available.')}</p></>:<p className="fpp-empty-inline">{t('Not recorded')}</p>}</div>
    <div><h4>{t('Realizado')}</h4>{actual.length ? actual.map((entry, index) => {
      const sets = entry.sets || []; const completed = sets.filter(set => set.done)
      return <div className="professional-prescription-row" key={`${entry.id}-${index}`}><strong>{nameOf(entry.id)}</strong><span>{t('Séries concluídas')}: {completed.length}/{sets.length}</span>
        {completed.map((set, setIndex) => <div key={setIndex}>{t('Série {0}', setIndex + 1)}: {set.min != null ? `${set.min} min / ${set.speed ?? '—'} km/h` : set.sec != null ? `${set.sec} s / ${set.w ?? 0} ${unit}` : `${set.w ?? 0} ${unit} × ${set.r ?? 0}`}{set.rir != null ? ` / RIR ${set.rir}` : ''}{set.rpe != null ? ` / RPE ${set.rpe}` : ''}{set.warmup ? ` / ${t('Warm-up')}` : ''}</div>)}
        {entry.replacedFrom && <span>{t('Substituiu {0}', nameOf(entry.replacedFrom))}</span>}
      </div>
    }) : <p className="muted">{t('Nenhuma série realizada recebida.')}</p>}</div>
    {sharedCheckin?.reasons?.length>0&&<section><h4>{t('Shared check-in')}</h4>{sharedCheckin.reasons.filter(reason=>CHECKIN_REASON_LABELS[reason]).map(reason=><p key={reason}>{t(CHECKIN_REASON_LABELS[reason])}</p>)}</section>}
    {professionalExecutionDurationMs(execution) != null && <p className="muted">{professionalExecutionHasRecordedDuration(execution)?t('Duração realizada (min)'):t('Estimate')+' (min)'}: {Math.round(professionalExecutionDurationMs(execution) / 60000)}</p>}
  </div>
}
