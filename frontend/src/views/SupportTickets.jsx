import {t} from '../lib/i18n.js'
import { appErrorMessage } from '../lib/app-errors.js'
import { CommunityImage } from '../components/community/CommunityPostMedia.jsx'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createSupportRepository } from '../lib/support.js'
import { FppSkeleton } from '../components/FppFeedback.jsx'
import AppHeader from '../components/AppHeader.jsx'
import {useAuth} from '../auth/AuthProvider.jsx'
import {Button} from '../components/ui.jsx'
import Icon from '../components/Icon.jsx'
import { useStore } from '../store/useStore.js'
import { avatarSrc, isAvatarId } from '../lib/avatars.js'
import '../support.css'

const STATUS_LABELS = {
  unread: 'Não lida', read: 'Lida', pending: 'Pendente',
  answered: 'Respondida', resolved: 'Resolvida', archived: 'Arquivada',
}

const STATUS_DOT = { unread: 'orange', pending: 'orange', answered: 'blue', resolved: 'teal', archived: 'muted' }

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const today = new Date()
  if (d.toDateString() === today.toDateString())
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

export default function SupportTickets(){const {user}=useAuth();return <TicketList key={user?.id||'anonymous'}/>}
function TicketList() {
  const location=useLocation(),[params,setParams]=useSearchParams(),status=params.get('status')||''
  const [offset,setOffset]=useState(()=>Math.max(0,Number(location.state?.ticketsOffset)||0)),[retry,setRetry]=useState(0),[hasMore,setHasMore]=useState(true)
  const pages=useRef({status:null,pages:new Map()})
  const repo = useMemo(() => createSupportRepository({ client: getBrowserSupabaseClient() }), [])
  const profile = useStore(state => state.S.profile)
  const [tickets, setTickets] = useState([]), [busy, setBusy] = useState(true), [error, setError] = useState('')
  useEffect(() => {
    let live = true
    setBusy(true);setError('')
    ;(async()=>{if(pages.current.status!==status)pages.current={status,pages:new Map()};const cache=pages.current.pages;let last=[];for(let start=0;start<=offset;start+=50){if(!cache.has(start))cache.set(start,await repo.listMyTickets({limit:50,offset:start,status:status||null}));last=cache.get(start);if(last.length<50)break}return {items:[...new Map([...cache.entries()].filter(([start])=>start<=offset).sort(([a],[b])=>a-b).flatMap(([,items])=>items).map(item=>[item.ticketId,item])).values()],hasMore:last.length===50}})()
      .then(result=>{if(live){setTickets(result.items);setHasMore(result.hasMore);if(location.state?.ticketsScroll)requestAnimationFrame(()=>window.scrollTo(0,location.state.ticketsScroll))}})
      .catch(err=>{if(live)setError(appErrorMessage(err,'Não foi possível carregar seus chamados.'))})
      .finally(()=>{if(live)setBusy(false)})
    return () => { live = false }
  }, [repo,offset,status,retry,location.state?.ticketsScroll])

  return (
    <div className="narrow support-page fpp-ui-view fpp-screen-tickets">
      <AppHeader title="Meus chamados" subtitle="Acompanhe suas conversas com a equipe." backTo="/support" action={<Link className="management-button" to="/support/tickets/new"><Icon name="plus"/>Novo chamado</Link>}/>
      <label className="support-ticket-filter">{t("Estado")}<select className="field" value={status} onChange={event=>{setOffset(0);setParams(previous=>{const next=new URLSearchParams(previous);event.target.value?next.set('status',event.target.value):next.delete('status');return next},{replace:true})}}><option value="">{t("Todos")}</option>{Object.entries(STATUS_LABELS).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>

      {busy && <FppSkeleton label="Carregando chamados…" />}
      {error && <p role="alert" className="support-error">{error}<Button onClick={()=>setRetry(value=>value+1)}>{t("Try again")}</Button></p>}

      {!busy && !error && !tickets.length && (
        <div className="support-empty fpp-friendly-empty">
          <strong>Você ainda não abriu nenhum chamado.</strong>
          <Link to="/support/tickets/new">Enviar uma mensagem</Link>
        </div>
      )}

      <div className="support-ticket-list">
        {tickets.map(ticket => {
          const dot = STATUS_DOT[ticket.status] || 'muted'
          const isUnread = ticket.status === 'unread' || ticket.status === 'answered'
          return (
            <Link
              className={`ticket-chat-row${isUnread ? ' ticket-chat-row--unread' : ''}`}
              key={ticket.ticketId}
              state={{ticketsBackTo:`/support/tickets?${params}`,ticketsScroll:window.scrollY,ticketsOffset:offset}} to={`/support/tickets/${ticket.ticketId}`}
            >
              <div className="ticket-chat-avatar">{ticket.reportContext?.imagePath ? <CommunityImage post={{image_path:ticket.reportContext.imagePath,caption:"Miniatura da publicação denunciada"}} client={getBrowserSupabaseClient()} /> : isAvatarId(profile?.avatarId) ? <img src={avatarSrc(profile.avatarId)} alt="" /> : <span>{(ticket.subject || 'S')[0].toUpperCase()}</span>}</div>
              <div className="ticket-chat-body">
                <div className="ticket-chat-top">
                  <strong className="ticket-chat-subject">{ticket.subject}</strong>
                  <time className="ticket-chat-time">{formatDate(ticket.updatedAt || ticket.createdAt)}</time>
                </div>
                <div className="ticket-chat-bottom">
                  <span className="ticket-chat-category">{ticket.categoryLabel}</span>
                  <em className={`support-status support-status--${ticket.status}`}>
                    <span className={`status-dot status-dot--${dot}`} aria-hidden="true" />
                    {STATUS_LABELS[ticket.status] || ticket.status}
                  </em>
                </div>
              </div>
              <Icon name="chevronRight" className="ticket-chat-arrow" />
            </Link>
          )
        })}
      </div>
      {!busy&&!error&&(hasMore?<Button onClick={()=>setOffset(tickets.length)}>{t("Carregar mais")}</Button>:tickets.length>0&&<p role="status">Todos os chamados foram carregados.</p>)}
    </div>
  )
}
