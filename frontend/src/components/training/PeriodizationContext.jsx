import { Link } from 'react-router-dom'
import { t } from '../../lib/i18n.js'
export default function PeriodizationContext({metadata}) {
 if(!metadata)return null
 return <Link className="small accent" to="/plan/periodization" style={{display:'block',padding:'6px 0',minHeight:44}}>{metadata.cycleName} · {metadata.blockName} · {`${t('Week')} ${metadata.cycleWeek}/${metadata.totalWeeks}`}</Link>
}

export function WeeklyPeriodizationContext({workouts=[]}) {
 const groups=new Map()
 for(const w of workouts){const m=w.periodization;if(!m)continue;const key=m.cycleId+':'+m.blockId+':'+m.cycleWeek;const group=groups.get(key)||{metadata:m,count:0};group.count++;groups.set(key,group)}
 if(!groups.size)return null
 return <section className="weekly-planning"><h2>{t('Cycle planning')}</h2>{[...groups].map(([key,group])=><div key={key}><PeriodizationContext metadata={group.metadata}/><small>{t('{0} workouts',group.count)}</small></div>)}</section>
}
