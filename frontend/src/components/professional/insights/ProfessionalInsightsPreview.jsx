import { t } from '../../../lib/i18n.js'
import Link from '../../ManagementLink.jsx'
import ProfessionalInsightEvidence from './ProfessionalInsightEvidence.jsx'
import { useProfessionalInsights } from '../../../lib/use-professional-insights.js'
export default function ProfessionalInsightsPreview({ studentId = null, resource = undefined, state = undefined }) {
 return resource ? <Preview studentId={studentId} resource={resource} state={state}/> : <LoadedPreview studentId={studentId} state={state}/>
}
function LoadedPreview({ studentId, state }) {
 const resource=useProfessionalInsights({studentId,limit:studentId?1:5})
 return <Preview studentId={studentId} resource={resource} state={state}/>
}
function Preview({ studentId, resource, state }) {
 const {alerts=[],data,online,error,loading}=resource
 const visible=alerts.filter(a=>a.status==='new').sort((a,b)=>['review','attention','positive'].indexOf(a.priority)-['review','attention','positive'].indexOf(b.priority)).slice(0,3)
 return <section className="professional-insights-preview"><h2>{t('Follow-up points')}</h2>
 {loading?<p role="status">{t('Loading…')}</p>:!online?<p>{t('Connect to update student follow-up.')}</p>:error?<p>{t('Could not load student follow-up.')}</p>:data&&<>{visible.map(alert=><ProfessionalInsightEvidence key={alert.episodeKey} alert={alert} state={state}/>)}{!visible.length&&<p className="fpp-empty-inline">{t('No new alerts in the analyzed records.')}</p>}</>}
 <Link state={state} to={'/professional/insights'+(studentId?'?listStudent='+encodeURIComponent(studentId):'')}>{t('View student follow-up')} →</Link></section>
}
