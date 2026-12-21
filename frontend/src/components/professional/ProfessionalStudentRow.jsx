import Link from '../ManagementLink.jsx'
import Icon from '../Icon.jsx'
import { ManagementAvatar, ManagementStatus } from '../ManagementUI.jsx'
import { t } from '../../lib/i18n.js'
import { professionalDate } from '../../lib/professional-ux.js'
import { ATTENTION_REASON_LABELS } from '../../lib/professional-student-view-model.js'
export default function ProfessionalStudentRow({ student, state = undefined, to = undefined }) {
 const reasons = student.attentionReasons || [], ended = student.relationshipStatus === 'revoked'
 return <Link className="management-record management-student-record" to={to || '/professional/students/' + student.studentUserId} state={state}>
  <ManagementAvatar name={student.displayName} avatarRef={student.avatarRef} lookupMissingAvatar={false}/>
  <div><strong>{student.displayName}</strong><p>{student.workoutTitle || student.currentProgram?.title || t('Use of this professional plan is not confirmed')}</p>
   <p>{student.lastActivityAt ? t('Last shared activity: {0}', professionalDate(student.lastActivityAt, true)) : t('No shared activity recorded')}</p>
   <ManagementStatus>{t(ended ? 'Vínculo encerrado' : 'Vínculo ativo')}</ManagementStatus>{student.status&&<ManagementStatus>{t(student.status==='completed'?'Completed':student.status==='in_progress'?'In progress':'Planned workouts')}</ManagementStatus>}
   {!ended && reasons.map(reason => <p className="management-attention-reason" key={reason}><Icon name={reason === 'draft' || reason === 'without_program' ? 'info' : 'clock'}/>{t(ATTENTION_REASON_LABELS[reason] || 'Follow-up')}</p>)}
   {ended && student.revokedAt && <p>{professionalDate(student.revokedAt)}</p>}
   <span className="management-row-action">{t('Open student workspace')} →</span>
  </div><Icon name="chevronRight"/>
 </Link>
}
