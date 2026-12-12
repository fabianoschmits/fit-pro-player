import {t} from '../lib/i18n.js'
import { readDiagnostics } from '../lib/diagnostics.js'
import { appErrorMessage } from '../lib/app-errors.js'
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createSupportRepository } from '../lib/support.js'
import { Button, Section, TextArea, TextField } from '../components/ui.jsx'
import AppHeader from '../components/AppHeader.jsx'
import Icon from '../components/Icon.jsx'
import { FppSkeleton } from '../components/FppFeedback.jsx'
import DraftRecovery from '../components/DraftRecovery.jsx'
import {useFormDraft} from '../components/useFormDraft.js'
import { useFppAction } from '../components/useFppAction.js'
import '../support.css'

export const SUPPORT_CATEGORIES = [
  ['question', 'Dúvida'], ['technical', 'Problema técnico'], ['criticism', 'Crítica'], ['suggestion', 'Sugestão de melhoria'],
  ['feature_request', 'Solicitação de recurso'], ['account', 'Conta e acesso'], ['training', 'Treino e exercícios'], ['privacy', 'Privacidade e dados'], ['other', 'Outro'],
]

export function validateSupportForm({ category, subject, body }) {
  return { ...(category ? {} : { category: 'Selecione uma categoria.' }), ...(subject?.trim() ? {} : { subject: 'Informe um assunto.' }), ...(body?.trim() ? {} : { body: 'Escreva sua mensagem.' }) }
}

const repoFor = () => createSupportRepository({ client: getBrowserSupabaseClient() })

export default function Support() {

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(null)
  const [faq, setFaq] = useState([])
  const [open, setOpen] = useState(null)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const repo = useMemo(repoFor, [])
  useEffect(() => { let live = true; setBusy(true); setError(''); repo.listFaq({ query, category }).then(rows => live && setFaq(rows)).catch(e => live && setError(appErrorMessage(e, 'Não foi possível carregar a ajuda.'))).finally(() => live && setBusy(false)); return () => { live = false } }, [repo, query, category, reload])
  return <div className="narrow support-page fpp-ui-view fpp-screen-support">
    <AppHeader title="Ajuda e suporte" subtitle="Encontre respostas ou fale com a equipe." />
    <div className="support-actions"><Link className="support-action-card" to="/support/tickets/new"><Icon name="chat" /><span><strong>Fale com a equipe</strong><small>Envie dúvidas, sugestões, críticas ou relatos de problemas.</small></span><Icon name="chevronRight" /></Link><Link className="support-action-card" to="/support/tickets"><Icon name="history" /><span><strong>Meus chamados</strong><small>Acompanhe suas mensagens e respostas.</small></span><Icon name="chevronRight" /></Link></div>
    <Section title="Perguntas frequentes" className="support-section">
      <TextField className="support-search" placeholder="Buscar no FAQ" value={query} onChange={e => setQuery(e.target.value)} aria-label="Buscar no FAQ" />
      <div className="support-category-row" role="group" aria-label="Categorias do FAQ"><button type="button" aria-pressed={!category} className={!category ? 'support-filter active' : 'support-filter'} onClick={() => setCategory(null)}>{t("Todos")}</button>{SUPPORT_CATEGORIES.map(([id, label]) => <button type="button" aria-pressed={category === id} key={id} className={category === id ? 'support-filter active' : 'support-filter'} onClick={() => setCategory(id)}>{label}</button>)}</div>
      {error && <p role="alert" className="support-error">{error} <button type="button" className="link" onClick={() => setReload(value => value + 1)}>{t("Try again")}</button></p>}{busy && <FppSkeleton label="Carregando perguntas…" />}{!busy && !error && faq.length === 0 && <p className="muted">Nenhuma pergunta encontrada.</p>}
      <div className="support-faq-list">{faq.map(item => <article key={item.articleId} className={`support-faq-item${open === item.articleId ? ' is-open' : ''}`}><button type="button" aria-expanded={open === item.articleId} onClick={() => setOpen(open === item.articleId ? null : item.articleId)}><span>{item.question}</span><Icon name={open === item.articleId ? 'chevronUp' : 'chevronDown'} /></button>{open === item.articleId && <p className="support-faq-answer">{item.answer}</p>}</article>)}</div>
    </Section>
  </div>
}

export function SupportComposer() {
  const nav = useNavigate(); const repo = useMemo(repoFor, [])
  const [shareDiagnostics,setShareDiagnostics] = useState(false)
  const memory=useFormDraft({draftKey:'support-new',initialValue:{category:'',subject:'',body:''}}),form=memory.draft,setForm=memory.setDraft; const [errors, setErrors] = useState(/** @type {Record<string,string>} */ ({})); const [success, setSuccess] = useState(false)
  const action = useFppAction({
    onAction: () => {
      const next = validateSupportForm(form); setErrors(next)
      if (Object.keys(next).length) return false
      return repo.createTicket({ categorySlug: form.category, subject: form.subject, body: form.body })
    },
    onSuccess: async id => {
      if (shareDiagnostics) {
        try { await getBrowserSupabaseClient()?.rpc('support_share_diagnostics',{p_ticket_id:id,p_diagnostics:readDiagnostics().slice(-20).map(({type,duration,count})=>({type,duration,count}))}) } catch { /* ticket remains available even when optional sharing fails */ }
      }
      setForm({category:'',subject:'',body:''});memory.clearDraft();setSuccess(true); nav(`/support/tickets/${id}`)
    },
    onError: err => setErrors({ form: appErrorMessage(err, 'Não foi possível enviar. Tente novamente.') }),
  })
  const submit = e => { e.preventDefault(); void action.run(e) }
  return <div className="narrow support-page fpp-ui-view fpp-screen-support"><AppHeader title="Fale com a equipe" subtitle="Responderemos pelo próprio aplicativo." backTo="/support" /><DraftRecovery memory={memory} disabled={action.state==='loading'}/><form className="support-form fpp-form-stack" onSubmit={submit} noValidate>
    {errors.form && <p role="alert" className="support-error">{errors.form}</p>}{success && <p role="status" className="support-success">Mensagem enviada. Abrindo seu chamado…</p>}
    <label>{t("Category")}<select className="field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option value="">Selecione</option>{SUPPORT_CATEGORIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>{errors.category && <small className="support-field-error">{errors.category}</small>}</label>
    <label>Assunto<TextField value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} maxLength={160} placeholder="Como podemos ajudar?" />{errors.subject && <small className="support-field-error">{errors.subject}</small>}</label>
    <label>Mensagem<TextArea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} rows={7} maxLength={10000} placeholder="Descreva sua dúvida, crítica ou sugestão…" />{errors.body && <small className="support-field-error">{errors.body}</small>}</label>
    <label className="support-diagnostics-consent"><input type="checkbox" checked={shareDiagnostics} onChange={e=>setShareDiagnostics(e.target.checked)} /> Compartilhar diagnóstico técnico deste dispositivo (opcional)</label><p className="muted">Envia somente categorias técnicas e durações para investigar este chamado, por até 30 dias. Não envia mensagens, fotos ou informações corporais.</p>
    <Button type="submit" variant="primary" state={action.state} loadingLabel="Enviando…" successLabel="Mensagem enviada. Abrindo seu chamado…">Enviar mensagem</Button>
  </form></div>
}
