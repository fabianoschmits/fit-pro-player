import {t} from '../lib/i18n.js'
import {Button} from './ui.jsx'
export default function DraftRecovery({memory,disabled=false}){
 if(!memory.dirty&&!memory.persistenceError)return null
 const busy=disabled||memory.persistenceBusy
 return <div className="fpp-inline-notice fpp-draft-recovery" role="status"><span>{t('Draft')}</span><div className="fpp-action-group">{memory.recovered&&<Button disabled={busy} onClick={memory.resumeDraft}>{t('Continue')}</Button>}<Button disabled={busy} onClick={memory.confirmDiscard}>{t('Discard')}</Button></div>{memory.persistenceError&&<div role="alert"><span>{memory.persistenceError}</span><Button disabled={busy} onClick={memory.retryPersistence}>{t('Try again')}</Button></div>}</div>
}
