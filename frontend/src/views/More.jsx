import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider.jsx'
import { t } from '../lib/i18n.js'
import Icon from '../components/Icon.jsx'
import AvatarImage from '../components/AvatarImage.jsx'
import { Section, Row } from '../components/ui.jsx'
import { DEMO, STANDALONE } from '../lib/demo.js'
import { MOBILE } from '../lib/mobile.js'
import { EXDB } from '../lib/exercises.js'
import AppHeader from '../components/AppHeader.jsx'
import { getBrowserSupabaseClient } from '../lib/supabase-client.js'
import { createProfessionalWorkflowRepository } from '../lib/professional-workflow.js'
import { createConsoleRepository } from '../lib/console.js'
import { useStore } from '../store/useStore.js'
import { confirmSheet } from '../sheets.jsx'
import { useEffect, useMemo, useState } from 'react'

function MenuRow({ icon = undefined, tint, title, subtitle = undefined, onClick = undefined, danger = false, badge = 0 }) {
  const value = badge > 0
    ? <span className="more-pending-badge" role="status" aria-label={t(badge === 1 ? '1 pending item' : '{0} pending items', badge)}>{badge}</span>
    : undefined
  return <Row icon={icon} iconTint={tint} title={title} subtitle={subtitle} value={value} accessory="chevron" danger={danger} onClick={onClick} />
}

export default function More() {
  const nav = useNavigate()
  const auth = useAuth()
  const profile = useStore(state => state.S.profile) || {}
  const activeLibraryId = useStore(state => state.S.activeLibraryId)
  const assignedVersionId = useStore(state => state.S.assignedProgram?.versionId)
  const account = auth.status === 'authenticated' ? auth.user : null
  const repo = useMemo(() => createProfessionalWorkflowRepository({ client: getBrowserSupabaseClient() }), [])
  const consoleRepo = useMemo(() => createConsoleRepository({ client: getBrowserSupabaseClient() }), [])
  const [professional, setProfessional] = useState(false)
  const [consoleAccess, setConsoleAccess] = useState(false)
  const [pendingCount, setPendingCount] = useState(0)
  useEffect(() => {
    let current = true
    setProfessional(false)
    setConsoleAccess(false)
    setPendingCount(0)
    if (account?.id) {
      repo.professionalRole(account.id).then(value => { if (current) setProfessional(value) }).catch(() => { if (current) setProfessional(false) })
      consoleRepo.adminRole(account.id).then(value => { if (current) setConsoleAccess(value) }).catch(() => { if (current) setConsoleAccess(false) })
      // Real pending badge: link requests awaiting the professional plus plan
      // updates not yet in use. Failures simply leave the badge hidden.
      const requests = typeof repo.studentLinkRequests === 'function'
        ? repo.studentLinkRequests().then(rows => rows.filter(row => row.status === 'pending').length).catch(() => 0)
        : Promise.resolve(0)
      const updates = typeof repo.planLibrary === 'function'
        ? repo.planLibrary().then(library => (Array.isArray(library?.items) ? library.items : [])
            .filter(item => item.source_type === 'professional' && item.available && item.plan_update &&
              !(item.id === activeLibraryId && item.version?.id === assignedVersionId)).length).catch(() => 0)
        : Promise.resolve(0)
      Promise.all([requests, updates]).then(([a, b]) => { if (current) setPendingCount(a + b) })
    }
    return () => { current = false }
  }, [account?.id, repo, consoleRepo, activeLibraryId, assignedVersionId])

  const guestName = MOBILE || STANDALONE ? t('Guest mode') : DEMO ? t('Demo') : t('Guest mode')
  const profileName = typeof profile.name === 'string' ? profile.name.trim() : ''
  const displayName = profileName || (account ? t('Signed in to your account') : guestName)
  const email = account?.email || (account ? t('Signed in to your account') : t('Local profile'))
  const signOut = () => confirmSheet({
    title: 'Sair da conta?', message: 'Sua sessão será encerrada neste dispositivo.', confirmText: 'Sair', danger: true,
    onConfirm: async () => {
      const result = await auth.signOut()
      if (result?.kind && result.kind !== 'success') throw new Error('sign_out_failed')
      nav('/')
      return true
    },
  })

  return <div className="narrow more-page fpp-ui-view fpp-screen-more">
    <AppHeader title={t("Account")} subtitle={t('Settings, history & account')} />

    <button type="button" className="more-account-card" aria-label="Abrir dados pessoais" onClick={() => nav('/personal-data')}>
      <span className="more-account-avatar"><AvatarImage avatarId={profile.avatarId} alt="" /></span>
      <span className="more-account-copy"><strong>{displayName}</strong><span>{email}</span><em>{account ? 'Ver conta' : 'Editar perfil'} <Icon name="chevronRight" /></em></span>
      <Icon name="chevronRight" className="more-account-chevron" />
    </button>

    <Section title={t("General")} className="more-section" collapsible defaultOpen>
      <MenuRow icon="person" tint="var(--teal)" title={t("Personal data")} subtitle="Seus dados e informações" onClick={() => nav('/personal-data')} />
      <MenuRow icon="gear" tint="var(--acc)" title={t('Settings')} subtitle={t('Language, units, backup & preferences')} onClick={() => nav('/settings')} />
      {consoleAccess && <MenuRow icon="gear" tint="var(--purple)" title="Central da plataforma" subtitle="Operação da plataforma" onClick={() => nav('/console')} />}
    </Section>

    <Section title={t("Treino")} className="more-section" collapsible defaultOpen={false}>
      <MenuRow icon="list" tint="var(--teal)" title={t('Exercises')} subtitle={t('{0} exercises in the catalogue', EXDB.length)} onClick={() => nav('/library')} />
      <MenuRow icon="history" tint="var(--blue)" title={t('History')} subtitle={t('All your past workouts')} onClick={() => nav('/progress/history')} />
      <MenuRow icon="chartLine" tint="var(--teal)" title="Evolução corporal" subtitle="Medidas semanais e evolução do corpo" onClick={() => nav('/progress/body')} />
    </Section>

    {account && <Section title={t('Follow-up')} className="more-section more-followup-section" collapsible defaultOpen>
      <MenuRow icon="personCircle" tint="var(--teal)" title={t("Meus profissionais")} subtitle="Programas e prescrições dos seus profissionais" badge={pendingCount} onClick={() => nav('/student/professionals')} />
    </Section>}

    {professional && <Section title={t("Profissional")} className="more-section" collapsible defaultOpen>
      <MenuRow icon="clipboard" tint="var(--purple)" title={t("Área profissional")} subtitle="Alunos, convites e programas" onClick={() => nav('/professional')} />
      <MenuRow icon="personCircle" tint="var(--purple)" title={t("Perfil profissional")} subtitle="Sua apresentação para os alunos" onClick={() => nav('/professional/profile')} />
    </Section>}

    {account && !professional && <Section title={t('Account')} className="more-section" collapsible defaultOpen>
      <MenuRow icon="clipboard" tint="var(--purple)" title={t('Tornar-se profissional')} subtitle={t('Create your profile to coach students')} onClick={() => nav('/professional/profile')} />
    </Section>}

    <Section title="Conta, privacidade e suporte" className="more-section" collapsible defaultOpen={false}>
      <MenuRow icon="info" tint="var(--blue)" title="Ajuda e suporte" subtitle="Dúvidas, críticas e sugestões" onClick={() => nav('/support')} />
      <MenuRow icon="info" tint="var(--blue)" title={t("Aviso de Privacidade")} subtitle="Tratamento dos dados pessoais" onClick={() => nav('/privacy')} />
      <MenuRow icon="shield" tint="var(--teal)" title="Termos e privacidade" subtitle="Privacidade, cookies e direitos LGPD" onClick={() => nav('/privacy-settings')} />
      <MenuRow icon="info" tint="var(--grey)" title="Licenças de terceiros" subtitle="Modelos 3D e bibliotecas usadas no app" onClick={() => nav('/licencas-terceiros')} />
      {account && <MenuRow icon="signOut" tint="var(--red)" title="Sair da conta" subtitle="Encerrar a sessão neste dispositivo" danger onClick={signOut} />}
    </Section>
    <p className="small dim">Fit Pro Player · {import.meta.env.VITE_APP_VERSION}</p>
  </div>
}
