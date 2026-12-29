import { appErrorMessage } from '../lib/app-errors.js'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useAuth } from '../auth/AuthProvider.jsx'
import { useUI } from '../store/useUI.js'
import { ACCENTS, todayISO } from '../lib/format.js'
import { effortOf } from '../lib/history.js'
import { wakeLockSupported } from '../lib/wakelock.js'
import { t, LANGS, DEFAULT_LANG, INSTR_LANGS } from '../lib/i18n.js'
import { DEMO, STANDALONE } from '../lib/demo.js'
import { MOBILE, shareExport } from '../lib/mobile.js'
import { loadStarterPlan, confirmSheet, importFromApp } from '../sheets.jsx'
import { MAX_BACKUP_BYTES, validateBackup } from '../lib/backup-state.js'
import TipOnce from '../components/TipOnce.jsx'
import Icon from '../components/Icon.jsx'
import {  Section, Row, SelectRow, Switch, Segmented } from '../components/ui.jsx'
import AppHeader from '../components/AppHeader.jsx'
import { openAuthSheet } from '../components/AuthSheet.jsx'
import DiagnosticsControls from '../components/DiagnosticsControls.jsx'
import NotificationSettings from '../components/NotificationSettings.jsx'
import PwaInstallGuide from '../components/PwaInstallGuide.jsx'
import { FppActionFeedback, FppStatusAnimation } from '../components/FppFeedback.jsx'
import { useFppAction } from '../components/useFppAction.js'

export default function Settings() {
  const nav = useNavigate()
  const [params]=useSearchParams(),section=params.get('section')||''
  useEffect(()=>{if(!section)return;const frame=requestAnimationFrame(()=>{const target=document.getElementById('settings-'+section);target?.scrollIntoView?.({block:'start'});const heading=target?.querySelector('button,h2');if(heading instanceof HTMLElement)heading.focus({preventScroll:true})});return()=>cancelAnimationFrame(frame)},[section])
  const auth = useAuth()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const accountSync = useStore(s => s.accountSync)
  const persistence = useStore(s => s.persistence)
  const sessionRecovery = useStore(s => s.sessionRecovery)
  const sessionReadOnly = useUI(s => s.sessionReadOnly)
  const [online, setOnline] = useState(() => navigator.onLine !== false)
  useEffect(() => {
    const refresh = () => setOnline(navigator.onLine !== false)
    window.addEventListener('online', refresh); window.addEventListener('offline', refresh)
    return () => { window.removeEventListener('online', refresh); window.removeEventListener('offline', refresh) }
  }, [])
  const pending = accountSync?.pending > 0 || sessionRecovery?.pending > 0 || Object.values(S._pendingSync || {}).some(Boolean)
  const accountStatus = persistence?.state === 'error' ? t('Could not save on this device. Export a backup before closing the app.')
    : sessionReadOnly ? t('Read-only tab. Use the active tab to save changes.')
    : !online ? t('Offline — changes will sync when connected')
    : sessionRecovery?.state === 'auth-required' ? t('Sign in again to send this workout.')
    : sessionRecovery?.state === 'remote-active' ? t('This workout is open on another device.')
    : sessionRecovery?.state === 'takeover-required' ? t('This workout is open on another device. Continue it here to send your changes.')
    : accountSync?.state === 'error' || sessionRecovery?.state === 'failed' ? t('Could not sync. Your device copy is preserved.')
    : accountSync?.state === 'saving' || sessionRecovery?.state === 'saving' ? t('Syncing…')
    : sessionRecovery?.state === 'waiting' ? t('Waiting to sync')
    : pending ? t('Changes waiting to sync') : t('Account is up to date')
  const replaceState = useStore(s => s.replaceState)
  const leaveApp = useStore(s => s.leaveApp || s.setGuest)
  const clearAnonymousState = useStore(s => s.clearAnonymousState)
  const clearLocalScope = useStore(s => s.clearLocalScope)
  const resetDemo = useStore(s => s.resetDemo)
  const toast = useUI(s => s.toast)
  const fileRef = useRef(null)
  const importRef = useRef(null)
  const readerRef = useRef(null)
  const [importState, setImportState] = useState('idle')
  const [importError, setImportError] = useState('')
  const exportAction = useFppAction({ onAction: () => doExport(), onError: () => toast(t('Could not export the backup'), { tone: 'error' }) })
  const wakeOK = wakeLockSupported()
  const supabaseConfigured = auth.configured
  useEffect(() => () => {
    const reader = readerRef.current
    if (reader) { reader.onload = null; reader.onerror = null; reader.onabort = null; if (reader.readyState === 1) reader.abort() }
  }, [])

  const doExport = async (state = S, suffix = '') => {
    const json = JSON.stringify(state, null, 2)
    const name = 'fitproplayer-backup-' + todayISO() + (suffix ? '-' + suffix : '') + '.json'
    // WKWebView can't download blob URLs — the native build hands the file to the share sheet.
    if (MOBILE) {
      try { await shareExport(json, name); toast(t('Backup exported'), { tone: 'success' }) }
      catch (error) { if (error?.name === 'AbortError') return false; throw error }
      return
    }
    const blob = new Blob([json], { type: 'application/json' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    toast(t('Backup exported'), { tone: 'success' })
  }
  const doImport = ev => {
    const f = ev.target.files[0]; ev.target.value = ''; if (!f) return
    if (readerRef.current?.readyState === 1) return
    const token = useStore.getState().getScopeToken()
    if (f.size > MAX_BACKUP_BYTES) { toast(t('Import failed: {0}', 'file is larger than 5 MB')); return }
    const rd = new FileReader()
    readerRef.current = rd
    setImportState('processing'); setImportError('')
    rd.onload = () => {
      setImportState('idle')
      if (!useStore.getState().isScopeCurrent(token)) return
      try {
        const data = validateBackup(JSON.parse(String(rd.result ?? '')))
        confirmSheet({ title: t('Import backup?'), message: t('This replaces all current data with the backup file.'), confirmText: t('Import'), danger: true, onConfirm: () => {
          if (!useStore.getState().isScopeCurrent(token)) return false
          const saved = replaceState(data, true)
          if (!saved) throw new Error(t('Could not save on this device. Export a backup before closing the app.'))
          toast(t('Backup imported'), { tone: 'success' })
        } })
      } catch (e) { setImportState('error'); setImportError(t('Import failed: {0}', appErrorMessage(e))) }
    }
    rd.onerror = () => { setImportState('error'); setImportError(t('Could not read that file')) }
    rd.onabort = () => setImportState('idle')
    try { rd.readAsText(f) } catch { rd.onerror?.(undefined) }
  }

  return <div className="narrow settings-page fpp-ui-view fpp-screen-settings">
    <AppHeader title={t('Settings')} backTo="/more" />

    <Section id="settings-account" collapsible defaultOpen={section==='account'} title={STANDALONE ? t('Your data') : DEMO ? t('Demo') : t('Account')}>
      {STANDALONE ? <>
        <Row icon="lock" iconTint="var(--acc)" title={t('Guest mode — data lives only in this browser.')} subtitle={t('Guest data stays on this device — export a backup now and then!')} />
      </> : DEMO ? <>
        <Row icon="dumbbell" iconTint="var(--acc)" title={t('You’re in the demo')} subtitle={t('Example data, stored only in this browser — change anything you like.')} />
        <Row icon="reset" iconTint="var(--blue)" title={t('Reset demo data')} accessory="chevron"
          onClick={() => confirmSheet({ title: t('Reset demo data?'), message: t('Puts the example plan, workouts and weigh-ins back the way they started.'), confirmText: t('Reset'), onConfirm: () => { resetDemo(); nav('/home'); toast(t('Demo data reset')) } })} />
      </> : auth.status === 'authenticated' ? <>
        <Row icon="personCircle" iconTint="var(--grey)" title={auth.user?.email || t('Account')} subtitle={accountStatus} /><Row icon="shield" title={t('Data and privacy')} accessory="chevron" onClick={()=>nav('/settings?section=data')}/>
      </> : supabaseConfigured ? <>
        <Row icon="lock" iconTint="var(--teal)" title={t('Protect your training')} subtitle={t('Create an account to sign in on another device. Your training stays on this device.')}
          accessory="chevron" onClick={() => openAuthSheet('entry')} />
      </> : <Row icon="lock" iconTint="var(--grey)" title={t('Guest mode — data lives only in this browser.')} />}
    </Section>
    {!auth.user && !DEMO && !MOBILE && !STANDALONE && <p className="sect-f" style={{ marginTop: -18, marginBottom: 22 }}>{t('Guest mode — data lives only in this browser.')}</p>}

    {/* ---------- general ---------- */}
    <Section id="settings-preferences" collapsible defaultOpen={section==='preferences'} title={t('General')} footer={t('Weights are stored safely in kilograms and converted for display.')}>
      <SelectRow
        icon="globe" iconTint="var(--blue)" title={t('Language')}
        value={S.lang || DEFAULT_LANG} onChange={v => update(s => { s.lang = v })}
        options={Object.entries(LANGS).map(([k, name]) => ({
          value: k, label: name,
          subtitle: INSTR_LANGS.includes(k) ? null : t("Exercise instructions aren't available in this language yet — they stay in English."),
        }))}
      />
      <Row icon="scale" iconTint="var(--teal)" title={t('Weight unit')}>
        <Segmented className="seg-inline"
          options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}
          value={S.displayUnit} onChange={v => update(s => { s.displayUnit = v })} />
      </Row>
      <SelectRow icon="person" iconTint="var(--teal)" title={t('Motivational messages')}
        value={S.motivationTone || 'calm'} onChange={value => update(state => { state.motivationTone = value })}
        options={[{ value: 'calm', label: t('Calm') }, { value: 'rotating', label: t('Rotating messages') }, { value: 'off', label: t('Hidden') }]} />
    </Section>

    {/* ---------- during a workout ---------- */}
    <Section id="settings-training" collapsible defaultOpen={section==='training'} title={t('During a workout')} footer={wakeOK ? t('The screen stays on while a workout is running, so you don’t have to unlock your phone between sets.') : null}>
      <TipOnce id="effort-tip">
        <span>{t('RIR counts reps left in the tank; RPE rates effort from 1–10. Both are optional — turn them on only if you use them.')}</span>
      </TipOnce>
      <SelectRow icon="timer" iconTint="var(--orange)" title={t('Rest timer')}
        value={S.restSec} onChange={v => update(s => { s.restSec = v })}
        options={[60, 90, 120, 150, 180].map(v => ({ value: v, label: v + 's' }))} />
      {(wakeOK || !MOBILE) && (
        <Row icon="sun" iconTint="var(--yellow)" title={t('Keep screen awake')}
          subtitle={wakeOK ? null : t('Not supported in this browser.')}>
          <Switch checked={wakeOK && S.keepAwake !== false} disabled={!wakeOK}
            onChange={v => update(s => { s.keepAwake = v })} />
        </Row>
      )}
      <Row icon="bell" iconTint="var(--pink)" title={t('Sounds')}>
        <Switch checked={!!S.sound} onChange={v => update(s => { s.sound = v })} />
      </Row>
      {/* Two names for the same judgement, so the column asks in the scale you already think in.
          The (i) sits before the control — you read it on the way to the choice, not after it. */}
      <Row icon="target" iconTint="var(--purple)" title={t('Effort per set')}>
        <button className="helpbtn" aria-label={t('What are RIR and RPE?')} onClick={effortHelpSheet}><Icon name="info" /></button>
        <Segmented className="seg-inline"
          options={[{ value: 'none', label: t('Off') }, { value: 'rir', label: t('RIR') }, { value: 'rpe', label: t('RPE') }]}
          value={effortOf(S)} onChange={v => update(s => { s.effort = v; delete s.showRir })} />
      </Row>
      <Row icon="scale" iconTint="var(--teal)" title={t('Ask weight before workout')}
        subtitle={t('Skipped automatically if you already logged weight today.')}>
        <Switch checked={S.weighBeforeWorkout !== false} onChange={v => update(s => { s.weighBeforeWorkout = v })} />
      </Row>
      <Row icon="list" iconTint="var(--acc)" title={t('Simple mode')}
        subtitle={t('Hides advanced stats and progression options for a cleaner experience.')}>
        <Switch checked={S.simpleMode !== false} onChange={v => update(s => { s.simpleMode = v })} />
      </Row>
    </Section>

    <div id="settings-notifications"><NotificationSettings defaultOpen={section==='notifications'} S={S} update={update} toast={toast} /></div>

    {/* ---------- appearance ---------- */}
    <Section id="settings-appearance" collapsible defaultOpen={section==='appearance'} title={t('Appearance')}>
      <Row icon="moon" iconTint="var(--indigo)" title={t('Theme')}>
        <Segmented
          className="seg-inline"
          options={[{ value: 'dark', icon: 'moon', label: t('Dark') }, { value: 'light', icon: 'sun', label: t('Light') }]}
          value={S.theme === 'light' ? 'light' : 'dark'}
          onChange={v => update(s => { s.theme = v })}
        />
      </Row>
      <div className="lrow menu-style-row" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12, paddingTop: 13, paddingBottom: 14 }}>
        <span className="lrow-t">{t('Menu style')}</span>
        <div className="menu-style-options" role="group" aria-label={t('Menu style')}>
          {[
            { value: 'arc', label: t('Arc menu'), sub: t('The FPP button opens the options in an arc.') },
            { value: 'bar', label: t('Bar menu'), sub: t('Options fixed in the bottom bar.') },
          ].map(option => {
            const selected = (S.menuStyle === 'bar' ? 'bar' : 'arc') === option.value
            return <button type="button" key={option.value} aria-pressed={selected}
              className={'menu-style-option' + (selected ? ' on' : '')}
              onClick={() => update(state => { state.menuStyle = option.value })}>
              <span className={'menu-style-preview menu-style-preview--' + option.value} aria-hidden="true">
                {option.value === 'arc'
                  ? <><i /><i /><i /><i /><i /><em>FPP</em></>
                  : <><i /><i /><i /><i /><i /></>}
              </span>
              <strong>{option.label}</strong>
              <small>{option.sub}</small>
              {selected && <span className="menu-style-check"><Icon name="check" /></span>}
            </button>
          })}
        </div>
      </div>
      {/* Visual preference shared by the muscle map and illustrative photo models. */}
      <Row icon="figureStrength" iconTint="var(--teal)" title={t('Body diagram')}>
        <Segmented
          className="seg-inline"
          options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}
          value={S.body === 'female' ? 'female' : 'male'}
          onChange={v => update(s => { s.body = v; s.bodyDiagramChosen = true })}
        />
      </Row>
      <div className="lrow" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12, paddingTop: 13, paddingBottom: 14 }}>
        <span className="lrow-t">{t('Accent color')}</span>
        <div className="swatches" role="group" aria-label={t("Accent color")}>
          {Object.entries(ACCENTS).map(([k, c]) => (
            <button type="button" key={k} aria-pressed={(S.accent || 'lime') === k} className={'swatch' + ((S.accent || 'lime') === k ? ' on' : '')}
              style={{ background: c }} onClick={() => update(s => { s.accent = k })} aria-label={k} />
          ))}
        </div>
      </div>
    </Section>

    {/* ---------- data: fill it, bring things over, back it up, wipe it ---------- */}
    <Section id="settings-data" collapsible defaultOpen={section==='data'} title={t('Data and privacy')}>
      <Row icon="dumbbell" iconTint="var(--acc)" title={t('Load starter plan (PPL)')} accessory="chevron" onClick={loadStarterPlan} />
      <Row icon="shuffle" iconTint="var(--teal)" title={t('Import from another app')}
        subtitle={t('FitNotes, Strong, Hevy — or body weight from Apple Health')}
        accessory="chevron" activation="immediate" onClick={() => importRef.current.click()} />
      <Row icon="upload" iconTint="var(--blue)" title={t('Import backup')} accessory="chevron" activation="immediate" onClick={() => fileRef.current.click()} />
      {importState !== 'idle' && <FppActionFeedback state={importState}>{importError || t('Loading…')}</FppActionFeedback>}
      <Row icon="download" iconTint="var(--blue)" title={t('Export backup (JSON)')} accessory="chevron" activation="immediate" onClick={exportAction.run}
        disabled={exportAction.locked} aria-busy={exportAction.busy || undefined} data-state={exportAction.state} aria-live="polite"
        value={exportAction.visualState === 'loading' ? t('Loading…') : exportAction.state === 'success' ? t('Backup exported') : exportAction.state === 'error' ? t('Try again') : null}>
        <FppStatusAnimation state={exportAction.visualState} />
      </Row>
      <Row icon="trash" iconTint="var(--red)" title={t('Clear data on this device')} danger onClick={() => confirmSheet({
        title: t('Clear data on this device?'),
        message: t('Deletes your plan, workouts and body weight on this device. This cannot be undone.'),
        confirmText: t('Clear device data'),
        danger: true,
        onConfirm: async () => {
          if (auth.status === 'authenticated' && useStore.getState?.().getActiveLocalScope?.()?.userId !== auth.user.id) return
          const cleared = auth.status === 'authenticated' ? clearLocalScope(auth.user.id) : clearAnonymousState?.()
          if (cleared === false) throw new Error(t('Could not clear device data. Please try again.'))
          await useStore.getState?.().flushPersistence?.()
          leaveApp?.()
          nav('/')
          toast(t('All data reset'))
        },
      })} />
      {auth.status === 'authenticated' && <Row icon="trash" iconTint="var(--red)" title={t('Delete account permanently')} subtitle={t('Deletes the account and its cloud data on every device.')} danger onClick={() => confirmSheet({
        title: t('Delete account permanently?'), message: t('Your cloud training data and account will be deleted. Export a backup first. This cannot be undone.'),
        confirmText: t('Delete account'), danger: true,
        onConfirm: async () => {
          const accountId = auth.user.id
          if (useStore.getState?.().getActiveLocalScope?.()?.userId !== accountId) return
          const result = await auth.deleteAccount()
          if (result.kind !== 'success') { toast(t('Could not delete your account. Please try again.'), { tone: 'error' }); return false }
          clearLocalScope(accountId)
          await useStore.getState?.().flushPersistence?.()
          leaveApp?.(); nav('/'); toast(t('Account deleted'))
        },
      })} />}
    </Section>
    <Section id="settings-diagnostics" collapsible defaultOpen={section==='diagnostics'} title={t('Diagnostics')}><DiagnosticsControls /></Section>
    <input ref={fileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={doImport} />
    {/* Reset after reading so picking the same file twice still fires onChange. */}
    <input ref={importRef} type="file" accept=".csv,.xml,text/csv,text/xml" style={{ display: 'none' }}
      onChange={ev => { const f = ev.target.files[0]; if (f) importFromApp(f); ev.target.value = '' }} />

    {/* "Add to Home screen" makes no sense inside the native app */}
    {!MOBILE && <Section collapsible defaultOpen={false} title="Dicas e instalação">
      <PwaInstallGuide />
      <p className="sect-f">{auth.user ? t('Your data syncs with your profile — sign in anywhere to see it.') : t('Guest data stays on this device — export a backup now and then!')}</p>
    </Section>}

    <div className="dim small" style={{ textAlign: 'center', marginTop: 4, lineHeight: 1.6 }}>
      <img src="/brand-symbol.svg" alt="" width="40" height="40" style={{ display: 'block', margin: '0 auto 8px' }} />
      Fit Pro Player · Todos os direitos reservados.<br />
      Animações de exercícios produzidas para o Fit Pro Player.
    </div>
  </div>
}

// The whole point is that the two scales are one judgement counted from opposite ends, and a
// paragraph is a bad way to say that — the conversion table shows it in one look. Reading down
// a column is the answer to "what do I put here", so the numbers get their own aligned columns.
const EFFORT_ROWS = [
  ['0', '10', 'Nothing left — went to failure'],
  ['1', '9', 'One more rep in the tank'],
  ['2', '8', 'Two more reps'],
  ['3', '7', 'Three more reps'],
  ['4+', '≤6', 'Easy — warm-up territory'],
]
// RIR 2 / RPE 8: the row a working set usually lands on — the anchor the others are read
// against. Not where the stepper starts; + walks up from the bottom of the scale.
const EFFORT_TYPICAL = 2

function effortHelpSheet() {
  useUI.getState().openSheet(() => <>
    <h3>{t('Effort per set')}</h3>
    <div className="muted small" style={{ lineHeight: 1.5 }}>
      {t('How hard a set was, logged next to weight and reps. Two scales for the same judgement, counted from opposite ends.')}
    </div>
    <div className="efftbl">
      <div className="r hd"><span className="n">{t('RIR')}</span><span className="n">{t('RPE')}</span><span className="f">{t('How it felt')}</span></div>
      {EFFORT_ROWS.map(([rir, rpe, feel], i) => (
        <div key={rir} className={'r' + (i === EFFORT_TYPICAL ? ' on' : '')}>
          <span className="n">{rir}</span><span className="n">{rpe}</span><span className="f">{t(feel)}</span>
        </div>
      ))}
    </div>
    <div className="dim small" style={{ lineHeight: 1.5, display: 'grid', gap: 8 }}>
      <div>{t('RIR counts the reps you left; RPE reads the same effort off a 10-point scale — so RPE ≈ 10 − RIR. Pick the one you already think in.')}</div>
      <div>{t('The highlighted row is where most working sets land. Sets you have already logged keep their own scale, and nothing else reads the value — progression and estimated 1RM are unaffected.')}</div>
    </div>
    <div style={{ height: 8 }} />
  </>)
}
