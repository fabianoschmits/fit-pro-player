import ProfessionalProgramSourcePicker from '../components/professional/ProfessionalProgramSourcePicker.jsx'
import { createProfessionalInsightsRepository } from '../lib/professional-insights-repository.js'
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { weeklyPlanToWorkspace } from '../lib/training-workspace.js'
import { createTrainingCycleRepository } from '../lib/training-periodization-repository.js'
import { t } from '../lib/i18n.js'
import ManagementLayout from '../components/ManagementLayout.jsx'
import useRelationshipRefresh from '../components/useRelationshipRefresh.js'
import TrainingPeriodization from './TrainingPeriodization.jsx'

export default function ProfessionalTrainingPeriodization() {
  const { user } = useAuth(), { studentId } = useParams()
  return <ProfessionalCycles key={`${user?.id}:${studentId || 'templates'}`} userId={user?.id} studentId={studentId} />
}

function ProfessionalCycles({ userId, studentId }) {
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const [state, setState] = useState({ loading: true, plans: [], templates: [], authorizedWorkouts: [], error: false })
  const [choosingPlan,setChoosingPlan]=useState(false),[selectedPlans,setSelectedPlans]=useState([])
  const [online, setOnline] = useState(() => navigator.onLine)
  const [retry, setRetry] = useState(0)
  useRelationshipRefresh(() => { setState({ loading: true, plans: [], templates: [], authorizedWorkouts: [], error: false }); setRetry(value => value + 1) })
  useEffect(() => {
    const offline = () => { setOnline(false); setState({ loading: true, plans: [], templates: [], authorizedWorkouts: [], error: false }) }
    const connected = () => setOnline(true)
    window.addEventListener('offline', offline); window.addEventListener('online', connected)
    return () => { window.removeEventListener('offline', offline); window.removeEventListener('online', connected) }
  }, [])
  useEffect(() => {
    let alive = true
    async function load() {
      if (!online || !navigator.onLine) return
      if (!userId || !await repo.professionalRole(userId)) throw new Error('professional-access-required')
      const plans = []
      let authorizedWorkouts = []
      const templates = studentId ? (await createTrainingCycleRepository(getBrowserSupabaseClient()).load()).filter(item => item.status === 'draft') : []
      if (studentId) {
        const detail = await repo.clientDetail(studentId)
        if (!detail) throw new Error('student-access-required')
        const [page,context] = await Promise.all([repo.executionPage({ studentId, status: 'completed', limit: 100 }),createProfessionalInsightsRepository(getBrowserSupabaseClient()).load({studentId,limit:1})])
        const shared = new Map((context.items?.[0]?.sharedCheckins || []).map(item => [item.workoutId,item.reasons]))
        authorizedWorkouts = page.items.map(execution => {
          const payload = execution.payload || {}
          return { id: payload.workoutId || execution.id, completedAt: execution.completedAt, end: execution.completedAt || payload.end, entries: Array.isArray(payload.entries) ? payload.entries : [], comparison: payload.comparison, periodization: payload.periodization, durationMs: payload.durationMs, checkIn: shared.has(payload.workoutId) ? {version:1,status:'answered',reasons:shared.get(payload.workoutId),answeredAt:execution.completedAt,updatedAt:execution.completedAt} : undefined, name: payload.workoutName || payload.workoutTitle || execution.programTitle }
        })
        const assignments = (detail.assignments || []).filter(item => item.status === 'active' && item.version_id)
        const versionIds = [...new Set(assignments.map(item => item.version_id))].slice(0, 20)
        const versions = new Map()
        await Promise.all(versionIds.map(async id => { versions.set(id, await repo.version(id)) }))
        for (const assignment of assignments) {
          const version = versions.get(assignment.version_id)
          if (version) {
            const workspace = weeklyPlanToWorkspace(version.weekly_plan, version.workout_titles)
            plans.push({ id: assignment.id, name: assignment.program_title, ...workspace, routines: workspace.routines.map(routine => ({ ...routine, assigned: true, assignedDayKey: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][Number(Object.keys(workspace.week).find(day => workspace.week[day] === routine.id))], assignmentId: assignment.id, programVersionId: version.id })), programVersionId: version.id, programAssignmentId: assignment.id })
          }
        }
      }
      if (alive && navigator.onLine) setState({ loading: false, plans, templates, authorizedWorkouts, error: false })
    }
    load().catch(() => { if (alive) setState({ loading: false, plans: [], templates: [], authorizedWorkouts: [], error: true }) })
    return () => { alive = false }
  }, [repo, userId, studentId, online, retry])
  if (!online) return <ManagementLayout title={studentId?'Ciclos do aluno':'Modelos de ciclo'} subtitle={studentId?'Ciclo aplicado a este aluno.':'Estruturas reutilizáveis, ainda não aplicadas a nenhum aluno.'} backTo={studentId ? `/professional/students/${studentId}` : '/professional'}><p role="status">{t('Connect to access professional cycles.')}</p></ManagementLayout>
  if (state.loading || state.error) return <ManagementLayout title={studentId?'Ciclos do aluno':'Modelos de ciclo'} subtitle={studentId?'Ciclo aplicado a este aluno.':'Estruturas reutilizáveis, ainda não aplicadas a nenhum aluno.'} backTo={studentId ? `/professional/students/${studentId}` : '/professional'}><p role={state.error ? 'alert' : 'status'}>{t(state.error ? 'Unable to save cycle' : 'Loading')}</p></ManagementLayout>
  if(choosingPlan)return <ManagementLayout title="Escolher modelo de treino" subtitle="O modelo entra como cópia neste ciclo." backTo={studentId?'/professional/students/'+studentId+'?section=training':'/professional/periodization'}><ProfessionalProgramSourcePicker repo={repo} onCancel={()=>setChoosingPlan(false)} onChoose={source=>{setSelectedPlans(old=>[...old.filter(p=>p.id!==source.version.id),{id:source.version.id,name:source.title,...source.workspace,programVersionId:source.version.id}]);setChoosingPlan(false)}}/></ManagementLayout>
  return <TrainingPeriodization onChoosePlan={()=>setChoosingPlan(true)} professional plans={[...state.plans,...selectedPlans]} templates={state.templates} authorizedWorkouts={state.authorizedWorkouts} />
}
