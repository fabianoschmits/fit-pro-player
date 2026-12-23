import { useState } from 'react'
import { useFormDraft } from '../../useFormDraft.js'
import { useProfessionalResource } from '../../../features/professional/hooks/useProfessionalResource.js'
import { t, dateLocale } from '../../../lib/i18n.js'
import { Button, TextArea } from '../../ui.jsx'
export default function ProfessionalStudentNotes({ repo, studentId, accountId, detail, relationshipId }) {
 const memory=useFormDraft({draftKey:'student-note:'+studentId+':'+relationshipId,initialValue:''})
 const resource=useProfessionalResource({accountId,resourceKey:'notes:'+studentId+':'+relationshipId,load:()=>detail.relationshipActive?repo.studentNotes(studentId):Promise.resolve(detail.notes||[])})
 const [saving,setSaving]=useState(false),[error,setError]=useState('')
 const save=async()=>{if(saving||!detail.relationshipActive)return;setSaving(true);setError('');try{await repo.addStudentNote({studentId,body:memory.draft.trim()});if(resource.isCurrent()){memory.setDraft('');memory.clearDraft();await resource.retry()}}catch{if(resource.isCurrent())setError(t('Could not save private note.'))}finally{if(resource.isCurrent())setSaving(false)}}
 return <section className="professional-private-notes coach-card"><h2>Notas privadas</h2><p>{t('Visible only to you. Not sent to the student.')}{resource.data?.length?' '+resource.data.length+(resource.data.length===1?' nota registrada.':' notas registradas.'):''}</p>
  {detail.relationshipActive&&<><label>{t('New private note')}<TextArea maxLength={2000} value={memory.draft} onChange={e=>memory.setDraft(e.target.value)}/></label><Button disabled={saving||!memory.draft.trim()} onAction={save}>{t('Save private note')}</Button></>}
  {(error||resource.error)&&<p role="alert">{error||t('Could not load data.')}<Button onClick={resource.retry}>{t('Try again')}</Button></p>}
  {!resource.data&&!resource.error&&<p role="status">{t('Loading…')}</p>}
  {resource.data?.length === 0 && !resource.error && <p className="fpp-empty-inline">{t('No notes yet.')}</p>}
  <div className="professional-private-note-list">{resource.data?.map(item=><article key={item.id} className="professional-private-note coach-card"><time>{new Date(item.createdAt).toLocaleString(dateLocale())}</time><p>{item.body}</p></article>)}</div>
 </section>
}
