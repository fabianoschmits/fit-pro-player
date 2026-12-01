import { useState } from 'react'
import { useUI } from '../store/useUI.js'
import { t } from '../lib/i18n.js'
import { Button } from './ui.jsx'
import Icon from './Icon.jsx'
import { FppProgress, FppStatusAnimation } from './FppFeedback.jsx'

const clock = sec => Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0')

export default function WorkSetOverlay({ entryIdx }) {
  const work = useUI(s => s.work)
  const [confirmedSeconds, setConfirmedSeconds] = useState('')
  const { stopWork, skipWorkRest } = useUI()

  if (!work || work.entryIdx !== entryIdx) return null

  if (work.phase === 'confirmation') return <div className="work-set-overlay"><div className="work-set-overlay__card">
    <p>{t('Confirm timed set')}</p><p>{t('Enter the seconds actually completed before continuing.')}</p>
    <input type="number" min="1" max={work.total} value={confirmedSeconds} aria-label={t('Seconds completed')} onChange={event => setConfirmedSeconds(event.target.value)} />
    <div className="work-set-overlay__actions"><Button disabled={!(Number(confirmedSeconds) > 0 && Number(confirmedSeconds) <= work.total)} onClick={() => useUI.getState().confirmRecoveredWork(confirmedSeconds)}>{t('Confirm')}</Button><Button variant="ghost" onClick={() => stopWork(work)}>{t('Cancel')}</Button></div>
  </div></div>

  const phase = work.phase // 'work' | 'rest' | 'done'
  const isRest = phase === 'rest'
  const isDone = phase === 'done'
  const left = isRest ? work.restLeft : work.left
  const total = isRest ? work.restTotal : work.total

  // 'done' phase: set just finished, overlay stays open
  if (isDone) {
    const hasNext = !work.isLastSet
    return (
      <div className="work-set-overlay is-done">
        <button type="button" className="work-set-overlay__backdrop" aria-label={t('Close')} onClick={() => stopWork(work)} />
        <div className="work-set-overlay__card is-done">
          <div className="work-set-overlay__done-icon">
            <FppStatusAnimation state="success" />
          </div>
          <div className="work-set-overlay__done-title">
            {hasNext ? t('Set complete!') : t('Exercise done!')}
          </div>
          <div className="work-set-overlay__done-sub">
            {hasNext
              ? t('Rest up — start the next set when ready')
              : t('All sets completed. Great work!')}
          </div>
          <div className="work-set-overlay__actions">
            <Button variant="ghost" onClick={() => stopWork(work)}>{t('Close')}</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={'work-set-overlay' + (isRest ? ' is-rest' : '')}>
      {isRest && <button type="button" className="work-set-overlay__backdrop" aria-label={t('Skip rest')} onClick={() => skipWorkRest(work)} />}
      <div className={'work-set-overlay__card' + (isRest ? ' is-rest' : '')}>
        {isRest ? (
          <>
            <div className="work-set-overlay__phase">
              <Icon name="moon" />
              {t('Rest now')}
            </div>
            <div className="work-set-overlay__time">{clock(left)}</div>
            {work.label && <div className="work-set-overlay__label">{work.label}</div>}
          </>
        ) : (
          <>
            <div className="work-set-overlay__phase">
              <Icon name="flame" />
              {t('Hold it!')}
            </div>
            <div className="work-set-overlay__time">{clock(left)}</div>
            {work.label && <div className="work-set-overlay__label">{work.label}</div>}
          </>
        )}
        <div className="work-set-overlay__bar">
          <FppProgress value={isRest ? total - left : left} max={total} label={t(isRest ? 'Rest now' : 'Hold it!')} aria-valuetext={clock(left)} style={{ height: '100%' }} />
        </div>
        <div className="work-set-overlay__actions">
          {isRest ? (
            <>
              <Button variant="ghost" intent="quick" onClick={() => skipWorkRest(work)}>{t('Skip rest')}</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => stopWork(work)}>{t('Cancel')}</Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
