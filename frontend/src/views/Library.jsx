import { useState } from 'react'
import { useStore } from '../store/useStore.js'
import { BODYPARTS, allExercises, equipmentOf, exerciseName, exerciseSearchText } from '../lib/exercises.js'
import { bestWeightFor } from '../lib/history.js'
import { fmtNum, sentenceCase } from '../lib/format.js'
import { t } from '../lib/i18n.js'
import ExerciseSpriteThumb from '../components/ExerciseSpriteThumb.jsx'
import { exerciseDetailSheet, addToRoutineSheet, customExSheet } from '../sheets.jsx'
import Icon from '../components/Icon.jsx'
import { Button, SearchField } from '../components/ui.jsx'
import AppHeader from '../components/AppHeader.jsx'

export default function Library() {
  const S = useStore(s => s.S)
  const [q, setQ] = useState('')
  const [bp, setBp] = useState('')
  const [eq, setEq] = useState('')
  const [shown, setShown] = useState(40)
  const ql = q.toLowerCase().trim()
  const base = allExercises(S).filter(e => (!bp || e.bp === bp) && (!ql || exerciseSearchText(e).includes(ql)))
  const eqOpts = equipmentOf(base)
  const eqOn = eqOpts.includes(eq) ? eq : ''
  const f = eqOn ? base.filter(e => e.eq === eqOn) : base

  return <div className="library-view page-scenery fpp-ui-view fpp-screen-library">
    <AppHeader title={t('Exercises')} subtitle={t('{0} exercises in the catalogue', allExercises(S).length)} backTo="/plan" action={<Button variant="ghost" icon="plus" onClick={() => customExSheet(null, ex => exerciseDetailSheet(ex), q.trim())}>{t('New')}</Button>} />
    <div className="fpp-filter-stack" role="group" aria-label="Filtros da biblioteca">
      <SearchField placeholder={t('Search…')} value={q}
        onChange={e => { setQ(e.target.value); setShown(40) }} onClear={() => { setQ(''); setShown(40) }} />
    <div className="chips" role="group" aria-label="Filtrar por região do corpo">
      <button type="button" aria-pressed={!bp} className={'chip nocap' + (!bp ? ' on' : '')} onClick={() => { setBp(''); setEq(''); setShown(40) }}>{t('All')}</button>
      {BODYPARTS.map(b => <button type="button" key={b} aria-pressed={bp === b} className={'chip' + (bp === b ? ' on' : '')} onClick={() => { setBp(b); setEq(''); setShown(40) }}>{sentenceCase(t(b))}</button>)}
    </div>
    {eqOpts.length > 1 && <div className="chips" role="group" aria-label={t("Filtrar por equipamento")}>
      <button type="button" aria-pressed={!eqOn} className={'chip nocap' + (!eqOn ? ' on' : '')} onClick={() => { setEq(''); setShown(40) }}>{t('Any equipment')}</button>
      {eqOpts.map(x => <button type="button" key={x} aria-pressed={eqOn === x} className={'chip' + (eqOn === x ? ' on' : '')} onClick={() => { setEq(x); setShown(40) }}>{sentenceCase(t(x))}</button>)}
    </div>}</div>
    <div className="row between fpp-filter-summary"><span role="status" className="muted small">{t('{0} exercises', f.length)}</span>{(q || bp || eqOn) && <Button size="sm" onClick={() => {setQ('');setBp('');setEq('');setShown(40)}}>{t('Clear filters')}</Button>}</div>
    <div className="list library-list">
      {f.slice(0, shown).map(e => {
        const best = bestWeightFor(S, e.id)
        return <div key={e.id} className="item picker-item">
          <button type="button" className="picker-item-main" onClick={() => exerciseDetailSheet(e, f)}>
            <ExerciseSpriteThumb ex={e} />
            <span className="grow"><span className="tt">{exerciseName(e)}</span><span className="ss">{sentenceCase(t(e.tg || e.bp))} · {sentenceCase(t(e.eq))}</span></span>
            {best > 0 && <span className="tag acc">{fmtNum(best)}</span>}
          </button>
          <Button size="sm" variant="tinted" icon="plus" onClick={() => addToRoutineSheet(e)}>{t('Plan')}</Button>
        </div>
      })}
      {f.length === 0 && <div className="empty"><div className="ico"><Icon name="magnifier" /></div>{t('No match')}<Button variant="ghost" onClick={() => {setQ('');setBp('');setEq('');setShown(40)}}>{t('Clear filters')}</Button></div>}
    </div>
    {f.length > shown && <div className="fpp-list-more"><Button onClick={() => setShown(s => s + 40)}>{t('Show more')}</Button></div>}
  </div>
}
