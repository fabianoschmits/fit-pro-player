import { t } from '../../../lib/i18n.js'
import { professionalDate } from '../../../lib/professional-ux.js'
import Link from '../../ManagementLink.jsx'
export default function ProfessionalInsightEvidence({ alert, state = undefined }) {
 return <article className="professional-insight-evidence">
  <h3>{t(alert.titleKey)}</h3><p>{t('{0} related workouts.', alert.evidence?.count ?? 0)}</p>
  <p>{professionalDate(alert.window?.start)} – {professionalDate(alert.window?.end)}</p>
  <p className="muted">{t('Only workouts linked to this professional are analyzed.')}</p>
  <Link className="management-row-action" state={state} to={'/professional/insights?listStudent='+encodeURIComponent(alert.studentId)+'&student='+encodeURIComponent(alert.studentId)+'&alert='+encodeURIComponent(alert.episodeKey)}>{t(alert.suggestedAction)} →</Link>
 </article>
}
