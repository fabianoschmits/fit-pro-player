import { useMemo } from 'react'
import { useStore } from '../../store/useStore.js'
import { weeklyPlanToWorkspace } from '../../lib/training-workspace.js'
import { t } from '../../lib/i18n.js'
import { professionalDate } from '../../lib/professional-ux.js'
import ProfessionalPlanApplyButton, { isProfessionalPlanActive } from './ProfessionalPlanApplyButton.jsx'
import TrainingPlanPreview from './TrainingPlanPreview.jsx'

export default function PlanLibraryReview({ item = undefined, material = undefined, repo, onApplied = undefined }) {
  const state = useStore(s => s.S)
  const version = item?.version
  const id = item?.id || material?.libraryPlanId
  const versionId = version?.id || material?.versionId
  const active = isProfessionalPlanActive(state, id, versionId)
  const available = item ? item.available : material?.status === 'active'
  const plan = version?.weekly_plan || material?.weeklyPlan
  const titles = version?.workout_titles || material?.workoutTitles
  const workspace = useMemo(() => weeklyPlanToWorkspace(plan, titles), [plan, titles])
  const date = item?.plan_update?.created_at || material?.assignedAt || item?.created_at
  const versionNumber = version?.version_number ?? material?.versionNumber
  const canApply = available && id && versionId && workspace.routines.length > 0
  return <section className="plan-library-review">
    {!item && <h3>{material?.title}</h3>}
    <p className="plan-review-meta">{[!item && t('Received plan'), !item && versionNumber != null && 'v' + versionNumber, date && professionalDate(date)].filter(Boolean).join(' · ')}</p>
    <p role="status">{t(active ? 'Plan in use' : state.assignedProgram?.versionId ? 'Another version or plan remains in use' : 'Personal training remains available')}</p>
    <TrainingPlanPreview key={versionId} state={workspace} activeWeek={active ? state.week : undefined} />
    {canApply && !active && <p className="plan-review-meta">{t('Applies the full week, including rest days. Personal training and history stay saved.')}</p>}
    {canApply || active
      ? <ProfessionalPlanApplyButton libraryPlanId={id} versionId={versionId} repo={repo} onApplied={onApplied} label={t(item?.plan_update ? 'Apply update' : 'Apply plan')} />
      : <p className="fpp-empty-inline">{t('This plan is unavailable.')}</p>}
  </section>
}
