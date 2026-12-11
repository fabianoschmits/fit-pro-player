import {t} from '../lib/i18n.js'
import {Button} from './ui.jsx'
export default function DraftRecovery({memory,disabled=false}){
 if(!memory.dirty)return null
 return <div className="fpp-inline-notice fpp-draft-recovery" role="status"><span>{t('Draft')}</span><div className="fpp-action-group">{memory.recovered&&<Button disabled={disabled} onClick={memory.resumeDraft}>{t('Continue')}</Button>}<Button disabled={disabled} onClick={memory.confirmDiscard}>{t('Discard')}</Button></div></div>
}
