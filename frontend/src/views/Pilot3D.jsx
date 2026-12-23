import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { DEF, normalizeState, useStore } from '../store/useStore.js'
import { useUI } from '../store/useUI.js'
import { EXERCISE_3D_PILOT, EXERCISE_3D_PILOT_IDS } from '../features/exercise-3d/catalog.js'
import ExerciseMedia3D from '../features/exercise-3d/ExerciseMedia3D.jsx'
import Media from '../components/Media.jsx'
import ExerciseSpriteThumb from '../components/ExerciseSpriteThumb.jsx'
import ExerciseGuideAnimation from '../components/ExerciseGuideAnimation.jsx'
import ExerciseMuscleThumb from '../components/ExerciseMuscleThumb.jsx'
import BodyMap from '../components/BodyMap.jsx'
import WorkoutExercisePlayer from '../components/WorkoutExercisePlayer.jsx'
import TrainingPlanPreview from '../components/training/TrainingPlanPreview.jsx'
import ExerciseCard from '../components/training/ExerciseCard.jsx'
import { LayoutDashboard } from '../components/WorkoutShareLayouts.jsx'
import { RoutineEditor } from './RoutineEdit.jsx'
import { exerciseDetailSheet, exercisePicker, exConfigSheet, workoutDetailSheet, workoutShareSheet } from '../sheets.jsx'
import { exOr, exerciseName } from '../lib/exercises.js'
import { loadOfRoutine, loadOfWorkouts } from '../lib/muscles.js'
import './pilot-3d.css'

const clone = value => JSON.parse(JSON.stringify(value))
const CONTEXTS = [
  ['catalogo', '1 · Catálogo / lista'],
  ['detalhe', '2 · Detalhe do exercício'],
  ['picker', '3 · Picker pessoal/profissional'],
  ['configurar', '4 · Configurar exercício'],
  ['plano', '5 · Plano do aluno / recebido'],
  ['editor', '6 · Editor de rotina'],
  ['player', '7 · Player de execução'],
  ['historico', '8 · Histórico / detalhe'],
  ['compartilhar', '9 · Compartilhamento'],
  ['modelos', '10 · Modelos profissionais'],
  ['profissional', '11 · Profissional ↔ aluno'],
  ['periodizacao', '12 · Periodização'],
  ['fallback', '13 · Loading / erro / fallback'],
]

function entryFor(id, index = 0) {
  const loads = { '0025': 60, '0043': 80, '0198': 55, '0032': 100, '0334': 10 }
  return {
    id, sets: 4, reps: id === '0334' ? 12 : 8, weight: loads[id] || 20,
    rest: 90, notes: 'Dados de teste do piloto 3D.', rir: 2, rpe: null,
    effort: 'rir', unit: 'kg', mode: 'reps', order: index,
  }
}

function syntheticState(selectedId, sex, theme) {
  const entries = EXERCISE_3D_PILOT_IDS.map(entryFor)
  const routine = { id: 'piloto-3d-rotina', name: 'Treino piloto 3D', ex: entries }
  const professionalRoutine = { id: 'piloto-3d-profissional', name: 'Modelo profissional piloto', ex: entries.map(entry => ({ ...entry })) }
  const now = Date.now()
  const workoutEntries = entries.map(entry => ({
    id: entry.id,
    target: { sets: entry.sets, reps: entry.reps, weight: entry.weight, rest: entry.rest, effort: 'rir', rir: 2 },
    sets: Array.from({ length: entry.sets }, (_, index) => ({
      w: entry.weight, r: entry.reps, rir: 2, done: index < 3,
    })),
  }))
  const selectedIndex = Math.max(0, EXERCISE_3D_PILOT_IDS.indexOf(selectedId))
  return normalizeState({
    ...clone(DEF),
    theme, body: sex, lang: 'pt', displayUnit: 'kg', mediaSize: 'full',
    onboardingDone: true, onboardingVersion: 1,
    profile: { ...clone(DEF.profile), name: 'Aluno de teste', completedAt: now },
    routines: [routine, professionalRoutine],
    week: { 1: routine.id, 3: professionalRoutine.id },
    exWeights: Object.fromEntries(entries.map(entry => [entry.id, { w: entry.weight }])),
    workouts: [{
      id: 'piloto-3d-historico', name: 'Treino piloto 3D', d: new Date(now).toISOString().slice(0, 10),
      start: now - 45 * 60 * 1000, end: now, duration: 45 * 60, vol: 8200,
      entries: workoutEntries,
    }],
    active: {
      id: 'piloto-3d-sessao', routineId: routine.id, name: routine.name,
      start: now - 12 * 60 * 1000, entries: workoutEntries.map((entry, index) => ({
        ...entry,
        sets: entry.sets.map((set, setIndex) => ({ ...set, done: index < selectedIndex || (index === selectedIndex && setIndex === 0) })),
      })),
    },
  })
}

function ContextShell({ id, title, description, active, onOpen, children }) {
  return <section id={`ctx-${id}`} className="pilot-context card" data-pilot-context={id}>
    <div className="pilot-context-head">
      <div><h2>{title}</h2><p>{description}</p></div>
      <span className="tag acc">contexto real com dados de teste</span>
    </div>
    {active ? children : <button type="button" className="btn" onClick={() => onOpen(id)}>Abrir este contexto</button>}
  </section>
}

export default function Pilot3D() {
  const location = useLocation()
  const navigate = useNavigate()
  const params = new URLSearchParams(location.search)
  const initialExercise = EXERCISE_3D_PILOT_IDS.includes(params.get('ex')) ? params.get('ex') : '0025'
  const initialContext = CONTEXTS.some(([id]) => id === params.get('ctx')) ? params.get('ctx') : 'detalhe'
  const [exerciseId, setExerciseId] = useState(initialExercise)
  const [context, setContext] = useState(initialContext)
  const [sex, setSex] = useState(params.get('sex') === 'female' ? 'female' : 'male')
  const [theme, setTheme] = useState(params.get('theme') === 'light' ? 'light' : 'dark')
  const [metrics, setMetrics] = useState([])
  const [notice, setNotice] = useState('')
  const previousStore = useRef(null)
  const previousTheme = useRef(null)
  const ex = exOr(exerciseId)
  const pilotEntry = EXERCISE_3D_PILOT[exerciseId]
  const state = useMemo(() => syntheticState(exerciseId, sex, theme), [exerciseId, sex, theme])
  const [editorState, setEditorState] = useState(state)
  const [professionalState, setProfessionalState] = useState(state)
  const workout = state.workouts[0]
  const routine = state.routines[0]
  const selectedEntry = entryFor(exerciseId, EXERCISE_3D_PILOT_IDS.indexOf(exerciseId))

  useEffect(() => {
    if (!previousStore.current) previousStore.current = clone(useStore.getState().S)
    if (!previousTheme.current) previousTheme.current = document.documentElement.dataset.theme || 'dark'
    useStore.setState({ S: state, ready: true })
    setEditorState(state)
    setProfessionalState(state)
    document.documentElement.dataset.theme = theme
  }, [state, theme])

  useEffect(() => () => {
    if (previousStore.current) useStore.setState({ S: previousStore.current })
    if (previousTheme.current) document.documentElement.dataset.theme = previousTheme.current
    useUI.getState().stopManualSet?.()
  }, [])

  const updateUrl = (nextExercise = exerciseId, nextContext = context, nextSex = sex, nextTheme = theme) => {
    navigate(`/piloto-3d?ex=${nextExercise}&ctx=${nextContext}&sex=${nextSex}&theme=${nextTheme}`, { replace: true })
  }
  const chooseExercise = id => { setExerciseId(id); updateUrl(id) }
  const chooseContext = id => {
    setContext(id); updateUrl(exerciseId, id)
    requestAnimationFrame(() => document.getElementById(`ctx-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const chooseSex = value => { setSex(value); updateUrl(exerciseId, context, value) }
  const chooseTheme = value => { setTheme(value); updateUrl(exerciseId, context, sex, value) }
  const recordMetric = metric => setMetrics(current => [metric, ...current].slice(0, 8))
  const updateSynthetic = mutator => {
    const next = clone(useStore.getState().S)
    mutator(next)
    useStore.setState({ S: normalizeState(next) })
  }
  const updateEditor = (setter) => mutator => setter(current => {
    const next = clone(current)
    mutator(next)
    return normalizeState(next)
  })

  const openPicker = catalogOnly => exercisePicker(picked => {
    setNotice(`Picker retornou ${exerciseName(picked)} (${picked.id}). Nenhum dado foi salvo.`)
    if (EXERCISE_3D_PILOT_IDS.includes(picked.id)) chooseExercise(picked.id)
  }, { catalogOnly, quickAdd: true, title: catalogOnly ? 'Picker profissional — piloto 3D' : 'Picker pessoal — piloto 3D' })

  const openConfig = () => exConfigSheet(ex, selectedEntry, cfg => {
    setNotice(`Configuração de teste recebida: ${cfg.sets} séries × ${cfg.reps} reps. Nenhum dado foi salvo.`)
  }, null, routine)

  return <main className="pilot-page">
    <header className="pilot-hero card">
      <span className="tag acc">Deploy preview separado · piloto</span>
      <h1>Exercícios 3D — validação no Fit Pro Player</h1>
      <p>Componentes e contextos reais do app com dados sintéticos. Nada aqui altera produção, banco ou sua conta.</p>
      <ol>
        <li>Escolha um dos 5 exercícios e alterne masculino/feminino e tema.</li>
        <li>Arraste para girar, use pinça/roda para zoom e teste play, velocidade, músculo e erro guiado.</li>
        <li>Percorra os 13 contextos abaixo; listas e compartilhamento continuam com poster estático.</li>
      </ol>
      <div className="pilot-controls" aria-label="Controles do piloto">
        <div className="pilot-segmented" role="group" aria-label="Corpo">
          <button type="button" className={sex === 'male' ? 'on' : ''} onClick={() => chooseSex('male')}>Masculino</button>
          <button type="button" className={sex === 'female' ? 'on' : ''} onClick={() => chooseSex('female')}>Feminino</button>
        </div>
        <div className="pilot-segmented" role="group" aria-label="Tema">
          <button type="button" className={theme === 'dark' ? 'on' : ''} onClick={() => chooseTheme('dark')}>Tema escuro</button>
          <button type="button" className={theme === 'light' ? 'on' : ''} onClick={() => chooseTheme('light')}>Tema claro</button>
        </div>
        <Link className="btn" to="/licencas-terceiros">Licenças de terceiros</Link>
      </div>
      <div className="pilot-exercises" aria-label="Exercícios do piloto">
        {EXERCISE_3D_PILOT_IDS.map(id => {
          const item = exOr(id)
          return <button key={id} type="button" className={id === exerciseId ? 'on' : ''} onClick={() => chooseExercise(id)}>
            <ExerciseSpriteThumb ex={item} /><span><strong>{exerciseName(item)}</strong><small>{id} · {EXERCISE_3D_PILOT[id].clipId}</small></span>
          </button>
        })}
      </div>
      <nav className="pilot-context-nav" aria-label="Contextos de validação">
        {CONTEXTS.map(([id, label]) => <button key={id} type="button" className={id === context ? 'on' : ''} onClick={() => chooseContext(id)}>{label}</button>)}
      </nav>
      {notice && <p className="pilot-notice" role="status">{notice}</p>}
      {metrics.length > 0 && <div className="pilot-metrics" aria-label="Métricas locais do 3D">
        <strong>Métricas nesta sessão</strong>
        {metrics.map((metric, index) => <span key={`${metric.exerciseId}-${metric.sex}-${index}`}>
          {metric.exerciseId}/{metric.sex}: {metric.firstFrameMs != null ? `1º frame ${metric.firstFrameMs} ms` : `carga ${metric.loadMs} ms · ${metric.frames} frames · ${metric.fps} fps`}
        </span>)}
      </div>}
    </header>

    <ContextShell id="catalogo" active={context === "catalogo"} onOpen={chooseContext} title="1 · Catálogo / lista" description="Poster atual na lista; tocar abre o detalhe real com 3D.">
      <div className="list">
        {EXERCISE_3D_PILOT_IDS.map(id => {
          const item = exOr(id)
          return <div className="item picker-item" key={id}>
            <button type="button" className="picker-item-main" onClick={() => { chooseExercise(id); exerciseDetailSheet(item, EXERCISE_3D_PILOT_IDS.map(exOr)) }}>
              <ExerciseSpriteThumb ex={item} />
              <span className="grow"><span className="tt">{exerciseName(item)}</span><span className="ss">{item.tg || item.bp} · {item.eq}</span></span>
              <span className="tag acc">3D no detalhe</span>
            </button>
          </div>
        })}
      </div>
      <p><Link to="/library">Abrir rota real /#/library</Link> (requer sessão do app; neste preview o contexto acima usa os componentes reais).</p>
    </ContextShell>

    <ContextShell id="detalhe" active={context === "detalhe"} onOpen={chooseContext} title="2 · Detalhe do exercício" description="Media real em tamanho completo, com controles 3D, tags e instruções do catálogo.">
      <Media ex={ex} />
      <div className="pilot-tags"><span className="tag">{ex.tg || ex.bp}</span><span className="tag">{ex.eq}</span><span className="tag">{pilotEntry.clipId}</span></div>
      {Array.isArray(ex.st) && <ol>{ex.st.slice(0, 5).map((step, index) => <li key={index}>{step}</li>)}</ol>}
      <button type="button" className="btn primary" onClick={() => exerciseDetailSheet(ex, EXERCISE_3D_PILOT_IDS.map(exOr))}>Abrir sheet real de detalhe</button>
    </ContextShell>

    <ContextShell id="picker" active={context === "picker"} onOpen={chooseContext} title="3 · Picker pessoal e profissional" description="Lista mantém poster; a prévia expandida do picker usa 3D compacto.">
      <div className="pilot-actions">
        <button type="button" className="btn primary" onClick={() => openPicker(false)}>Abrir picker pessoal</button>
        <button type="button" className="btn" onClick={() => openPicker(true)}>Abrir picker profissional</button>
      </div>
      <div className="pilot-compact-media"><Media ex={ex} compact /></div>
    </ContextShell>

    <ContextShell id="configurar" active={context === "configurar"} onOpen={chooseContext} title="4 · Configurar exercício" description="Sheet real com mídia compacta e steppers de séries, repetições e carga.">
      <div className="pilot-compact-media"><Media ex={ex} compact /></div>
      <button type="button" className="btn primary" onClick={openConfig}>Abrir configurar exercício</button>
    </ContextShell>

    <ContextShell id="plano" active={context === "plano"} onOpen={chooseContext} title="5 · Plano do aluno e plano recebido" description="TrainingPlanPreview/ExerciseCard reais; expandir um exercício mostra 3D compacto.">
      <TrainingPlanPreview state={state} initialRoutineId={routine.id} />
      <p><Link to="/plan">Abrir rota real /#/plan</Link> (requer sessão do app).</p>
    </ContextShell>

    <ContextShell id="editor" active={context === "editor"} onOpen={chooseContext} title="6 · Editor de rotina do aluno e do profissional" description="RoutineEditor real com estado sintético local; alterações não persistem nem sincronizam.">
      <h3>Aluno</h3>
      <RoutineEditor state={editorState} onUpdate={updateEditor(setEditorState)} routineId={routine.id} basePath="/piloto-3d" onBack={() => chooseContext('editor')} mode="athlete" />
      <h3>Profissional</h3>
      <RoutineEditor state={professionalState} onUpdate={updateEditor(setProfessionalState)} routineId="piloto-3d-profissional" basePath="/piloto-3d" onBack={() => chooseContext('editor')} mode="professional" studentProfile={{ name: 'Aluno de teste' }} />
    </ContextShell>

    <ContextShell id="player" active={context === "player"} onOpen={chooseContext} title="7 · Player de execução" description="WorkoutExercisePlayer real com sessão sintética isolada; fila permanece poster.">
      <WorkoutExercisePlayer
        entryIdx={EXERCISE_3D_PILOT_IDS.indexOf(exerciseId)}
        onToggle={setIndex => updateSynthetic(next => { next.active.entries[EXERCISE_3D_PILOT_IDS.indexOf(exerciseId)].sets[setIndex].done = true })}
        onField={(setIndex, field, value) => updateSynthetic(next => { next.active.entries[EXERCISE_3D_PILOT_IDS.indexOf(exerciseId)].sets[setIndex][field] = value })}
        onAddSet={() => updateSynthetic(next => { next.active.entries[EXERCISE_3D_PILOT_IDS.indexOf(exerciseId)].sets.push({ w: selectedEntry.weight, r: selectedEntry.reps, rir: 2, done: false }) })}
        onPrevious={() => chooseExercise(EXERCISE_3D_PILOT_IDS[Math.max(0, EXERCISE_3D_PILOT_IDS.indexOf(exerciseId) - 1)])}
        onNext={() => chooseExercise(EXERCISE_3D_PILOT_IDS[Math.min(EXERCISE_3D_PILOT_IDS.length - 1, EXERCISE_3D_PILOT_IDS.indexOf(exerciseId) + 1)])}
        previousDisabled={exerciseId === EXERCISE_3D_PILOT_IDS[0]}
        nextDisabled={exerciseId === EXERCISE_3D_PILOT_IDS.at(-1)}
        queueDetails={<div className="pilot-queue"><strong>Fila / Flex — poster estático</strong>{EXERCISE_3D_PILOT_IDS.map(id => <span key={id}><ExerciseSpriteThumb ex={exOr(id)} />{exerciseName(exOr(id))}</span>)}</div>}
      />
      <p>Descanso: o RestTimer global do app continua montado neste preview. <Link to="/workout">Abrir rota real /#/workout</Link> (requer sessão do app).</p>
    </ContextShell>

    <ContextShell id="historico" active={context === "historico"} onOpen={chooseContext} title="8 · Histórico e detalhe do treino" description="BodyMap agregado e sheet real; expandir uma entrada mostra 3D compacto.">
      <BodyMap load={loadOfWorkouts([workout])} body={sex} />
      <button type="button" className="btn primary" onClick={() => workoutDetailSheet(workout)}>Abrir detalhe real do histórico</button>
    </ContextShell>

    <ContextShell id="compartilhar" active={context === "compartilhar"} onOpen={chooseContext} title="9 · Compartilhamento / card" description="Card 1080×1920 continua estático, com poster e BodyMap — sem 3D interativo.">
      <div className="pilot-share-scale"><LayoutDashboard w={workout} st={state} /></div>
      <button type="button" className="btn primary" onClick={() => workoutShareSheet(workout)}>Abrir compartilhamento real</button>
    </ContextShell>

    <ContextShell id="modelos" active={context === "modelos"} onOpen={chooseContext} title="10 · Modelos profissionais e plano do aluno" description="Mesmos ExerciseCard/TrainingPlanPreview usados na área profissional, com plano sintético.">
      <TrainingPlanPreview state={professionalState} initialRoutineId="piloto-3d-profissional" />
      <ExerciseCard entry={selectedEntry} showPrescription onChange={() => {}} />
    </ContextShell>

    <ContextShell id="profissional" active={context === "profissional"} onOpen={chooseContext} title="11 · Detalhe do aluno e material recebido" description="Visão profissional editável e visão do aluno somente leitura do mesmo material sintético.">
      <h3>Profissional vê / prescreve</h3>
      <ExerciseCard entry={selectedEntry} showPrescription onChange={() => {}} />
      <h3>Aluno vê o plano recebido</h3>
      <TrainingPlanPreview state={state} initialRoutineId={routine.id} />
    </ContextShell>

    <ContextShell id="periodizacao" active={context === "periodizacao"} onOpen={chooseContext} title="12 · Periodização" description="Editor de rotina da periodização e BodyMap agregado da rotina sintética.">
      <BodyMap load={loadOfRoutine(routine)} body={sex} />
      <RoutineEditor state={editorState} onUpdate={updateEditor(setEditorState)} routineId={routine.id} basePath="/piloto-3d" onBack={() => chooseContext('periodizacao')} mode="athlete" />
    </ContextShell>

    <ContextShell id="fallback" active={context === "fallback"} onOpen={chooseContext} title="13 · Loading, erro e WebGL indisponível" description="Falha forçada deve manter sprite/BodyMap e explicar a indisponibilidade sem quebrar a tela.">
      <ExerciseMedia3D
        ex={ex} sex={sex} theme={theme} forceFail controls="full" onMetrics={recordMetric}
        fallback={<ExerciseGuideAnimation ex={ex} playing fallback={<ExerciseMuscleThumb ex={ex} full />} />}
      />
      <p>Durante o loading normal, o mesmo poster permanece atrás do canvas até o primeiro frame 3D.</p>
    </ContextShell>

    <footer className="pilot-footer">
      <p>Mapeamentos exatos: {EXERCISE_3D_PILOT_IDS.map(id => `${id} → ${EXERCISE_3D_PILOT[id].clipId}`).join(' · ')}</p>
      <p><Link to="/licencas-terceiros">Licenças de terceiros (MIT integral)</Link></p>
    </footer>
  </main>
}
