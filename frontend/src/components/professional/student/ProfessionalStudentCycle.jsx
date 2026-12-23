import { useTrainingCycles } from '../../../lib/use-training-cycles.js'
import { getCycleProgress, buildCycleTimeline, getEffectiveCycleState } from '../../../lib/training-periodization-core.js'
import CycleTimeline from '../../training/periodization/CycleTimeline.jsx'
import { t } from '../../../lib/i18n.js'
import Link from '../../ManagementLink.jsx'
export default function ProfessionalStudentCycle({ studentId }) {
 const {cycles,loading,error}=useTrainingCycles({studentId,professional:true})
 const cycle=cycles.find(c=>getEffectiveCycleState(c)==='active')||cycles.find(c=>c.status!=='archived')
 const progress=cycle?getCycleProgress(cycle):null
 return <section className="student-cycle-card coach-card"><h2>Ciclo do aluno</h2>{loading?<p role="status">{t('Loading…')}</p>:error?<p role="alert">{t('Could not load data.')}</p>:cycle?<><h3>{cycle.name}</h3><p>{progress.block?.name} · {t('Week')} {progress.cycleWeek}/{progress.totalWeeks}</p><progress value={progress.temporalPercent} max="100" aria-label={t('Temporal progress')}/><p>{t('Temporal progress')}: {Math.round(progress.temporalPercent)}%</p><CycleTimeline rows={buildCycleTimeline(cycle)}/>{progress.block?.end&&<p>{t('Next transition')}: {progress.block.end}</p>}</>:<p className="fpp-empty-inline">Nenhum ciclo ativo para este aluno.</p>}
 <Link className="management-button" to={'/professional/students/'+studentId+'/periodization'+(cycle?'?cycle='+cycle.id+'&view=detail':'')}>{cycle?'Ver ciclo do aluno':t('New cycle')}</Link></section>
}
