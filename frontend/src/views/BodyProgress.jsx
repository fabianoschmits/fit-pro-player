import { appErrorMessage } from '../lib/app-errors.js'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { fmtDate, fmtNum, todayISO } from '../lib/format.js'
import {
  BODY_MEASUREMENT_BY_ID, BODY_MEASUREMENT_PARTS, BODY_MEASUREMENT_PROTOCOL,
  bodyMeasurementDelta, bodyMeasurementHistoryInPeriod,
  bodyMeasurementWeekKey, currentBodyMeasurementCheckin,
  latestBodyMeasurements, normalizeBodyMeasurementCheckins, removeBodyMeasurement,
  upsertBodyMeasurement,
} from '../lib/body-measurements.js'
import { bodyShapeFallbackScales } from '../lib/body-shape.js'
import { t } from '../lib/i18n.js'
import { toDisplayMass } from '../lib/mass.js'
import { confirmSheet } from '../sheets.jsx'
import Icon from '../components/Icon.jsx'
import LineChart from '../components/LineChart.jsx'
import MeasurementBodyMap from '../components/MeasurementBodyMap.jsx'
import { Button, NumberField, Segmented } from '../components/ui.jsx'
import { FppActionFeedback } from '../components/FppFeedback.jsx'
import '../body-progress.css'
import BodyProgressNavigation from '../components/BodyProgressNavigation.jsx'

const PERIODS = [
  { value: 30, label: '30 dias' },
  { value: 90, label: '3 meses' },
  { value: 365, label: '1 ano' },
  { value: 0, label: t('All') },
]

const MODES = [
  { value: 'checkin', label: 'Check-in' },
  { value: 'history', label: 'Evolução' },
  { value: 'compare', label: 'Comparar' },
]

const CHECKIN_HISTORY_PAGE_SIZE = 6
/** @type {import('framer-motion').Variants} */
const CHECKIN_DETAILS_MOTION = {
  hidden: instant => instant ? { opacity: 1, y: 0, filter: 'blur(0px)' } : { opacity: 0, y: -6, filter: 'blur(2px)' },
  visible: instant => ({ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: instant ? 0 : 0.18, ease: [0.2, 0.8, 0.2, 1] } }),
  exit: instant => ({ opacity: 0, y: instant ? 0 : -3, filter: instant ? 'blur(0px)' : 'blur(2px)', transition: { duration: instant ? 0 : 0.18, ease: [0.2, 0.8, 0.2, 1] } }),
}

const formatCm = value => value == null ? '—' : `${fmtNum(value)} cm`
const formatDelta = value => value == null ? 'Sem comparação' : `${value > 0 ? '+' : ''}${fmtNum(value)} cm`
const timestampOf = date => new Date(`${date}T12:00:00`).getTime()

function nextWeekDate(today) {
  const monday = new Date(`${bodyMeasurementWeekKey(today)}T12:00:00`)
  monday.setDate(monday.getDate() + 7)
  return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(monday.getDate()).padStart(2, '0')}`
}

function weightAtDate(bodyweight, date) {
  return (Array.isArray(bodyweight) ? bodyweight : []).reduce((closest, entry) => {
    const weight = Number(entry?.w)
    if (!entry?.d || !(weight > 0) || entry.d > date) return closest
    const normalized = { ...entry, w: weight }
    return !closest || entry.d > closest.d || (entry.d === closest.d && (entry.t || 0) > (closest.t || 0)) ? normalized : closest
  }, null)
}

const bodySex = S => ['male', 'female'].includes(S.profile?.sex)
  ? S.profile.sex
  : S.body === 'female' ? 'female' : 'male'

const profileWeight = S => Number(S.profile?.startWeight) > 0
  ? { d: null, w: Number(S.profile.startWeight), profile: true }
  : null

function normalizedBodyweight(bodyweight) {
  const byDate = new Map()
  ;(Array.isArray(bodyweight) ? bodyweight : []).forEach(entry => {
    const weight = Number(entry?.w)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(entry?.d || '')) || !(weight > 0)) return
    const previous = byDate.get(entry.d)
    if (!previous || Number(entry.t || 0) >= Number(previous.t || 0)) byDate.set(entry.d, { ...entry, w: weight })
  })
  return [...byDate.values()].sort((a, b) => a.d.localeCompare(b.d))
}

function bodyShapeProfile(S, weight) {
  return {
    sex: bodySex(S),
    heightCm: S.profile?.heightCm,
    weight: weight?.w,
    unit: 'kg',
  }
}

function firstMeasurementValues(checkins) {
  const baseline = {}
  checkins.forEach(item => Object.entries(item.values || {}).forEach(([partId, value]) => {
    if (baseline[partId] == null) baseline[partId] = value
  }))
  return baseline
}

// Build one chronological shape stream from both weigh-ins and circumference
// check-ins. Real measurements are carried only forward; no future value can
// appear before the date on which it was entered.
function bodyShapeTimeline(S, checkins) {
  const weightsByDate = new Map(normalizedBodyweight(S.bodyweight).map(item => [item.d, item]))
  const shapeCheckins = checkins.filter(item => Object.keys(item.values || {}).length || Number(item.weight) > 0)
  shapeCheckins.forEach(item => {
    if (Number(item.weight) > 0) weightsByDate.set(item.date, { d: item.date, w: Number(item.weight), checkin: true })
  })
  const weights = [...weightsByDate.values()].sort((a, b) => a.d.localeCompare(b.d))
  const checkinsByDate = new Map(shapeCheckins.map(item => [item.date, item]))
  const dates = [...new Set([...weights.map(item => item.d), ...shapeCheckins.map(item => item.date)])].sort()
  const latestValues = {}
  const sources = {}
  let checkinIndex = 0

  return dates.map(date => {
    while (checkinIndex < shapeCheckins.length && shapeCheckins[checkinIndex].date <= date) {
      const checkin = shapeCheckins[checkinIndex]
      Object.entries(checkin.values || {}).forEach(([partId, value]) => {
        latestValues[partId] = value
        sources[partId] = checkin.date
      })
      checkinIndex += 1
    }
    const checkin = checkinsByDate.get(date)
    // Profile weight is intentionally used only when there is no dated weight
    // history; some import paths synchronize it to the newest value.
    const weight = weightAtDate(weights, date) || (!weights.length ? profileWeight(S) : null)
    return {
      id: `body-shape-${date}`,
      date,
      values: { ...latestValues },
      sources: { ...sources },
      directValues: { ...(checkin?.values || {}) },
      weight,
      fallbackScales: bodyShapeFallbackScales(bodyShapeProfile(S, weight)),
    }
  })
}

function interpolateRecord(from = {}, to = {}, progress, allowFutureOnly = true) {
  const result = {}
  new Set([...Object.keys(from), ...Object.keys(to)]).forEach(key => {
    const lower = Number(from[key])
    const upper = Number(to[key])
    if (Number.isFinite(lower) && Number.isFinite(upper)) result[key] = Math.round((lower + (upper - lower) * progress) * 10000) / 10000
    else if (Number.isFinite(lower)) result[key] = lower
    else if (!allowFutureOnly || progress >= 1) {
      if (Number.isFinite(upper)) result[key] = upper
    }
  })
  return result
}

function interpolateShapeTimeline(snapshots, timestamp) {
  if (!snapshots.length) return null
  const times = snapshots.map(item => timestampOf(item.date))
  const requested = Number.isFinite(Number(timestamp)) ? Number(timestamp) : times.at(-1)
  const time = Math.min(times.at(-1), Math.max(times[0], requested))
  let upperIndex = times.findIndex(value => value >= time)
  if (upperIndex < 0) upperIndex = times.length - 1
  const lowerIndex = Math.max(0, times[upperIndex] === time ? upperIndex : upperIndex - 1)
  const lower = snapshots[lowerIndex]
  const upper = snapshots[upperIndex]
  const span = times[upperIndex] - times[lowerIndex]
  const progress = span > 0 ? (time - times[lowerIndex]) / span : 0
  const nearestIndex = progress < .5 ? lowerIndex : upperIndex
  return {
    time,
    nearest: snapshots[nearestIndex],
    nearestIndex,
    values: interpolateRecord(lower.values, upper.values, progress, true),
    fallbackScales: interpolateRecord(lower.fallbackScales, upper.fallbackScales, progress, false),
  }
}

function ProgressRing({ value = undefined }) {
  const radius = 25
  const circumference = Math.PI * 2 * radius
  return <svg className="bp-progress-ring" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="32" r={radius} />
    <circle className="fill" cx="32" cy="32" r={radius} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - value / 100)} />
  </svg>
}

function PartSelector({ selected = undefined, latestValues, weekValues, onSelect, compact = false }) {
  return <div className={`bp-part-selector${compact ? ' compact' : ''}`} role="group" aria-label="Circunferências do corpo">
    {BODY_MEASUREMENT_PARTS.map(part => {
      const measured = weekValues[part.id] != null
      const value = measured ? weekValues[part.id] : latestValues[part.id]
      return <button
        type="button"
        key={part.id}
        className={`${selected === part.id ? 'selected' : ''}${measured ? ' measured' : ''}`}
        aria-label={`${part.circumferenceLabel}: ${formatCm(value)}`}
        aria-current={selected === part.id ? 'true' : undefined}
        onClick={() => onSelect(part.id)}
      >
        <span className="bp-part-status" aria-hidden="true">{measured ? <Icon name="check" /> : <span />}</span>
        <span className="bp-part-name">{part.shortLabel}</span>
        <strong>{formatCm(value)}</strong>
        <Icon name="chevronRight" className="bp-part-chevron" />
      </button>
    })}
  </div>
}

function PartSelectionPrompt({ history = false }) {
  return <div className="bp-empty">
    <Icon name="ruler" />
    <strong>Selecione uma região do corpo</strong>
    <span>{history
      ? 'Escolha uma circunferência no corpo ou na lista para consultar sua evolução.'
      : 'Toque em uma região no corpo ou escolha uma circunferência na lista para começar.'}</span>
  </div>
}

function BodyHistoryScrubber({ snapshots, value = undefined, onChange = undefined, onScrubbingChange, weight, unit = 'kg' }) {
  const railRef = useRef(null)
  const [railWidth, setRailWidth] = useState(0)
  const times = snapshots.map(item => timestampOf(item.date))
  const first = times[0]
  const last = times.at(-1)
  const safeValue = Math.min(last, Math.max(first, Number(value) || last))
  const nearestIndex = times.reduce((best, time, index) => Math.abs(time - safeValue) < Math.abs(times[best] - safeValue) ? index : best, 0)
  const active = snapshots[nearestIndex]
  const progress = last === first ? 1 : (safeValue - first) / (last - first)
  const thumbX = railWidth * progress
  const bubbleX = Math.max(44, Math.min(Math.max(44, railWidth - 44), thumbX))

  useLayoutEffect(() => {
    const rail = railRef.current
    if (!rail) return undefined
    const measure = () => setRailWidth(rail.getBoundingClientRect().width)
    measure()
    if (typeof ResizeObserver !== 'function') return undefined
    const observer = new ResizeObserver(measure)
    observer.observe(rail)
    return () => observer.disconnect()
  }, [])

  if (snapshots.length === 1) return <div className="bp-scrubber-single">
    <Icon name="calendar" />
    <span><strong>{fmtDate(active.date, true)}</strong><small>{weight ? `${fmtNum(toDisplayMass(weight.w, unit))} ${unit} · adicione outro registro para comparar` : 'O corpo começará a mudar quando houver outro check-in.'}</small></span>
  </div>

  const finish = raw => {
    const closest = times.reduce((best, time, index) => Math.abs(time - raw) < Math.abs(times[best] - raw) ? index : best, 0)
    onChange(times[closest])
    onScrubbingChange(false)
  }
  const moveByKeyboard = event => {
    let index = null
    if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') index = Math.max(0, nearestIndex - 1)
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') index = Math.min(times.length - 1, nearestIndex + 1)
    if (event.key === 'Home') index = 0
    if (event.key === 'End') index = times.length - 1
    if (index == null) return
    event.preventDefault()
    onScrubbingChange(true)
    onChange(times[index])
    window.requestAnimationFrame(() => onScrubbingChange(false))
  }

  return <div className="bp-scrubber">
    <div className="bp-scrubber-heading">
      <div><span className="bp-eyebrow">Corpo nesta data</span><strong>{fmtDate(active.date, true)}</strong></div>
      <div className="bp-scrubber-reading"><span>{nearestIndex + 1} de {snapshots.length}</span>{weight && <b>{fmtNum(toDisplayMass(weight.w, unit))} {unit}</b>}</div>
    </div>
    <div className="bp-scrubber-control" ref={railRef}>
      <input
        type="range"
        min={first}
        max={last}
        step={60 * 60 * 1000}
        value={safeValue}
        aria-label="Momento da evolução corporal"
        aria-valuetext={`${fmtDate(active.date, true)}, registro ${nearestIndex + 1} de ${snapshots.length}`}
        onChange={event => onChange(Number(event.target.value))}
        onKeyDown={moveByKeyboard}
        onPointerDown={() => onScrubbingChange(true)}
        onPointerUp={event => finish(Number(event.currentTarget.value))}
        onPointerCancel={event => finish(Number(event.currentTarget.value))}
        onBlur={event => finish(Number(event.currentTarget.value))}
      />
      <div className="bp-scrubber-rail" aria-hidden="true">
        <span className="bp-scrubber-fill" style={{ transform: `scaleX(${progress})` }} />
        {times.map((time, index) => <i key={snapshots[index].id} className={index <= nearestIndex ? 'past' : ''} style={{ left: `${(time - first) / (last - first) * 100}%` }} />)}
        <span className="bp-scrubber-thumb" style={{ transform: `translate3d(${thumbX}px,0,0) translateX(-50%)` }} />
        <span className="bp-scrubber-bubble" style={{ transform: `translate3d(${bubbleX}px,0,0) translateX(-50%)` }}>{fmtDate(active.date)}</span>
      </div>
    </div>
    <div className="bp-scrubber-ends"><span>{fmtDate(snapshots[0].date)}</span><span>Arraste para rever</span><span>{fmtDate(snapshots.at(-1).date)}</span></div>
  </div>
}

function CheckinView({ S, checkins, selected = undefined, setSelected, period, setPeriod, view, setView }) {
  const update = useStore(state => state.update)
  const reducedMotion = useReducedMotion()
  const today = todayISO()
  const currentCheckin = currentBodyMeasurementCheckin(checkins, today)
  const weekValues = useMemo(() => currentCheckin?.values || {}, [currentCheckin?.values])
  const latestValues = latestBodyMeasurements(checkins)
  const baselineValues = firstMeasurementValues(checkins)
  const datedWeights = normalizedBodyweight(S.bodyweight)
  const currentWeight = Number(currentCheckin?.weight) > 0
    ? { d: currentCheckin.date, w: Number(currentCheckin.weight), checkin: true }
    : weightAtDate(datedWeights, today) || (!datedWeights.length ? profileWeight(S) : null)
  const fallbackScales = bodyShapeFallbackScales(bodyShapeProfile(S, currentWeight))
  const silhouetteBody = bodySex(S)
  const part = BODY_MEASUREMENT_BY_ID[selected]
  const history = bodyMeasurementHistoryInPeriod(checkins, selected, period)
  const trend = part ? bodyMeasurementDelta(checkins, selected, period) : { delta: null }
  const pair = part?.pair ? BODY_MEASUREMENT_PARTS.filter(item => item.pair === part.pair) : []
  const [draft, setDraft] = useState(null)
  const [goalDraft, setGoalDraft] = useState(null)
  const [saveError, setSaveError] = useState('')
  const [goalError, setGoalError] = useState('')
  const goal = S.bodyMeasurementGoals?.[selected] ?? null

  const selectedValue = weekValues[selected] ?? null
  useEffect(() => setDraft(selectedValue), [selected, currentCheckin?.week, selectedValue])
  useEffect(() => setGoalDraft(goal), [selected, goal])
  useEffect(() => { setSaveError(''); setGoalError('') }, [selected])

  const selectPart = id => {
    setDraft(weekValues[id] ?? null)
    setSelected(id)
  }
  const saveMeasurement = async event => {
    event.preventDefault()
    if (!part || !(draft > 0) || draft > 400) return
    setSaveError('')
    try {
      update(state => { state.bodyMeasurements = upsertBodyMeasurement(state.bodyMeasurements, { date: today, partId: selected, value: draft }) })
      if (useStore.getState().persistence?.state === 'error') throw new Error('local-write-failed')
    } catch (failure) { setSaveError(appErrorMessage(failure, t('Não foi possível salvar neste dispositivo. Tente novamente.'))); return }
  }
  const saveGoal = async () => {
    if(!part)return false
    setGoalError('')
    if(goalDraft==null||goalDraft===''){
      if(goal!=null)confirmSheet({title:t('Remove goal?'),message:'O histórico de medidas será preservado.',confirmText:t('Remove goal'),danger:true,onConfirm:async()=>{update(state=>{state.bodyMeasurementGoals={...state.bodyMeasurementGoals};delete state.bodyMeasurementGoals[selected]});if(!await useStore.getState().flushPersistence())throw new Error('local-write-failed');useUI.getState().toast('Meta removida');return true}})
      return false
    }
    if(!Number.isFinite(Number(goalDraft))||goalDraft<=0||goalDraft>400){setGoalError('Informe uma medida maior que zero e até 400 cm.');return false}
    update(state=>{state.bodyMeasurementGoals={...state.bodyMeasurementGoals,[selected]:Math.round(goalDraft*10)/10}})
    if(!await useStore.getState().flushPersistence())throw new Error('local-write-failed')
    return true
  }

  const currentValue = latestValues[selected]
  const goalDistance = goal != null && currentValue != null ? Math.round(Math.abs(goal - currentValue) * 10) / 10 : null
  const points = history.map(point => ({ t: point.t, y: point.value, d: point.date }))

  return <div className="bp-workspace">
    <section className="card bp-map-card" aria-labelledby="bp-map-title">
      <div className="bp-card-head">
        <div><span className="bp-eyebrow">Guia da fita métrica</span><h2 id="bp-map-title">Circunferências corporais</h2></div>
        <Segmented className="seg-inline" value={view} onChange={setView} options={[{ value: 'front', label: 'Frente' }, { value: 'back', label: 'Costas' }]} />
      </div>
      <MeasurementBodyMap body={silhouetteBody} view={view} selected={selected} latestValues={latestValues} weekValues={weekValues} shapeValues={latestValues} baselineValues={baselineValues} fallbackScales={fallbackScales} onSelect={selectPart} />
      <div className="bp-map-legend"><span><i className="selected" />Região selecionada</span><span><i className="current" />Nesta semana</span><span><i className="known" />Valor anterior</span><span><i />Sem registro</span></div>
      <p className="bp-map-help"><Icon name="info" /> {part
        ? 'Os músculos destacados mostram a região selecionada; o anel indica onde a fita deve contornar o corpo. Toque em outra região para medir.'
        : 'Toque em uma região para ver o ponto da fita e registrar a circunferência.'}</p>
    </section>

    <div className="bp-workspace-side">
      <section className="card bp-editor-card" aria-live="polite">
        {part ? <>
          <motion.div
            key={selected}
            initial={reducedMotion ? false : { opacity: 0, y: 6, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: reducedMotion ? 0 : 0.18, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <div className="bp-editor-heading">
              <div><span className="bp-eyebrow">Medida selecionada</span><h2>{part.circumferenceLabel}</h2></div>
              <span className={`bp-state-pill${weekValues[selected] != null ? ' complete' : ''}`}>
                {weekValues[selected] != null ? <><Icon name="check" /> Feita</> : 'Pendente'}
              </span>
            </div>

            {pair.length === 2 && <Segmented className="bp-side-choice" value={selected} onChange={selectPart} options={pair.map(item => ({ value: item.id, label: item.side === 'left' ? 'Esquerdo' : 'Direito' }))} />}

            <div className="bp-reading-row">
              <div><span>Última medida</span><strong>{formatCm(currentValue)}</strong></div>
              <div><span>Variação</span><strong>{formatDelta(trend.delta)}</strong></div>
              <div><span>{t("Goal")}</span><strong>{formatCm(goal)}</strong></div>
            </div>

            <form className="bp-measure-form" onSubmit={saveMeasurement}>
              <label htmlFor="body-measurement-value">Circunferência desta semana</label>
              <div className="bp-measure-input">
                <NumberField id="body-measurement-value" value={draft} onChange={setDraft} nullable decimal aria-label={`${part.circumferenceLabel} em centímetros`} />
                <span>cm</span>
              </div>
              {saveError && <FppActionFeedback state="error">{saveError}</FppActionFeedback>}
              <Button feedback="persistence" type="submit" variant="primary" icon="ruler" state={saveError ? 'error' : 'idle'} disabled={!(draft > 0) || draft > 400}>
                {weekValues[selected] != null ? 'Atualizar medida' : 'Salvar medida'}
              </Button>
            </form>

            <div className="bp-guide"><Icon name="info" /><p><strong>Como medir esta circunferência</strong><span>{part.guide}</span></p></div>
            <p className="bp-protocol">{BODY_MEASUREMENT_PROTOCOL}</p>

            <div className="bp-goal-row">
              <div><strong>Meta para {part.shortLabel.toLowerCase()}</strong><span>{goalDistance != null ? `${formatCm(goalDistance)} de distância` : 'Opcional · ajuda a interpretar a evolução'}</span></div>
              <div className="bp-goal-control"><NumberField value={goalDraft} onChange={setGoalDraft} nullable decimal aria-label={`Meta para ${part.circumferenceLabel}`} /><span>cm</span><Button feedback="persistence" size="sm" onAction={saveGoal} successLabel={t('Saved')} onError={() => setGoalError(t('Não foi possível salvar neste dispositivo. Tente novamente.'))}>{t('Save')}</Button></div>
            </div>
            {goalError && <FppActionFeedback state="error">{goalError}</FppActionFeedback>}
          </motion.div>

        <div className="bp-mini-history">
          <div className="bp-section-head responsive"><div><span className="bp-eyebrow">Histórico em centímetros</span><h3>{part.circumferenceLabel}</h3></div><Segmented className="seg-inline" value={period} onChange={setPeriod} options={PERIODS} /></div>
          <LineChart points={points} h={138} unit="cm" goal={goal} />
        </div>
        </> : <PartSelectionPrompt />}
      </section>

      <section className="card bp-parts-card">
        <div className="bp-section-head"><div><span className="bp-eyebrow">Check-in atual</span><h2>Todas as circunferências</h2></div><span>{Object.keys(weekValues).length}/{BODY_MEASUREMENT_PARTS.length}</span></div>
        <PartSelector selected={selected} latestValues={latestValues} weekValues={weekValues} onSelect={selectPart} />
      </section>
    </div>
  </div>
}

function EvolutionView({ S, checkins, selected = undefined, setSelected, period, setPeriod, view, setView, focusRequest }) {
  const update = useStore(state => state.update)
  const snapshots = useMemo(() => bodyShapeTimeline(S, checkins), [S, checkins])
  const firstTime = snapshots.length ? timestampOf(snapshots[0].date) : null
  const lastTime = snapshots.length ? timestampOf(snapshots.at(-1).date) : null
  const initialTime = lastTime == null || focusRequest?.timestamp == null
    ? lastTime : Math.min(lastTime, Math.max(firstTime, focusRequest.timestamp))
  const [scrubTime, setScrubTime] = useState(initialTime)
  const [scrubbing, setScrubbing] = useState(false)

  useEffect(() => {
    if (lastTime == null) return
    setScrubTime(current => current == null ? lastTime : Math.min(lastTime, Math.max(firstTime, current)))
  }, [firstTime, lastTime])

  useLayoutEffect(() => {
    if (lastTime == null || focusRequest?.timestamp == null) return
    setScrubTime(Math.min(lastTime, Math.max(firstTime, focusRequest.timestamp)))
    setScrubbing(false)
  }, [firstTime, focusRequest?.nonce, focusRequest?.timestamp, lastTime])

  if (!snapshots.length) return <section className="card bp-empty large"><Icon name="ruler" /><strong>Sua evolução começa no primeiro check-in</strong><span>Registre uma circunferência para criar a primeira forma corporal e liberar a linha do tempo.</span></section>

  const interpolation = interpolateShapeTimeline(snapshots, scrubTime)
  const active = interpolation.nearest
  const activeTime = timestampOf(active.date)
  const baselineValues = firstMeasurementValues(checkins)
  const part = BODY_MEASUREMENT_BY_ID[selected]
  const visibleHistory = part ? bodyMeasurementHistoryInPeriod(checkins, selected, period, activeTime) : []
  const selectedValue = part ? active.values[selected] : null
  const sourceDate = part ? active.sources[selected] : null
  const direct = !!part && active.directValues[selected] != null
  const firstValue = visibleHistory[0]?.value
  const delta = selectedValue != null && firstValue != null && sourceDate !== visibleHistory[0]?.date
    ? Math.round((selectedValue - firstValue) * 10) / 10 : null
  const points = visibleHistory.map(point => ({
    t: point.t, y: point.value, d: point.date, selected: point.date === sourceDate,
  }))
  const weight = active.weight
  const silhouetteBody = bodySex(S)

  const selectPart = id => setSelected(id)
  const remove = point => confirmSheet({
    title: `Excluir medida de ${fmtDate(point.date)}?`,
    message: 'Esta circunferência será removida do histórico corporal.',
    confirmText: t('Delete'),
    danger: true,
    onConfirm: async () => {
      update(state => { state.bodyMeasurements = removeBodyMeasurement(state.bodyMeasurements, point.id, selected) })
      if(!await useStore.getState().flushPersistence())throw new Error('local-write-failed')
      useUI.getState().toast('Circunferência excluída')
    },
  })

  return <div className="bp-evolution-layout">
    <section id="bp-evolution-map" className="card bp-evolution-map-card" aria-labelledby="bp-evolution-map-title" tabIndex={-1}>
      <div className="bp-card-head">
        <div><span className="bp-eyebrow">Forma corporal relativa</span><h2 id="bp-evolution-map-title">Evolução no tempo</h2></div>
        <Segmented className="seg-inline" value={view} onChange={setView} options={[{ value: 'front', label: 'Frente' }, { value: 'back', label: 'Costas' }]} />
      </div>
      <MeasurementBodyMap
        body={silhouetteBody} view={view} selected={selected} latestValues={active.values}
        weekValues={active.directValues} directValues={active.directValues}
        shapeValues={interpolation.values} baselineValues={baselineValues}
        fallbackScales={interpolation.fallbackScales}
        instant={scrubbing} onSelect={selectPart}
      />
      <BodyHistoryScrubber snapshots={snapshots} value={scrubTime} onChange={setScrubTime} onScrubbingChange={setScrubbing} weight={weight} unit={S.displayUnit || 'kg'} />
      <p className="bp-relative-note"><Icon name="info" /> Medidas registradas sempre têm prioridade. Onde elas faltam, a largura usa apenas uma estimativa visual baseada em altura, peso e sexo — nunca exibida como centímetros reais.</p>
    </section>

    <div className="bp-evolution-side">
      {part ? <section className="card bp-history-chart-card">
        <div className="bp-section-head responsive">
          <div><span className="bp-eyebrow">Região analisada</span><h2>{part.circumferenceLabel}</h2><small>{direct ? `Medida diretamente em ${fmtDate(active.date)}` : sourceDate ? `Último valor disponível: ${fmtDate(sourceDate)}` : 'Sem medida até esta data'}</small></div>
          <Segmented className="seg-inline" value={period} onChange={setPeriod} options={PERIODS} />
        </div>
        <div className="bp-history-metrics">
          <div><span>Nesta data</span><strong>{formatCm(selectedValue)}</strong></div>
          <div><span>Início do período</span><strong>{formatCm(firstValue)}</strong></div>
          <div><span>Variação</span><strong>{formatDelta(delta)}</strong></div>
          <div><span>Medições reais</span><strong>{visibleHistory.length}</strong></div>
        </div>
        <LineChart points={points} h={210} unit="cm" goal={S.bodyMeasurementGoals?.[selected] ?? null} selectedDate={sourceDate} />
      </section> : <section className="card bp-history-chart-card"><PartSelectionPrompt history /></section>}

      <section className="card bp-history-parts">
        <div className="bp-section-head"><div><span className="bp-eyebrow">Circunferências</span><h2>Escolha o que analisar</h2></div></div>
        <PartSelector compact selected={selected} latestValues={active.values} weekValues={active.directValues} onSelect={selectPart} />
      </section>

      {part && <section className="card bp-timeline-card">
        <div className="bp-section-head"><div><span className="bp-eyebrow">Medições reais no período</span><h2>{visibleHistory.length ? `${visibleHistory.length} registros` : 'Nenhum registro'}</h2></div></div>
        {visibleHistory.length ? <div className="bp-timeline">{[...visibleHistory].reverse().map((point, index, reversed) => {
          const previous = reversed[index + 1]
          const pointDelta = previous ? Math.round((point.value - previous.value) * 10) / 10 : null
          return <div key={point.id} className={`bp-timeline-row${point.date === sourceDate ? ' selected' : ''}`}><span className="bp-timeline-dot" /><div><strong>{fmtDate(point.date, true)}</strong><span>{pointDelta == null ? 'Primeiro registro deste período' : `${formatDelta(pointDelta)} desde a medição anterior`}</span></div><b>{formatCm(point.value)}</b><button type="button" onClick={()=>useUI.getState().openSheet(close=><MeasurementCorrection point={point} partId={selected} close={close}/>)} aria-label={`Corrigir circunferência de ${fmtDate(point.date)}`}><Icon name="edit"/></button><button type="button" onClick={() => remove(point)} aria-label={`Excluir circunferência de ${fmtDate(point.date)}`}><Icon name="trash" /></button></div>
        })}</div> : <div className="bp-empty"><Icon name="chartLine" /><strong>Sem medição desta região</strong><span>Escolha outra circunferência ou volte para o check-in.</span></div>}
      </section>}
    </div>
  </div>
}

function CheckinHistory({ S, checkins, onOpenEvolution }) {
  const reducedMotion = useReducedMotion()
  const today = todayISO()
  const currentWeek = bodyMeasurementWeekKey(today)
  const [expandedWeek, setExpandedWeek] = useState(null)
  const [visibleCount, setVisibleCount] = useState(CHECKIN_HISTORY_PAGE_SIZE)
  const [instantToggle, setInstantToggle] = useState(false)
  const pastCheckins = useMemo(() => checkins
    .filter(item => item.date <= today && item.week !== currentWeek && Object.keys(item.values || {}).length)
    .sort((a, b) => b.date.localeCompare(a.date)), [checkins, currentWeek, today])
  const deltasByWeek = useMemo(() => {
    const previousValues = {}
    const result = {}
    checkins.forEach(item => {
      const deltas = {}
      BODY_MEASUREMENT_PARTS.forEach(part => {
        const value = item.values[part.id]
        if (value == null) return
        const previous = previousValues[part.id]
        deltas[part.id] = previous == null ? null : Math.round((value - previous) * 10) / 10
        previousValues[part.id] = value
      })
      result[item.week] = deltas
    })
    return result
  }, [checkins])

  useEffect(() => {
    if (expandedWeek && !pastCheckins.some(item => item.week === expandedWeek)) setExpandedWeek(null)
  }, [expandedWeek, pastCheckins])

  const visibleCheckins = pastCheckins.slice(0, visibleCount)
  const remaining = Math.max(0, pastCheckins.length - visibleCount)
  const toggle = (event, week) => {
    setInstantToggle(Boolean(reducedMotion) || event.detail === 0)
    setExpandedWeek(current => current === week ? null : week)
  }
  const deltaLabel = delta => delta == null
    ? 'Primeira medição'
    : delta === 0 ? 'Sem alteração' : `${formatDelta(delta)} desde o registro anterior`

  return <section className="card bp-checkin-history" aria-labelledby="bp-checkin-history-title">
    <div className="bp-checkin-history-head">
      <div><span className="bp-eyebrow">Histórico de medidas</span><h2 id="bp-checkin-history-title">Check-ins anteriores</h2><p>Abra uma semana para rever todas as circunferências registradas.</p></div>
      <span>{pastCheckins.length} {pastCheckins.length === 1 ? 'registro' : 'registros'}</span>
    </div>

    {pastCheckins.length ? <>
      <ol className="bp-checkin-list">
        {visibleCheckins.map(item => {
          const expanded = expandedWeek === item.week
          const count = Object.keys(item.values).length
          const panelId = `bp-checkin-${item.week}`
          const triggerId = `${panelId}-trigger`
          const directWeight = item.weight != null
          const weight = directWeight ? { w: item.weight } : weightAtDate(S.bodyweight, item.date)
          const deltas = deltasByWeek[item.week] || {}
          return <motion.li
            className={`bp-checkin-item${expanded ? ' expanded' : ''}${instantToggle ? ' instant' : ''}`}
            data-checkin-date={item.date}
            layout={!instantToggle && !reducedMotion ? 'position' : false}
            transition={{ layout: { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] } }}
            key={item.week}
          >
            <button
              id={triggerId}
              className="bp-checkin-summary"
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={event => toggle(event, item.week)}
            >
              <span className="sr-only">{expanded ? 'Recolher' : 'Expandir'} detalhes do check-in de </span>
              <span className="bp-checkin-date"><strong>{fmtDate(item.date, true)}</strong><small>{weight ? `${directWeight ? 'Peso do check-in' : 'Último peso'} · ${fmtNum(toDisplayMass(weight.w, S.displayUnit || 'kg'))} ${S.displayUnit || 'kg'}` : 'Peso não registrado'}</small></span>
              <span className={`bp-checkin-status${count === BODY_MEASUREMENT_PARTS.length ? ' complete' : ''}`}>{count === BODY_MEASUREMENT_PARTS.length ? <Icon name="check" /> : null}{count === BODY_MEASUREMENT_PARTS.length ? `${count}/${BODY_MEASUREMENT_PARTS.length} medidas` : `Parcial · ${count}/${BODY_MEASUREMENT_PARTS.length}`}</span>
              <span className="bp-checkin-quick" aria-hidden="true">
                {['abdomen', 'waist', 'chest'].map(partId => <span key={partId}><small>{BODY_MEASUREMENT_BY_ID[partId].shortLabel}</small><strong>{formatCm(item.values[partId])}</strong></span>)}
              </span>
              <Icon name={expanded ? 'minus' : 'plus'} className="bp-checkin-chevron" />
            </button>

            <AnimatePresence initial={false} custom={instantToggle}>
              {expanded && <motion.div
                id={panelId}
                className="bp-checkin-details"
                role="region"
                aria-labelledby={triggerId}
                custom={instantToggle}
                variants={CHECKIN_DETAILS_MOTION}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <p className="bp-checkin-details-intro">Medidas feitas neste check-in, sem preenchimento automático de semanas anteriores.</p>
                <dl className="bp-checkin-values">
                  {BODY_MEASUREMENT_PARTS.map(part => {
                    const value = item.values[part.id]
                    return <div className={`bp-checkin-value${value == null ? ' missing' : ''}`} key={part.id}>
                      <dt>{part.shortLabel}</dt>
                      <dd><strong>{value == null ? 'Não registrada' : formatCm(value)}</strong><span>{value == null ? 'Sem medida nesta semana' : deltaLabel(deltas[part.id])}</span></dd>
                    </div>
                  })}
                </dl>
                <div className="bp-checkin-footer">
                  <div>{item.notes ? <><strong>Observação</strong><span>{item.notes}</span></> : <span>Use este registro para rever a forma corporal daquele momento.</span>}</div>
                  <Button variant="tinted" icon="history" trailingIcon="chevronRight" onClick={event => onOpenEvolution(item.date, event.detail > 0)} aria-label={`Abrir na evolução, check-in de ${fmtDate(item.date, true)}`}>Abrir na evolução</Button>
                </div>
              </motion.div>}
            </AnimatePresence>
          </motion.li>
        })}
      </ol>
      {pastCheckins.length > CHECKIN_HISTORY_PAGE_SIZE && <div className="bp-checkin-more-row">
        {remaining ? <Button variant="plain" icon="plus" onClick={() => setVisibleCount(count => count + CHECKIN_HISTORY_PAGE_SIZE)}>Mostrar mais ({remaining})</Button>
          : <Button variant="plain" icon="minus" onClick={() => { setVisibleCount(CHECKIN_HISTORY_PAGE_SIZE); setExpandedWeek(null) }}>Recolher histórico</Button>}
      </div>}
    </> : <div className="bp-empty bp-checkin-empty"><Icon name="history" /><strong>Nenhum check-in anterior</strong><span>Depois da primeira semana, suas medidas antigas aparecerão aqui, da mais recente para a mais antiga.</span></div>}
  </section>
}

function CompareView({ checkins }) {
  const measuredCheckins = useMemo(() => checkins.filter(item => Object.keys(item.values || {}).length), [checkins])
  const [fromId, setFromId] = useState(measuredCheckins[0]?.id || '')
  const [toId, setToId] = useState(measuredCheckins.at(-1)?.id || '')
  const from = measuredCheckins.find(item => item.id === fromId) || measuredCheckins[0]
  const to = measuredCheckins.find(item => item.id === toId) || measuredCheckins.at(-1)

  useEffect(() => {
    if (!measuredCheckins.some(item => item.id === fromId)) setFromId(measuredCheckins[0]?.id || '')
    if (!measuredCheckins.some(item => item.id === toId)) setToId(measuredCheckins.at(-1)?.id || '')
  }, [fromId, measuredCheckins, toId])

  if (measuredCheckins.length < 2) return <section className="card bp-empty large"><Icon name="chartLine" /><strong>Faça pelo menos dois check-ins</strong><span>Quando houver duas semanas registradas, você poderá comparar todas as circunferências lado a lado.</span></section>

  const fromValues = latestBodyMeasurements(measuredCheckins, from.date)
  const toValues = latestBodyMeasurements(measuredCheckins, to.date)
  const rows = BODY_MEASUREMENT_PARTS.filter(part => fromValues[part.id] != null || toValues[part.id] != null)

  return <div className="bp-compare-layout">
    <section className="card bp-compare-controls">
      <div className="bp-section-head"><div><span className="bp-eyebrow">Comparação corporal</span><h2>Escolha dois momentos</h2></div></div>
      <div className="bp-date-selectors">
        <label><span>{t('Prev')}</span><select value={from.id} onChange={event => setFromId(event.target.value)}>{measuredCheckins.filter(item => item.date <= to.date).map(item => <option key={item.id} value={item.id}>{fmtDate(item.date, true)}</option>)}</select></label>
        <Icon name="chevronRight" />
        <label><span>Final</span><select value={to.id} onChange={event => setToId(event.target.value)}>{measuredCheckins.filter(item => item.date >= from.date).map(item => <option key={item.id} value={item.id}>{fmtDate(item.date, true)}</option>)}</select></label>
      </div>
    </section>
    <section className="card bp-compare-table-card">
      <div className="bp-compare-table" role="table" aria-label="Comparação das circunferências corporais">
        <div className="bp-compare-row header" role="row"><span role="columnheader">Região</span><span role="columnheader">{t('Prev')}</span><span role="columnheader">Final</span><span role="columnheader">Variação</span></div>
        {rows.map(part => {
          const before = fromValues[part.id]
          const after = toValues[part.id]
          const delta = before != null && after != null ? Math.round((after - before) * 10) / 10 : null
          return <div className="bp-compare-row" role="row" key={part.id}><strong role="cell">{part.shortLabel}</strong><span role="cell">{formatCm(before)}</span><span role="cell">{formatCm(after)}</span><b role="cell">{formatDelta(delta)}</b></div>
        })}
      </div>
      <p className="bp-neutral-note"><Icon name="info" /> Aumento ou redução não é marcado como bom ou ruim: o significado depende da meta definida para cada circunferência.</p>
    </section>
  </div>
}

export default function BodyProgress() {
  const navigate = useNavigate()
  const S = useStore(state => state.S)
  const reducedMotion = useReducedMotion()
  const focusNonce = useRef(0)
  const [params,setParams] = useSearchParams()
  const mode = ['checkin','history','compare'].includes(params.get('view')) ? params.get('view') : 'checkin'
  const setMode = value => setParams(previous=>{const next=new URLSearchParams(previous);next.set('view',value);return next})
  const [view, setView] = useState('front')
  const [selected, setSelected] = useState(null)
  const [period, setPeriod] = useState(90)
  const [historyFocus, setHistoryFocus] = useState(null)
  const checkins = useMemo(() => normalizeBodyMeasurementCheckins(S.bodyMeasurements), [S.bodyMeasurements])
  const current = currentBodyMeasurementCheckin(checkins, todayISO())
  const done = Object.keys(current?.values || {}).length
  const total = BODY_MEASUREMENT_PARTS.length
  const percent = Math.round(done / total * 100)
  const nextPending = BODY_MEASUREMENT_PARTS.find(part => current?.values?.[part.id] == null)

  useEffect(() => {
    document.body.classList.add('body-progress-mode')
    return () => document.body.classList.remove('body-progress-mode')
  }, [])

  useEffect(() => {
    if (mode !== 'history' || !historyFocus) return undefined
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById('bp-evolution-map')
      target?.focus?.({ preventScroll: true })
      target?.scrollIntoView?.({ behavior: historyFocus.smooth ? 'smooth' : 'auto', block: 'start' })
    })
    return () => {
      if (frame != null && typeof window.cancelAnimationFrame === 'function') window.cancelAnimationFrame(frame)
    }
  }, [historyFocus, mode])

  const continueCheckin = () => {
    if (!nextPending) return
    setSelected(nextPending.id)
    setView(nextPending.view)
    setHistoryFocus(null)
    setMode('checkin')
    window.requestAnimationFrame(() => document.getElementById('body-measurement-value')?.focus())
  }

  const changeMode = nextMode => {
    setHistoryFocus(null)
    setMode(nextMode)
  }

  const openHistoricalCheckin = (date, pointerInitiated) => {
    focusNonce.current += 1
    setHistoryFocus({ timestamp: timestampOf(date), nonce: focusNonce.current, smooth: pointerInitiated && !reducedMotion })
    setMode('history')
  }

  return <main className="body-progress-view page-scenery fpp-ui-view fpp-screen-body">
    <header className="bp-header">
      <button className="iconbtn" type="button" onClick={() => navigate(-1)} aria-label={t('Back')}><Icon name="chevronLeft" /></button>
      <div><h1>Medidas corporais</h1><p>Check-ins semanais, histórico e comparação de circunferências.</p></div>
      <button className="bp-header-history" type="button" aria-label={t('Progress')} onClick={() => changeMode('history')}><Icon name="history" /><span>{t('Progress')}</span></button>
    </header>

    <BodyProgressNavigation current="measurements" />
    <Segmented className="bp-mode-tabs" value={mode} onChange={changeMode} options={MODES} />

    {mode === 'checkin' && <section className={`card bp-week-card fpp-polished-card${done === total ? ' complete' : ''}`}>
      <ProgressRing value={percent} />
      <div className="bp-week-copy"><span className="bp-eyebrow">Check-in desta semana</span><strong>{done === total ? 'Tudo registrado' : `${done} de ${total} circunferências`}</strong><p>{done === total ? `Próximo check-in a partir de ${fmtDate(nextWeekDate(todayISO()))}.` : done ? `${total - done} medidas ainda estão pendentes.` : 'Use sempre os mesmos pontos anatômicos e as mesmas condições.'}</p></div>
      {nextPending ? <Button size="sm" variant="tinted" onClick={continueCheckin}>{done ? 'Continuar' : 'Começar'}</Button> : <span className="bp-complete-icon"><Icon name="check" /></span>}
    </section>}

    {mode === 'checkin' && <CheckinView S={S} checkins={checkins} selected={selected} setSelected={setSelected} period={period} setPeriod={setPeriod} view={view} setView={setView} />}
    {mode === 'history' && <EvolutionView S={S} checkins={checkins} selected={selected} setSelected={setSelected} period={period} setPeriod={setPeriod} view={view} setView={setView} focusRequest={historyFocus} />}
    {mode === 'compare' && <CompareView checkins={checkins} />}
    <CheckinHistory S={S} checkins={checkins} onOpenEvolution={openHistoricalCheckin} />
  </main>
}

export function MeasurementCorrection({point,partId,close}){
 const inputId=useId()
 const [value,setValue]=useState(point.value),[error,setError]=useState(''),attempt=useRef(false),owner=useRef(useStore.getState().getScopeToken())
 const save=async()=>{
  const store=useStore.getState()
  if(!store.isScopeCurrent(owner.current))return false
  if(!Number.isFinite(Number(value))||value<=0||value>400){setError('Informe uma medida maior que zero e até 400 cm.');return false}
  if(!attempt.current){const before=store.S;store.update(state=>{state.bodyMeasurements=upsertBodyMeasurement(state.bodyMeasurements,{date:point.date,partId,value})});attempt.current=useStore.getState().S!==before;if(!attempt.current)throw new Error('local-write-failed')}
  if(!await useStore.getState().flushPersistence())throw new Error('local-write-failed')
  return useStore.getState().isScopeCurrent(owner.current)
 }
 return <section className="bp-measurement-correction"><h3>Corrigir medida · {fmtDate(point.date,true)}</h3><label htmlFor={inputId}>Medida em centímetros</label><NumberField id={inputId} className="input" value={value} onChange={setValue} decimal aria-invalid={Boolean(error)} aria-describedby={error?`${inputId}-error`:undefined} disabled={attempt.current}/>{error&&<p id={`${inputId}-error`} role="alert">{error}</p>}<Button variant="primary" onAction={save} onSuccess={close} onError={()=>setError(t('Não foi possível salvar neste dispositivo. Tente novamente.'))}>{t('Save')}</Button></section>
}
