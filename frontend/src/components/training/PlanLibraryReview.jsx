import { useStore } from '../../store/useStore.js'
import { weeklyPlanToWorkspace } from '../../lib/training-workspace.js'
import { t } from '../../lib/i18n.js'
import { professionalDate } from '../../lib/professional-ux.js'
import ProfessionalPlanApplyButton,{isProfessionalPlanActive} from './ProfessionalPlanApplyButton.jsx'
import TrainingPlanPreview from './TrainingPlanPreview.jsx'
export default function PlanLibraryReview({item=undefined,material=undefined,repo,onApplied=undefined}) {
 const state=useStore(s=>s.S)
 const version=item?.version,id=item?.id||material?.libraryPlanId,versionId=version?.id||material?.versionId
 const active=isProfessionalPlanActive(state,id,versionId)
 const available=item?item.available:material?.status==='active'
 const workspace=weeklyPlanToWorkspace(version?.weekly_plan||material?.weeklyPlan,version?.workout_titles||material?.workoutTitles)
 return <section className="plan-library-review">
  <h3>{item?.title||material?.title}</h3>{item?.professional_name&&<p>{item.professional_name}</p>}
  <p>{t('Received plan')} · v{version?.version_number||material?.versionNumber||'—'} · {professionalDate(item?.plan_update?.created_at||material?.assignedAt||item?.created_at)}</p>
  <p role="status">{t(active?'Plan in use':state.assignedProgram?.versionId?'Another version or plan remains in use':'Personal training remains available')}</p>
  {item?.plan_update&&!active&&<p className="fpp-inline-notice">{t('New update available')}</p>}
  <TrainingPlanPreview variant="professional" state={workspace}/>
  <p>{t('Applies the full week, including rest days. Personal training and history stay saved.')}</p>
  {available&&id&&versionId?<ProfessionalPlanApplyButton libraryPlanId={id} versionId={versionId} repo={repo} onApplied={onApplied} label={t(item?.plan_update?'Apply update':'Apply plan')}/>:!active&&<p>{t('This plan is unavailable.')}</p>}
 </section>
}
