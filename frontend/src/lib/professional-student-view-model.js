import { professionalExecutionDurationMs } from './professional-execution-display.js'
import { buildWeeklyProgress } from './weekly-progress.js'
import { weeklyExerciseCatalog } from './exercises.js'
import { addCalendarDays } from './weekly-progress-calendar.js'

export const ATTENTION_REASON_LABELS = {
  draft: 'Unsent changes', abandoned: 'Last shared workout interrupted',
  stale_in_progress: 'Workout open for over 24 hours',
  inactive_7_days: 'No shared execution of this plan in the last seven days',
  without_program: 'Use of this professional plan is not confirmed',
}

export function normalizeProfessionalExecution(raw) {
  const payload = raw.payload || {}, startedAt = raw.startedAt || raw.started_at, completedAt = raw.completedAt || raw.completed_at
  const durationMs = professionalExecutionDurationMs({ ...raw, startedAt, completedAt })
  return { id: payload.workoutId || raw.id, workoutId: payload.workoutId || raw.id, executionId: raw.id,
    startedAt, completedAt, status: raw.status, start: Date.parse(startedAt), end: completedAt ? Date.parse(completedAt) : undefined,
    ...(durationMs == null ? {} : { durationMs }), entries: payload.entries || [],
    comparison: payload.comparison, flex: payload.flex, assignmentId: raw.assignmentId || raw.assignment_id,
    name: payload.workoutName || payload.workoutTitle || raw.prescriptionSnapshot?.workoutTitle || raw.prescription_snapshot?.workoutTitle || raw.programTitle || raw.program_title,
    raw: { ...raw, startedAt, completedAt, prescription_snapshot: raw.prescription_snapshot || raw.prescriptionSnapshot },
  }
}

export function buildProfessionalStudentSummary({ detail, insightsContext = null, weekStart = undefined, now = new Date(), planState = null }) {
  const records = [...new Map((detail?.executions || []).map(raw => [raw.id, normalizeProfessionalExecution(raw)])).values()]
  const context = insightsContext?.items?.[0] || insightsContext
  const coverage = context?.coverage
  const timeZone = context?.timeZone || coverage?.timeZone
  const options = { workouts: records, now, weekStart, timeZone, historyComplete: false, canComparePeriods: false, exerciseCatalog: weeklyExerciseCatalog([]) }
  let summary = buildWeeklyProgress(options)
  const covered = coverage?.complete === true && !coverage.truncated && Boolean(coverage.timeZone || context?.timeZone)
    && coverage.start <= summary.comparisonPeriod.start && coverage.end >= summary.period.end
  if (covered) summary = buildWeeklyProgress({ ...options, canComparePeriods: true })
  const days = coverage?.periodization?.days
  const periodDays = days?.filter(day => day.date >= summary.period.start && day.date < summary.period.end) || []
  const completePlanning = covered && periodDays.length === 7 && new Set(periodDays.map(day => day.date)).size === 7
  const plannedWorkouts = completePlanning ? periodDays.filter(day => day.planned && !day.rest).length : null
  return { ...summary, records, planState, lastExecution: [...records].sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)))[0] || null,
    plannedWorkouts, adhesionPercent: plannedWorkouts > 0 ? summary.days.filter(day => day.workouts > 0 && periodDays.some(p => p.date === day.date && p.planned)).length / plannedWorkouts * 100 : null,
    previousWeek: addCalendarDays(summary.period.start, -7), coverageComplete: covered }
}
