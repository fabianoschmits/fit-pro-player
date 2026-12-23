import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ageFromBirthDate, currentProfileWeight, heightText, weightText } from './lib/profile.js'
import { calculateBmi, getBmiDetails } from './lib/bmi.js'
import BmiModal from './components/BmiModal.jsx'
import { toDisplayMass } from './lib/mass.js'
import { PROFILE_MOTIVATION_MESSAGES, profileMotivationMessage } from './lib/profile-motivation.js'
import { useTrainingCycles } from './lib/use-training-cycles.js'
import { CommunityAccessProvider, CommunityAccessGate } from './community-access/CommunityAccess.jsx'
import { createTabSync } from './lib/tab-sync.js'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from './store/useStore.js'
import { observeInsightsOpening } from './lib/insights-performance.js'
import { activateInsights, installInsightsTransport, trackInsight } from './lib/insights-client.js'
import { useAuth } from './auth/AuthProvider.jsx'
import { openAuthSheet } from './components/AuthSheet.jsx'
import { useUI } from './store/useUI.js'
import { bindUI } from './components/ui.jsx'
import { ACCENTS } from './lib/format.js'
import { DEFAULT_LANG, setLang, useLang, t } from './lib/i18n.js'
import { setNav, nav } from './lib/nav.js'
import { initBackButton } from './lib/back.js'
import { useWakeLock } from './lib/wakelock.js'
import TabBar from './components/TabBar.jsx'
import PageTransition from './components/PageTransition.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import Modals from './components/Modals.jsx'
import Toast from './components/Toast.jsx'
import { FppSkeleton } from './components/FppFeedback.jsx'
import AvatarImage from './components/AvatarImage.jsx'
import { getBrowserSupabaseClient } from './lib/supabase-client.js'
import RestTimer from './components/RestTimer.jsx'
import Landing from './views/Landing.jsx'
import PrivacyPages from './views/PrivacyPages.jsx'
import PrivacySettings from './views/PrivacySettings.jsx'
import PrivacyConsentModal from './components/PrivacyConsentModal.jsx'

import { createTrainingRepository } from './lib/training-repository.js'
import { attachDomainFocusRefresh, createDomainRefresh } from './lib/domain-refresh.js'
import { createAccountDomainSync } from './lib/account-domain-sync.js'
import { createTrainingCheckinRepository, createTrainingCheckinSync } from './lib/training-checkin-repository.js'
import { createProfessionalProfileRepository } from './lib/professional-profile.js'

import { flushProfessionalEvents } from './lib/professional-events.js'
import { startNotificationCoordinator, syncNotificationPreferences, syncNotificationVisibility, reconnectNotifications, refreshNotificationReadiness, hasBackgroundNotifications, useNotificationStatus } from './lib/notification-client.js'
import { createForegroundNotificationScheduler } from './lib/foreground-notification-scheduler.js'
import { createNativePushAdapter } from './lib/native-push.js'
import { MOBILE } from './lib/mobile.js'
import { Capacitor } from '@capacitor/core'
const loadHome = () => import('./views/Home.jsx')
const loadPlan = () => import('./views/Plan.jsx')
const loadAccountOnboarding = () => import('./views/AccountOnboarding.jsx')
const loadRoutineEdit = () => import('./views/RoutineEdit.jsx')
const loadWorkout = () => import('./views/Workout.jsx')
const loadStats = () => import('./views/Stats.jsx')
const loadExerciseProgress = () => import('./views/ExerciseProgress.jsx')
const loadMuscleProgress = () => import('./views/MuscleProgress.jsx')
const loadActivityProgress = () => import('./views/ActivityProgress.jsx')
const loadWeightProgress = () => import('./views/WeightProgress.jsx')
const loadHistory = () => import('./views/History.jsx')
const loadMore = () => import('./views/More.jsx')
const loadLibrary = () => import('./views/Library.jsx')
const loadPilot3D = () => import('./views/Pilot3D.jsx')
const loadThirdPartyLicenses = () => import('./views/ThirdPartyLicenses.jsx')
const loadCommunity = () => import('./views/Community.jsx')
const loadSettings = () => import('./views/Settings.jsx')
const loadPersonalData = () => import('./views/PersonalData.jsx')
const loadBodyProgress = () => import('./views/BodyProgress.jsx')
const loadProfessionalProfile = () => import('./views/ProfessionalProfile.jsx')
const loadProfessionalDashboard = () => import('./views/ProfessionalDashboard.jsx')
const loadProfessionalInvites = () => import('./views/ProfessionalInvites.jsx')
const loadInviteLanding = () => import('./views/InviteLanding.jsx')
const loadProfessionalStudents = () => import('./views/ProfessionalStudents.jsx')
const loadProfessionalStudentPage = () => import('./views/ProfessionalStudentPage.jsx')
const loadProfessionalPrograms = () => import('./views/ProfessionalPrograms.jsx')
const loadStudentProfessionals = () => import('./views/StudentProfessionals.jsx')
const loadStudentProfessionalDetail = () => import('./views/StudentProfessionalDetail.jsx')
const loadStudentProfessionalMaterials = () => import('./views/StudentProfessionalMaterials.jsx')
const loadConsole = () => import('./views/Console.jsx')
const loadSupport = () => import('./views/Support.jsx')
const loadSupportTickets = () => import('./views/SupportTickets.jsx')
const loadSupportTicket = () => import('./views/SupportTicket.jsx')
const loadSheets = () => import('./sheets.jsx')

const Home = lazy(loadHome)
const HomeGlass = lazy(() => import('./experiments/home-glass/HomeGlass.jsx'))
const AlternativeMenus = lazy(() => import('./experiments/alternative-menus/AlternativeMenus.jsx'))
const WorkoutPlayers = lazy(() => import('./experiments/workout-players/WorkoutPlayers.jsx'))
const TrainingPeriodization = lazy(() => import('./views/TrainingPeriodization.jsx'))
const ProfessionalTrainingPeriodization = lazy(() => import('./views/ProfessionalTrainingPeriodization.jsx'))
const Plan = lazy(loadPlan)
const AccountOnboarding = lazy(loadAccountOnboarding)
const RoutineEdit = lazy(loadRoutineEdit)
const Workout = lazy(loadWorkout)
const Stats = lazy(loadStats)
const ExerciseProgress = lazy(loadExerciseProgress)
const MuscleProgress = lazy(loadMuscleProgress)
const ActivityProgress = lazy(loadActivityProgress)
const WeightProgress = lazy(loadWeightProgress)
const History = lazy(loadHistory)
const More = lazy(loadMore)
const Library = lazy(loadLibrary)
const Pilot3D = lazy(loadPilot3D)
const ThirdPartyLicenses = lazy(loadThirdPartyLicenses)
const CommunityMessages = lazy(() => import('./views/CommunityMessages.jsx'))
const Community = lazy(loadCommunity)
const Settings = lazy(loadSettings)
const MotionFeedback = lazy(() => import('./views/MotionFeedback.jsx'))
const PersonalData = lazy(loadPersonalData)
const BodyProgress = lazy(loadBodyProgress)
const TrainingComparison = lazy(() => import('./views/TrainingComparison.jsx'))
const loadWeeklyProgress = () => import('./views/WeeklyProgress.jsx')
const WeeklyProgress = lazy(loadWeeklyProgress)
const ProgressPhotos = lazy(() => import('./views/ProgressPhotos.jsx'))
const ProfessionalProfile = lazy(loadProfessionalProfile)
const ProfessionalDashboard = lazy(loadProfessionalDashboard)
const ProfessionalInsights = lazy(() => import('./views/ProfessionalInsights.jsx'))
const ProfessionalInvites = lazy(loadProfessionalInvites)
const InviteLanding = lazy(loadInviteLanding)
const ProfessionalStudents = lazy(loadProfessionalStudents)
const ProfessionalStudentPage = lazy(loadProfessionalStudentPage)
const ProfessionalLinkRequestPage = lazy(() => import('./views/ProfessionalLinkRequestPage.jsx'))
const ProfessionalPrograms = lazy(loadProfessionalPrograms)
const ProfessionalStudentPlan = lazy(() => import('./views/ProfessionalStudentPlan.jsx'))
const StudentProfessionals = lazy(loadStudentProfessionals)
const StudentConnect = lazy(() => loadStudentProfessionals().then(module => ({ default: module.StudentConnect })))
const StudentProfessionalDetail = lazy(loadStudentProfessionalDetail)
const StudentProfessionalMaterials = lazy(loadStudentProfessionalMaterials)
const ConsoleCommunity = lazy(() => loadConsole().then(module => ({ default: module.ConsoleCommunity })))
const ConsoleHome = lazy(loadConsole)
const ConsoleLaboratory = lazy(() => loadConsole().then(module => ({ default: module.ConsoleLaboratory })))
const ConsoleUsers = lazy(() => loadConsole().then(module => ({ default: module.ConsoleUsers })))
const ConsoleProfessionals = lazy(() => loadConsole().then(module => ({ default: module.ConsoleProfessionals })))
const ConsoleUserPage = lazy(() => loadConsole().then(module => ({ default: module.ConsoleUserPage })))
const ConsoleSupport = lazy(() => loadConsole().then(module => ({ default: module.ConsoleSupport })))
const ConsoleSupportTicket = lazy(() => loadConsole().then(module => ({ default: module.ConsoleSupportTicket })))
const ConsoleInsights = lazy(() => loadConsole().then(module => ({ default: module.ConsoleInsights })))
const ConsoleSystem = lazy(() => loadConsole().then(module => ({ default: module.ConsoleSystem })))
const ConsoleSprites = lazy(() => loadConsole().then(module => ({ default: module.ConsoleSprites })))
const ConsoleFaq = lazy(() => loadConsole().then(module => ({ default: module.ConsoleFaq })))
const ConsoleFaqEditor = lazy(() => loadConsole().then(module => ({ default: module.ConsoleFaqEditor })))
const Support = lazy(loadSupport)
const SupportComposer = lazy(() => loadSupport().then(module => ({ default: module.SupportComposer })))
const SupportTickets = lazy(loadSupportTickets)
const SupportTicket = lazy(loadSupportTicket)

// Once the PWA shell is installed, warm its core routes while the browser is idle. Requests
// pass through the service worker and become available offline without delaying first paint.
export const preloadCoreRoutes = () => Promise.allSettled([
  loadWeeklyProgress(),
  loadHome(), loadPlan(), loadAccountOnboarding(), loadRoutineEdit(), loadWorkout(), loadStats(), loadExerciseProgress(), loadMuscleProgress(), loadActivityProgress(), loadWeightProgress(), loadHistory(), loadPersonalData(),
    loadLibrary(), loadCommunity(), loadSettings(), loadBodyProgress(), loadProfessionalDashboard(), loadProfessionalInvites(), loadInviteLanding(), loadProfessionalStudents(), loadProfessionalStudentPage(), loadProfessionalPrograms(), loadStudentProfessionals(), loadSheets(),
])

const startFlow = (...args) => loadSheets().then(module => module.startFlow(...args))

bindUI(useUI)   // lets the shared controls open sheets without importing the store at module scope

function randomMotivationMessageIndex(exclude = null) {
  if (PROFILE_MOTIVATION_MESSAGES.length < 2 || exclude == null) {
    return Math.floor(Math.random() * PROFILE_MOTIVATION_MESSAGES.length)
  }
  const index = Math.floor(Math.random() * (PROFILE_MOTIVATION_MESSAGES.length - 1))
  return index >= exclude ? index + 1 : index
}

function weightGoalProgressPercent(S) {
  const current = currentProfileWeight(S)
  const target = Number(S.targetW) || null
  if (!(current > 0) || !(target > 0)) return null
  const first = (S.bodyweight || []).reduce((earliest, entry) => {
    if (!entry || !(entry.w > 0)) return earliest
    if (!earliest) return entry
    if (String(entry.d || '') < String(earliest.d || '')) return entry
    if (String(entry.d || '') === String(earliest.d || '') && (entry.t || 0) < (earliest.t || 0)) return entry
    return earliest
  }, null)?.w
  const start = first > 0 ? first : current
  const total = Math.abs(start - target)
  if (!total) return current === target ? 100 : 0
  const progress = target > start
    ? (current - start) / total
    : (start - current) / total
  return Math.round(Math.min(1, Math.max(0, progress)) * 100)
}

function applyPrefs(theme, accent) {
  const de = document.documentElement
  de.dataset.theme = theme === 'light' ? 'light' : 'dark'
  de.dataset.accent = ACCENTS[accent] ? accent : 'lime'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', de.dataset.theme === 'light' ? '#eef2f6' : '#000000')
}

function RouteFallback() {
  return <div className="narrow" data-route-loading=""><FppSkeleton label={t('Loading…')} rows={3} /></div>
}

export function CanonicalRedirect({ to }) {
  const location = useLocation()
  return <Navigate replace to={{ pathname: to, search: location.search, hash: location.hash }} state={location.state} />
}

export function ProfileHeader({ S, preview }) {
  const [messageIndex, setMessageIndex] = useState(randomMotivationMessageIndex)
  const [messageIsVisible, setMessageIsVisible] = useState(true)
  const reduceMotion = useReducedMotion()
  const profile = preview ? { ...S.profile, ...preview } : S.profile
  const goalProgressPercent = weightGoalProgressPercent(S)
  const progress = goalProgressPercent == null ? 0 : goalProgressPercent
  const currentWeight = currentProfileWeight(S)
  const age = ageFromBirthDate(profile?.birthDate)
  const bmiValue = calculateBmi(currentWeight, profile?.heightCm)
  const bmiDetails = getBmiDetails(bmiValue, profile?.heightCm)

  const openBmiModal = () => {
    useUI.getState().openSheet(close => (
      <BmiModal
        bmi={bmiValue}
        heightCm={profile?.heightCm}
        weightKg={currentWeight}
        unit={S.displayUnit || 'kg'}
        close={close}
      />
    ), { className: 'bmi-sheet' })
  }

  const facts = [
    age != null ? t('{0} years', age) : null,
    profile?.heightCm > 0 ? `${heightText(profile.heightCm)} m` : null,
    currentWeight > 0 ? `${weightText(toDisplayMass(currentWeight, S.displayUnit || 'kg'))} ${S.displayUnit || 'kg'}` : null,
  ].filter(Boolean)
  useEffect(() => {
    setMessageIsVisible(true)
    if (S.motivationTone === 'off') return undefined

    let hideTimer
    let showTimer
    const visibleFor = 5200
    const scheduleNextMessage = () => {
      hideTimer = window.setTimeout(() => {
        setMessageIsVisible(false)
        showTimer = window.setTimeout(() => {
          setMessageIndex(randomMotivationMessageIndex)
          setMessageIsVisible(true)
          scheduleNextMessage()
        }, 800)
      }, visibleFor)
    }
    scheduleNextMessage()
    return () => {
      window.clearTimeout(hideTimer)
      window.clearTimeout(showTimer)
    }
  }, [S.motivationTone])
  if (!S.onboardingDone || !profile?.name) return null
  return <header className="profile-hero" aria-label={profile.name}>
    <div className="profile-hero-avatar">
      <AnimatePresence mode="sync">
        <motion.span
          key={profile.avatarId}
          className="profile-hero-avatar-enter"
          aria-hidden="true"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.26, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <AvatarImage avatarId={profile.avatarId} />
        </motion.span>
      </AnimatePresence>
      {S.motivationTone !== 'off' && <div className="profile-hero-message-stage">
        <AnimatePresence mode="wait" initial={false}>
          {messageIsVisible && <motion.span
            key={messageIndex}
            className="profile-hero-message"
            initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 5, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -2, scale: 0.99 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {profileMotivationMessage(messageIndex)}
          </motion.span>}
        </AnimatePresence>
      </div>}
    </div>
    <div className="profile-hero-content">
      <div className="profile-hero-copy">
        <strong className="profile-hero-name">{profile.name}</strong>
      </div>
      <div className="profile-hero-facts">
        <span>{facts.join(' · ')}</span>
        {bmiDetails && (
          <>
            <span className="profile-hero-fact-sep" aria-hidden="true">·</span>
            <button
              type="button"
              className="profile-hero-bmi-badge tap"
              onClick={openBmiModal}
              title="Clique para ver detalhes do seu IMC"
              aria-label={`IMC ${bmiDetails.bmi.toFixed(1).replace('.', ',')} (${bmiDetails.label}). Clique para ver detalhes.`}
            >
              <span className="profile-hero-bmi-dot" style={{ backgroundColor: bmiDetails.color }} aria-hidden="true" />
              <span>IMC {bmiDetails.bmi.toFixed(1).replace('.', ',')}</span>
            </button>
          </>
        )}
      </div>
      <div className="profile-hero-goal">
        {goalProgressPercent == null ? <button type="button" className="profile-hero-define-goal" onClick={() => { void loadSheets().then(module => module.goalSheet()) }}>{t('Set goal')}</button> : <>
        <div className="profile-hero-goal-head" aria-hidden="true">
          <span>{t('Weight goal')}</span>
          <strong>{goalProgressPercent == null ? '--' : `${goalProgressPercent}%`}</strong>
        </div>
        <div
          className="profile-hero-progress"
          role="progressbar"
          aria-label={t('Weight goal')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={goalProgressPercent == null ? undefined : goalProgressPercent}
          aria-valuetext={goalProgressPercent == null ? '--' : `${goalProgressPercent}%`}
        >
          <motion.span
            initial={false}
            animate={{ scaleX: progress / 100 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          />
        </div>
        </>}
      </div>
    </div>
  </header>
}

function Shell() {
  useTrainingCycles()
  const navigate = useNavigate()
  const loc = useLocation()
  const auth = useAuth()
  const insightsRoute = useRef('')
  useEffect(() => {
    activateInsights(auth.status === 'authenticated' && !auth.user?.isAnonymous ? auth.user?.id : null)
    const dispose = installInsightsTransport()
    const stopOpening = observeInsightsOpening()
    return () => { stopOpening(); dispose() }
  }, [auth.status, auth.user?.id, auth.user?.isAnonymous])
  useEffect(() => {
    if (auth.status !== 'authenticated' || auth.user?.isAnonymous || insightsRoute.current === loc.pathname || loc.pathname.startsWith('/console')) return
    insightsRoute.current = loc.pathname
    trackInsight('screen_viewed', { route: loc.pathname })
  }, [loc.pathname, auth.status, auth.user?.isAnonymous])
  const recoveryShown = useRef(false)
  const boot = useStore(s => s.boot)
  const { S, ready } = useStore()
  const [accountRead, setAccountRead] = useState({ accountId: '', state: 'idle' })
  const [accountReadAttempt, setAccountReadAttempt] = useState(0)
  const sessionReadOnly = useUI(s => s.sessionReadOnly)
  const profilePreview = useUI(s => s.profilePreview)
  const isGuest = useStore(s => s.isGuest())
  const appEntered = useStore(s => s.isAppEntered ? s.isAppEntered() : s.isGuest())
  const authenticated = auth.status === 'authenticated'
  const authed = (authenticated || isGuest) && appEntered
  const accountRestoring = authenticated && !S.onboardingDone && typeof getBrowserSupabaseClient()?.rpc === 'function'
    && (accountRead.accountId !== auth.user?.id || accountRead.state !== 'ready')
  const profileEditorOpen = loc.pathname === '/plan' && new URLSearchParams(loc.search).get('profile') === 'edit'
  const showProfileHeader = loc.pathname === '/home' || loc.pathname === '/tests/home-glass' || profileEditorOpen
  const inviteEntry = ['/connect', '/student/professionals', '/student/professionals/add'].includes(loc.pathname)
  const queryInviteCode = inviteEntry ? new URLSearchParams(loc.search).get('code') || '' : ''
  const invitePath = loc.pathname.startsWith('/invite/') || loc.pathname === '/connect' || loc.pathname === '/student/professionals/add' || (inviteEntry && !!queryInviteCode)
  const publicPrivacyPath = ['/privacy', '/terms', '/data-rights'].includes(loc.pathname)
  const pilot3dEnabled = import.meta.env.VITE_PILOT_3D === '1'
  const publicPilotPath = pilot3dEnabled && ['/piloto-3d', '/licencas-terceiros'].includes(loc.pathname)
  const inviteAcceptedPath = new URLSearchParams(loc.search).get('invite') === 'accepted' || new URLSearchParams(loc.search).get('request') === 'pending'
  const inviteAuthenticated = invitePath && authenticated && ready
  const pendingInviteCode = loc.pathname.match(/^\/invite\/([^/]+)/)?.[1] || queryInviteCode
  const langV = useLang()   // re-renders the whole shell when the language (pack) changes
  useEffect(() => { setNav(navigate) }, [navigate])
  useEffect(() => {
    if (pendingInviteCode) sessionStorage.setItem('fpp-pending-invite', pendingInviteCode)
  }, [pendingInviteCode])
  useEffect(() => {
    if (!ready || !authenticated || !appEntered || invitePath) return
    const pending = sessionStorage.getItem('fpp-pending-invite')
    if (pending) navigate(`/invite/${encodeURIComponent(pending)}`, { replace: true })
  }, [ready, authenticated, appEntered, invitePath, loc.pathname, navigate])
  useEffect(() => {
    if (auth.status === 'initializing') return
    const result = boot({ supabaseUserId: auth.status === 'authenticated' ? auth.user?.id || null : null })
    let disposed = false
    const token = useStore.getState().getScopeToken?.()
    const currentScope = () => !disposed && (!token || useStore.getState().isScopeCurrent?.(token))
    if (auth.status === 'authenticated') Promise.resolve(result).then(() => { if (currentScope()) useStore.getState?.().enterApp?.() })
    return () => { disposed = true }
  }, [auth.status, auth.user?.id, boot])
  useEffect(() => {
    if (sessionReadOnly || auth.status !== 'authenticated' || !auth.user?.id || !ready || !appEntered) return undefined
    const client = getBrowserSupabaseClient()
    if (!client || typeof client.rpc !== 'function') return undefined
    const accountId = auth.user.id
    const token = useStore.getState().getScopeToken?.()
    let connected = true
    const current = id => connected && !useUI.getState().sessionReadOnly && id === accountId && useStore.getState().isScopeCurrent?.(token)
    setAccountRead({ accountId, state: 'loading' })
    let historyComplete = false
    const repository = createTrainingRepository({ client, accountId, onHistoryRead: evidence => {
      if (!current(accountId)) return
      historyComplete = evidence.complete
      // Revoke old proof before projecting a newly truncated response.
      if (!historyComplete) useStore.getState().setAccountHistory({ accountId, state: 'loading', complete: false })
    } })
    let tabSync = null
    const checkins=createTrainingCheckinSync({repository:createTrainingCheckinRepository(client),accountId,getState:()=>useStore.getState().S,replaceState:next=>useStore.getState().replaceState(next,false),isCurrent:()=>current(accountId),isOnline:()=>navigator.onLine!==false})
    let observedSyncState = 'saved'
    const sync = createAccountDomainSync({
      repository,
      getState: () => useStore.getState().S,
      replaceState: next => useStore.getState().replaceState(next, false),
      isCurrent: () => current(accountId),
      isOnline: () => navigator.onLine !== false,
      onStatus: status => {
        if (!current(accountId)) return
        useStore.getState().setAccountSyncStatus(status)
        if (status.state !== observedSyncState) {
          if (status.state === 'error') trackInsight('sync_failed',{action:'account_sync',error_category:'sync_failed'})
          if (status.state === 'saved' && observedSyncState === 'error') trackInsight('sync_recovered',{action:'account_sync'})
          observedSyncState=status.state
        }
      },
      onCommitted: (domain, revision) => tabSync?.publish(domain, revision),
    })
    useStore.getState().configureAccountSync(() => Promise.all([sync.retry(), refresh.refresh('history'),checkins.flush()]), (data, context) => sync.acceptConfirmedPlan(data, context), () => sync.beginPlanApplication())
    const loadPreferences = async () => {
      const data = await repository.loadPreferences()
      if (auth.user?.accountType !== 'professional' || data.values?.onboardingDone) return data
      const profiles = createProfessionalProfileRepository({ client })
      const [role, profile] = await Promise.all([profiles.role(accountId), profiles.own(accountId)])
      if (!role || !profile?.professionalName) return data
      // An existing owned coaching profile is completion evidence even when the
      // older signup never wrote the personal-training preferences marker.
      return { ...data, values: { ...data.values, onboardingDone: true, onboardingVersion: 1,
        profile: { ...data.values?.profile, name: data.values?.profile?.name || profile.professionalName,
          completedAt: data.values?.profile?.completedAt || profile.updatedAt || profile.createdAt || Date.now() } } }
    }
    const refresh = createDomainRefresh({
      accountId,
      repository: { ...repository, loadPreferences },
      isCurrent: current,
      apply: (domain, data) => sync.acceptRemote(domain, data),
      onStatus: ({ domains }) => {
        if (current(accountId)) useStore.getState().setAccountHistory({ accountId, state: domains.history.state, complete: historyComplete })
        if (current(accountId) && ['ready', 'error'].includes(domains.preferences.state)) {
          setAccountRead({ accountId, state: domains.preferences.state })
        }
      },
    })
    const planChannel = typeof client.channel === 'function' ? client.channel(`account-plan:${accountId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'athlete_schedules', filter: `user_id=eq.${accountId}` }, () => { if (current(accountId)) void refresh.refresh('plan') }).subscribe() : null
    if (typeof BroadcastChannel !== 'undefined') tabSync = createTabSync({accountId,refresh:domain=>refresh.refresh(domain),getRevision:domain=>sync.revision(domain)})
    const unsubscribe = useStore.subscribe((state, previous) => {
      if (state.S !== previous.S && current(accountId)) {
        void sync.changed()
        if(state.S.pendingCheckinOperations!==previous.S.pendingCheckinOperations || state.S.trainingCheckIns!==previous.S.trainingCheckIns || state.S.workouts!==previous.S.workouts)void checkins.flush()
      }
    })
    void refresh.boot().then(() => { if (current(accountId)) {void sync.start();void checkins.flush()} })
    const detach = attachDomainFocusRefresh({ refresh: refresh.refresh, domains: ['preferences', 'plan', 'history', 'body'] })
    const retry = () => { if (current(accountId)) {void sync.retry();void checkins.flush()} }
    let authRetryTimer = null
    const detachAuth = repository.onAuthRestored(() => {
      window.clearTimeout(authRetryTimer)
      authRetryTimer = window.setTimeout(retry, 0)
    })
    const reconnect = () => {
      if (!current(accountId)) return
      void sync.retry()
      void checkins.flush()
      for (const domain of ['preferences', 'plan', 'history', 'body']) void refresh.refresh(domain)
    }
    window.addEventListener('online', reconnect)
    window.addEventListener('focus', retry)
    return () => {
      connected = false
      tabSync?.dispose()
      if (planChannel) void client.removeChannel(planChannel)
      sync.dispose()
      checkins.dispose()
      unsubscribe()
      detach()
      detachAuth()
      window.clearTimeout(authRetryTimer)
      window.removeEventListener('online', reconnect)
      window.removeEventListener('focus', retry)
      useStore.getState().releaseAccountSync()
    }
  }, [auth.status, auth.user?.id, auth.user?.accountType, ready, appEntered, accountReadAttempt, sessionReadOnly])
  useEffect(() => {
    if (sessionReadOnly || auth.status !== 'authenticated' || !auth.user?.id || !ready || !appEntered) return undefined
    const client = getBrowserSupabaseClient()
    if (!client || typeof client.rpc !== 'function') return undefined
    const accountId = auth.user.id
    const store = useStore.getState()
    store.configureSessionRecovery(createTrainingRepository({ client, accountId }), accountId)
    void store.flushSessionRecovery()
    const flush = () => { void useStore.getState().flushSessionRecovery() }
    const visible = () => { if (document.visibilityState === 'visible') flush() }
    window.addEventListener('online', flush)
    window.addEventListener('focus', flush)
    document.addEventListener('visibilitychange', visible)
    return () => {
      window.removeEventListener('online', flush)
      window.removeEventListener('focus', flush)
      document.removeEventListener('visibilitychange', visible)
      useStore.getState().releaseSessionRecovery(accountId)
    }
  }, [auth.status, auth.user?.id, ready, appEntered, sessionReadOnly])
  useEffect(() => {
    if (sessionReadOnly || auth.status !== 'authenticated' || !auth.user?.id || !ready || !appEntered) return undefined
    const client = getBrowserSupabaseClient()
    if (!client) return undefined
    const sync = () => {
      const state = useStore.getState()
      if (useUI.getState().sessionReadOnly || state.getActiveLocalScope?.().userId !== auth.user.id) return
      void flushProfessionalEvents({ client, store: useStore, userId: auth.user.id })
    }
    const timer = window.setTimeout(sync, 900)
    window.addEventListener('online', sync)
    return () => { window.clearTimeout(timer); window.removeEventListener('online', sync) }
  }, [auth.status, auth.user?.id, ready, appEntered, S, sessionReadOnly])
  useEffect(() => {
    if (!ready || !authed) return undefined
    const userId = authenticated ? auth.user?.id : null
    const getState = () => useStore.getState().S
    const messages = {
      workout_reminder: 'Your planned workout is coming up.',
      weight_reminder: 'Time to record your weight.', measurement_reminder: 'Time to record your body measurements.',
      student_plan_selected: 'O aluno está usando o plano que você enviou.',
      student_plan_left: 'O aluno deixou de usar seu plano. Abra o perfil para ver o plano atual.',
      program_received: 'Novo plano recebido. Abra sua biblioteca para visualizar e aplicar.',
      program_updated: 'Your training plan has an update.', program_removed: 'Your training plan has an update.',
      relationship_accepted: 'Your professional connection has an update.', relationship_ended: 'Your professional connection has an update.',
      student_workout_completed: 'A student recorded a workout update.', student_workout_abandoned: 'A student recorded a workout update.',
      verification_changed: 'Your professional verification has an update.',
    }
    const notify = kind => {
      if (messages[kind]) useUI.getState().toast(t(messages[kind]))
      if (kind === 'student_plan_selected' || kind === 'student_plan_left') window.dispatchEvent(new Event('professional-plan-selection-changed'))
    }
    const nativePush = MOBILE && Capacitor.getPlatform() === 'android' && Capacitor.isNativePlatform() ? createNativePushAdapter({
      expectedOwnerId: userId, notify, navigate: nav, onToken: () => { void reconnectNotifications() }, onVisibility: () => { void syncNotificationVisibility(); local.sync() },
    }) : null
    const environment = nativePush ? { document: { get hidden() { return !nativePush.active || document.hidden }, get visibilityState() { return nativePush.active ? document.visibilityState : 'hidden' } },
      navigator, storage: localStorage, crypto, now: Date.now, nativePush } : undefined
    const disposeCoordinator = startNotificationCoordinator({ client: userId ? getBrowserSupabaseClient() : null, userId, getState, notify, ...(environment ? { environment } : {}) })
    const local = createForegroundNotificationScheduler({ scope: userId || 'guest', getState, backgroundEnabled: hasBackgroundNotifications, notify,
      ...(environment ? { environment: { document: environment.document, localStorage, Date, setTimeout, clearTimeout } } : {}) })
    const unsubscribeStore = useStore.subscribe((state, previous) => {
      if (state.S !== previous.S) {
        syncNotificationPreferences(); local.sync()

      }
    })
    const unsubscribeStatus = useNotificationStatus.subscribe(() => local.sync())
    const visibility = () => { void syncNotificationVisibility(); local.sync() }
    const online = () => { void reconnectNotifications(); refreshNotificationReadiness(); local.sync() }
    const workerChanged = () => refreshNotificationReadiness()
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('online', online)
    navigator.serviceWorker?.addEventListener('controllerchange', workerChanged)
    local.sync()
    return () => {
      useUI.getState().stopManualSet()
      unsubscribeStore(); unsubscribeStatus(); local.dispose(); disposeCoordinator(); nativePush?.dispose()
      document.removeEventListener('visibilitychange', visibility); window.removeEventListener('online', online)
      navigator.serviceWorker?.removeEventListener('controllerchange', workerChanged)
    }
  }, [auth.user?.id, authenticated, authed, ready])
  useEffect(() => {
    if (auth.recovery !== 'required') {
      recoveryShown.current = false
      return
    }
    if (recoveryShown.current) return
    recoveryShown.current = true
    openAuthSheet('reset_password')
  }, [auth.recovery])
  useEffect(() => { if (ready && authed) return useUI.getState().connectTimers(); if (!authed) useUI.getState().clearTimerSurfaces(true) }, [ready, authed, auth.user?.id])
  useEffect(() => { applyPrefs(S.theme, S.accent) }, [S.theme, S.accent])
  useEffect(() => {
    if (!ready || navigator.onLine === false) return
    import('./lib/exercise-preloader.js').then(({ preloadExerciseSpritesByIds, getPlanExerciseIds }) => {
      const ids = getPlanExerciseIds(S.routines)
      preloadExerciseSpritesByIds(ids).catch(() => {})
    }).catch(() => {})
  }, [S.routines, ready])
  useEffect(() => { setLang(S.lang || DEFAULT_LANG) }, [S.lang])
  useEffect(() => { document.documentElement.lang = (S.lang || DEFAULT_LANG) === 'pt' ? 'pt-BR' : (S.lang || DEFAULT_LANG) }, [langV, S.lang])
  // every tab/route change starts at the top of the page
  useEffect(() => { if (!loc.pathname.startsWith('/community')) window.scrollTo(0, 0) }, [loc.pathname])
  // Resolve saved account preferences before treating an empty local cache as first use.
  useEffect(() => {
    if (ready && !authenticated && !appEntered && !invitePath && !publicPrivacyPath && !publicPilotPath && loc.pathname !== '/') {
      navigate('/', { replace: true })
      return
    }
    if (ready && authed && !accountRestoring && !invitePath && !inviteAcceptedPath && !publicPrivacyPath && !publicPilotPath && !S.onboardingDone && loc.pathname !== '/onboarding') navigate('/onboarding', { replace: true })
  }, [S.onboardingDone, accountRestoring, appEntered, authed, authenticated, inviteAcceptedPath, invitePath, loc.pathname, navigate, ready, publicPrivacyPath, publicPilotPath])
  // bound to the workout, not to the route — checking Stats mid-session keeps the screen on
  useWakeLock(!!S.active && S.keepAwake !== false)

  return (
    <>
      {!ready && !authed ? <div id="app" data-app-booting=""><RouteFallback /><div className="boot-recovery"><p>{t('Something went wrong')}</p><button className="btn" onClick={() => location.reload()}>{t('Reload Fit Pro Player')}</button></div></div> : <>
      {/* Navigation clears failed renders without remounting a healthy workspace. */}
      <PageTransition>
        <ErrorBoundary resetKey={`${loc.pathname}${loc.search}`}>
          {publicPilotPath ? <Suspense fallback={<RouteFallback />}>{loc.pathname === '/piloto-3d' ? <Pilot3D /> : <ThirdPartyLicenses />}</Suspense> : publicPrivacyPath ? <PrivacyPages kind={loc.pathname === '/terms' ? 'terms' : loc.pathname === '/data-rights' ? 'rights' : 'privacy'} /> : !(authed || inviteAuthenticated) ? <Suspense fallback={<RouteFallback />}><Landing invitePath={invitePath} /></Suspense> : accountRestoring && !invitePath && !inviteAcceptedPath ? (
            accountRead.accountId === auth.user?.id && accountRead.state === 'error'
              ? <div className="narrow account-restore" role="alert"><h1>{t('Não foi possível carregar seus dados.')}</h1><p>{t('Verifique sua conexão e tente novamente para continuar de onde parou.')}</p><button type="button" className="btn primary" onClick={() => setAccountReadAttempt(value => value + 1)}>{t('Tentar novamente')}</button></div>
              : <RouteFallback />
          ) : (
            <div className={loc.pathname === '/home' ? 'home-route-scenery' : undefined}>{showProfileHeader && <ProfileHeader S={S} preview={profilePreview} />}<Suspense fallback={<RouteFallback />}><Routes>
                <Route path="/home" element={<Home />} />
                <Route path="/tests/home-glass" element={<HomeGlass />} />
                <Route path="/privacy" element={<PrivacyPages kind="privacy" />} />
                <Route path="/terms" element={<PrivacyPages kind="terms" />} />
                <Route path="/data-rights" element={<PrivacyPages kind="rights" />} />
                <Route path="/privacy-settings" element={<PrivacySettings />} />
                <Route path="/plan" element={<Plan />} />
                <Route path="/plan/periodization" element={<TrainingPeriodization />} />
                <Route path="/professional/periodization" element={<ProfessionalTrainingPeriodization />} />
                <Route path="/professional/students/:studentId/periodization" element={<ProfessionalTrainingPeriodization />} />
                <Route path="/onboarding" element={<AccountOnboarding />} />
                <Route path="/plan/r/:id" element={<RoutineEdit />} />
                <Route path="/workout" element={<Workout />} />
                <Route path="/progress" element={<Stats />} />
                <Route path="/progress/training-map" element={<TrainingComparison />} />
                <Route path="/progress/weekly" element={<WeeklyProgress />} />
                <Route path="/progress/history" element={<History />} />
                <Route path="/progress/body" element={<BodyProgress />} />
                <Route path="/progress/exercises" element={<ExerciseProgress />} />
                <Route path="/progress/muscles" element={<MuscleProgress />} />
                <Route path="/progress/activity" element={<ActivityProgress />} />
                <Route path="/progress/weight" element={<WeightProgress />} />
                <Route path="/progress/photos" element={<ProgressPhotos />} />
                <Route path="/stats" element={<CanonicalRedirect to="/progress" />} />
                <Route path="/history" element={<CanonicalRedirect to="/progress/history" />} />
                <Route path="/body-progress" element={<CanonicalRedirect to="/progress/body" />} />
                <Route path="/stats/body-progress" element={<CanonicalRedirect to="/progress/body" />} />
                <Route path="/professional-profile" element={<ProfessionalProfile />} />
                <Route path="/professional/profile" element={<ProfessionalProfile />} />
                <Route path="/professional/profile/edit" element={<ProfessionalProfile />} />
                <Route path="/professional" element={<ProfessionalDashboard />} />
                <Route path="/professional/insights" element={<ProfessionalInsights />} />
                <Route path="/professional/invites" element={<ProfessionalInvites />} />
                <Route path="/professional/students" element={<ProfessionalStudents />} />
                <Route path="/professional/students/:studentId" element={<ProfessionalStudentPage />} />
                <Route path="/professional/requests/:requestId" element={<ProfessionalLinkRequestPage />} />
                <Route path="/professional/students/:studentId/plan" element={<ProfessionalStudentPlan />} />
                <Route path="/professional/students/:studentId/plan/r/:routineId" element={<ProfessionalStudentPlan />} />
                <Route path="/professional/templates" element={<ProfessionalPrograms />} />
                <Route path="/professional/templates/new" element={<ProfessionalPrograms />} />
                <Route path="/professional/templates/:programId" element={<ProfessionalPrograms />} />
                <Route path="/professional/templates/:programId/edit" element={<ProfessionalPrograms />} />
                <Route path="/professional/programs" element={<ProfessionalPrograms />} />
                <Route path="/professional/programs/new" element={<ProfessionalPrograms />} />
                <Route path="/professional/programs/:programId" element={<ProfessionalPrograms />} />
                <Route path="/professional/programs/:programId/edit" element={<ProfessionalPrograms />} />
                <Route path="/invite/:code" element={<InviteLanding />} />
                <Route path="/connect" element={<StudentConnect />} />
                <Route path="/student/professionals" element={<StudentProfessionals />} />
                <Route path="/student/professionals/add" element={<StudentProfessionals />} />
                <Route path="/student/professionals/materials" element={<StudentProfessionalMaterials />} />
                <Route path="/student/professionals/:professionalId" element={<StudentProfessionalDetail />} />
                <Route path="/library" element={<Library />} />
                {pilot3dEnabled && <Route path="/piloto-3d" element={<Pilot3D />} />}
                {pilot3dEnabled && <Route path="/licencas-terceiros" element={<ThirdPartyLicenses />} />}
                <Route path="/community" element={<CommunityAccessGate><Community /></CommunityAccessGate>} />
                <Route path="/community/messages" element={<CommunityAccessGate><CommunityMessages /></CommunityAccessGate>} />
                <Route path="/community/messages/:peerId" element={<CommunityAccessGate><CommunityMessages /></CommunityAccessGate>} />
                <Route path="/community/profile" element={<CommunityAccessGate><Community /></CommunityAccessGate>} />
                <Route path="/community/user/:userId" element={<CommunityAccessGate><Community /></CommunityAccessGate>} />
                <Route path="/account" element={<More />} />
                <Route path="/more" element={<CanonicalRedirect to="/account" />} />
                <Route path="/support" element={<Support />} />
                <Route path="/support/tickets" element={<SupportTickets />} />
                <Route path="/support/tickets/new" element={<SupportComposer />} />
                <Route path="/support/tickets/:ticketId" element={<SupportTicket />} />
                <Route path="/personal-data" element={<PersonalData />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/motion-feedback" element={<MotionFeedback />} />
                <Route path="/console" element={<ConsoleHome />} />
                <Route path="/console/community" element={<ConsoleCommunity />} />
                <Route path="/console/insights" element={<ConsoleInsights />} />
                <Route path="/console/system" element={<ConsoleSystem />} />
                <Route path="/console/sprites" element={<ConsoleSprites />} />
                <Route path="/console/laboratory" element={<ConsoleLaboratory />} />
                <Route path="/console/laboratory/menus" element={<AlternativeMenus />} />
                <Route path="/console/laboratory/players" element={<WorkoutPlayers />} />
                <Route path="/console/users" element={<ConsoleUsers />} />
                <Route path="/console/users/:userId" element={<ConsoleUserPage />} />
                <Route path="/console/professionals" element={<ConsoleProfessionals />} />
                <Route path="/console/support" element={<ConsoleSupport />} />
                <Route path="/console/support/:ticketId" element={<ConsoleSupportTicket />} />
                <Route path="/console/faq" element={<ConsoleFaq />} />
                <Route path="/console/faq/:articleId" element={<ConsoleFaqEditor />} />
                <Route path="*" element={<Navigate to="/home" replace />} />
              </Routes></Suspense></div>
          )}
        </ErrorBoundary>
      </PageTransition>
      {S.onboardingDone && !publicPilotPath && loc.pathname !== '/onboarding' && !(/^\/(console|invite|connect)(\/|$)/.test(loc.pathname)) && <TabBar onStart={startFlow} />}
      <RestTimer />
      </>}
      <Modals />
      <Toast />
      {(ready || authed) && !publicPilotPath && <PrivacyConsentModal />}
    </>
  )
}

export default function App() {
  // Android system back — sheet, then page, then press-again-to-exit (see lib/back.js)
  useEffect(() => {
    let stop = null, gone = false
    initBackButton().then(fn => { if (gone) fn(); else stop = fn })
    return () => { gone = true; stop?.() }
  }, [])
  return <HashRouter><CommunityAccessProvider><Shell /></CommunityAccessProvider></HashRouter>
}
