import { t } from '../../../lib/i18n.js'
export default function CycleTimeline({rows}){
 const total=rows.reduce((sum,row)=>sum+row.weeks,0)
 let week=1
 return <div className="cycle-timeline"><div className="cycle-timeline-track" aria-hidden="true">{rows.map(row=><span key={row.id} style={{flexGrow:row.weeks/(total||1)}}/>)}</div><ol className="period-timeline">{rows.map((row,index)=>{const first=week;week+=row.weeks;const last=week-1;return <li key={row.id}><span>{index+1}</span><div><strong>{row.name||t('Training block')}</strong><small>{first===last?`${t('Week')} ${first}`:`${t('Weeks')} ${first}–${last}`}</small></div><b>{row.weeks} {t(row.weeks===1?'week':'weeks')}</b></li>})}</ol><p>{t('Total duration')}: {total} {t('weeks')}</p></div>
}
