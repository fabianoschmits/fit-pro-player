import { t } from '../../../lib/i18n.js'
import { getCycleProgress } from '../../../lib/training-periodization.js'
const GROUPS=[['current','Current cycle'],['scheduled','Scheduled'],['draft','Drafts'],['previous','Previous cycles'],['archived','Archived']]
export default function CycleList({cycles,onSelect,status='',q=''}){
 const group=item=>item.archivedAt?'archived':['active','paused'].includes(getCycleProgress(item).state)?'current':item.status==='draft'?'draft':item.status==='scheduled'?'scheduled':'previous'
 const filtered=cycles.filter(item=>(!status||group(item)===status||item.status===status)&&`${item.name} ${item.goal||''}`.toLocaleLowerCase().includes(q.toLocaleLowerCase()))
 return <div className="cycle-list">{GROUPS.map(([key,title])=>{const items=filtered.filter(item=>group(item)===key);if(!items.length)return null;return <section key={key}><h2>{t(title)}</h2><div className="sect-b">{items.map(item=>{const progress=getCycleProgress(item);return <button type="button" className="lrow tap period-cycle-card" key={item.id} onClick={()=>onSelect(item.id)}><span className="lrow-m"><strong className="lrow-t">{item.name||t('New cycle')}</strong><span className="lrow-s">{item.goal} · {progress.totalWeeks} {t('weeks')}</span></span><span>{t(item.pending||item.status==='scheduled'&&!item.confirmed?'Awaiting student acceptance':progress.state)}</span></button>})}</div></section>})}{!filtered.length&&<p role="status" className="fpp-empty-inline">{t('No cycles in this view')}</p>}</div>
}
