import { useEffect, useLayoutEffect, useRef, useState, useId } from 'react'
import { useUI } from '../store/useUI.js'
import { useDialogFocus } from '../lib/dialog-focus.js'
import { t } from '../lib/i18n.js'
import Icon from './Icon.jsx'

const EXIT_MS = 140

// Keep removed sheets mounted just long enough to complete their exit. The store
// remains the source of truth, so history/back accounting is still immediate.
function useSheetPresence(sheets) {
  const [rendered, setRendered] = useState(sheets)
  const timers = useRef(new Map())

  useLayoutEffect(() => {
    const liveIds = new Set(sheets.map(sheet => sheet.id))
    setRendered(previous => {
      const alreadyExiting = previous.filter(sheet => sheet.exiting && !liveIds.has(sheet.id))
      const justRemoved = previous.filter(sheet => !sheet.exiting && !liveIds.has(sheet.id))
        .map(sheet => ({ ...sheet, exiting: true }))

      for (const sheet of justRemoved) {
        if (timers.current.has(sheet.id)) continue
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
        const timer = setTimeout(() => {
          timers.current.delete(sheet.id)
          setRendered(current => current.filter(item => item.id !== sheet.id))
        }, reduce ? 0 : EXIT_MS)
        timers.current.set(sheet.id, timer)
      }

      return [...alreadyExiting, ...justRemoved, ...sheets.map(sheet => ({ ...sheet, exiting: false }))]
    })
  }, [sheets])

  useEffect(() => () => {
    for (const timer of timers.current.values()) clearTimeout(timer)
    timers.current.clear()
  }, [])

  return rendered
}

// One bottom sheet (or centered dialog) with swipe-to-dismiss.
function Sheet({ sheet, exiting }) {
  const { requestCloseSheet } = useUI()
  const ref = useRef(null)
  const layerRef = useRef(null)
  const titleId = useId()
  useDialogFocus(ref, { active: !exiting, titleId, layerRef })
  const drag = useRef({ startY: null, delta: 0, startedAt: 0, kind: null })
  const dragTransform = delta => sheet.className.includes('share-sheet-modal')
    ? `translate(-50%, ${delta}px)`
    : `translateY(${delta}px)`

  const onTouchStart = e => {
    const el = ref.current
    // a gesture that begins on a slider (or opted-out control) belongs to that control,
    // not to the sheet's swipe-to-dismiss — so it keeps working while you drag
    if (!e.target.closest?.('.grab,h3,[data-sheet-drag]') || e.target.closest?.('[data-nodrag],button,input,textarea,select,a')) {
      drag.current = { startY: null, delta: 0, startedAt: 0, kind: null }
      return
    }
    drag.current = { startY: el.scrollTop <= 0 ? e.touches[0].clientY : null, delta: 0, startedAt: Date.now(), kind: 'touch' }
  }
  const onTouchMove = e => {
    const el = ref.current, d = drag.current
    if (d.startY === null) return
    d.delta = e.touches[0].clientY - d.startY
    if (d.delta > 0 && el.scrollTop <= 0) {
      e.preventDefault()
      el.style.transition = 'none'
      el.style.transform = dragTransform(d.delta)
    } else d.delta = 0
  }
  const onTouchEnd = () => {
    const el = ref.current, d = drag.current
    if (d.startY === null) return
    const velocity = d.delta / Math.max(1, Date.now() - d.startedAt)
    el.style.transition = 'transform var(--fast) var(--ease)'
    if ((d.delta > 90 || (d.kind === 'touch' && d.delta > 28 && velocity > 0.65)) && !sheet.locked) {
      el.style.setProperty('--sheet-drag', d.delta + 'px')
      void requestCloseSheet(sheet.id, 'gesture').then(closed => { if (!closed && el.isConnected) el.style.transform = '' })
    } else el.style.transform = ''
    d.startY = null
  }
  // Mouse drag (desktop testing / trackpads): same swipe-to-dismiss behaviour.
  const onMouseDown = e => {
    if (e.button !== 0) return
    if (!e.target.closest?.('.grab,h3,[data-sheet-drag]') || e.target.closest?.('[data-nodrag],button,input,textarea,select,a')) {
      drag.current = { startY: null, delta: 0, startedAt: 0, kind: null }
      return
    }
    const el = ref.current
    drag.current = { startY: el.scrollTop <= 0 ? e.clientY : null, delta: 0, startedAt: Date.now(), kind: 'mouse' }
  }
  const onMouseMove = e => {
    const el = ref.current, d = drag.current
    if (d.startY === null) return
    d.delta = e.clientY - d.startY
    if (d.delta > 0 && el.scrollTop <= 0) {
      e.preventDefault()
      el.style.transition = 'none'
      el.style.transform = dragTransform(d.delta)
    } else d.delta = 0
  }
  const onMouseUp = () => onTouchEnd()
  const onKeyDown = e => {
    if (e.key !== 'Tab') return
    const surface = ref.current
    const focusable = [...surface.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.closest('[aria-hidden="true"]'))
    if (!focusable.length) { e.preventDefault(); return }
    const first = focusable[0], last = focusable[focusable.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === surface)) {
      e.preventDefault(); last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus()
    }
  }

  const dragHandlers = useRef({ onTouchMove, onMouseUp })
  dragHandlers.current = { onTouchMove, onMouseUp }

  // non-passive touchmove so preventDefault works (bottom sheets only; centered dialogs have no ref)
  useEffect(() => {
    const el = ref.current
    if (!el || sheet.kind === 'center') return
    const touchMove = event => dragHandlers.current.onTouchMove(event)
    const mouseUp = () => dragHandlers.current.onMouseUp()
    el.addEventListener('touchmove', touchMove, { passive: false })
    window.addEventListener('mouseup', mouseUp)
    return () => {
      el.removeEventListener('touchmove', touchMove)
      window.removeEventListener('mouseup', mouseUp)
    }
  }, [sheet.kind])

  useEffect(() => {
    if (!exiting) ref.current?.focus?.({ preventScroll: true })
  }, [exiting])

  const complete = () => requestCloseSheet(sheet.id, 'complete')
  const closeButton = !sheet.locked && !sheet.className?.includes('share-sheet-modal') && <button type="button" className="modal-explicit-close iconbtn" aria-label={t('Close')} onClick={() => { void requestCloseSheet(sheet.id, 'button') }}><Icon name="xmark" /></button>
  if (sheet.kind === 'center') {
    return (
      <div ref={layerRef} className={'modal-layer' + (exiting ? ' is-closing' : '')}>
        <div className="mback" onClick={() => { if (!sheet.locked) void requestCloseSheet(sheet.id, 'backdrop') }} />
        <div className="center" ref={ref} role="dialog" aria-modal="true" aria-label={sheet.title || undefined} tabIndex={-1} onKeyDown={onKeyDown}>{closeButton}{sheet.render(complete, { id: sheet.id, exiting })}</div>
      </div>
    )
  }
  return (
    <div ref={layerRef} className={'modal-layer' + (exiting ? ' is-closing' : '')}>
      <div className="mback" onClick={() => { if (!sheet.locked) void requestCloseSheet(sheet.id, 'backdrop') }} />
      <div className={'sheet ' + (sheet.className || '')} ref={ref} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
        role="dialog" aria-modal="true" aria-label={sheet.title || undefined} tabIndex={-1} onKeyDown={onKeyDown}>
        <div className="grab" />
        {closeButton}
        {sheet.render(complete, { id: sheet.id, exiting })}
      </div>
    </div>
  )
}

export default function Modals() {
  const sheets = useUI(s => s.sheets)
  const renderedSheets = useSheetPresence(sheets)
  const requestCloseSheet = useUI(s => s.requestCloseSheet)
  const prevLen = useRef(0)
  const suppressPop = useRef(false)
  const pushedEntries = useRef(0)
  const sheetEntries = useRef([])

  // Every opened sheet gets a history entry so Android back dismisses it instead of
  // leaving the page (issue #63). Keep the pushed-entry count and each active sheet's
  // live-entry status explicit: sheet count cannot tell whether popstate already spent
  // an entry (especially for a locked sheet) or whether several sheets opened at once.
  useEffect(() => {
    const prev = prevLen.current
    prevLen.current = sheets.length
    if (sheets.length > prev) {
      for (let i = prev; i < sheets.length; i++) {
        sheetEntries.current.push({ openedAt: location.href, live: true })
        history.pushState({ fitProPlayerSheet: true }, '')
        pushedEntries.current++
      }
    } else if (sheets.length < prev) {
      const closedEntries = sheetEntries.current.splice(sheets.length, prev - sheets.length)
      const rewind = closedEntries.filter(entry =>
        entry.live && !(typeof entry.openedAt === 'string' && location.href !== entry.openedAt)).length
      if (rewind > 0) {
        pushedEntries.current = Math.max(0, pushedEntries.current - rewind)
        suppressPop.current = true
        history.go(-rewind)
      }
      // Entries skipped because the app moved on remain in pushedEntries as deliberate
      // leaks until a later popstate consumes them with no corresponding active sheet.
    }
  }, [sheets.length])

  useEffect(() => {
    const onPop = () => {
      if (suppressPop.current) { suppressPop.current = false; return }
      if (pushedEntries.current <= 0) return
      pushedEntries.current--
      // The browser has already spent one pushed entry. Mark the latest live active
      // sheet entry spent even when the sheet is locked; with no active entry this is a
      // moved-on leak, which is still accounted for by the counter decrement above.
      for (let i = sheetEntries.current.length - 1; i >= 0; i--) {
        if (sheetEntries.current[i].live) {
          sheetEntries.current[i].live = false
          break
        }
      }
      const top = sheets[sheets.length - 1]
      if (top && !top.locked) {
        // Restore the consumed entry before a dirty guard can open a confirmation.
        // A veto retains it; an approved close rewinds it exactly once.
        if (top.beforeClose) {
          const entry = sheetEntries.current.at(-1)
          if (entry) { entry.live = true; history.pushState({ fitProPlayerSheet: true }, ''); pushedEntries.current++ }
        }
        void requestCloseSheet(top.id, 'back')
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [sheets, requestCloseSheet])

  useEffect(() => {
    if (!sheets.length || !window.visualViewport) return undefined
    const viewport = window.visualViewport
    const fit = () => {
      const root = document.documentElement.style
      root.setProperty('--sheet-viewport-height', `${viewport.height}px`)
      root.setProperty('--sheet-viewport-bottom', `${Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)}px`)
    }
    fit(); viewport.addEventListener('resize', fit); viewport.addEventListener('scroll', fit)
    return () => { viewport.removeEventListener('resize', fit); viewport.removeEventListener('scroll', fit); document.documentElement.style.removeProperty('--sheet-viewport-height'); document.documentElement.style.removeProperty('--sheet-viewport-bottom') }
  }, [sheets.length])

  // lock the page behind any open sheet (iOS-safe)
  useEffect(() => {
    if (!sheets.length) return
    const onKey = e => { if (e.key === 'Escape') { const top = useUI.getState().sheets[useUI.getState().sheets.length - 1]; if (top && !top.locked) void useUI.getState().requestCloseSheet(top.id, 'escape') } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sheets.length])
  useEffect(() => {
    if (!sheets.length) return
    const y = window.scrollY || 0
    const b = document.body.style
    b.position = 'fixed'; b.top = -y + 'px'; b.left = '0'; b.right = '0'; b.width = '100%'
    return () => {
      b.position = b.top = b.left = b.right = b.width = ''
      window.scrollTo(0, y)
    }
  }, [sheets.length])

  if (!renderedSheets.length) return null
  return (
    <div id="modal-root" className="open">
      {renderedSheets.map(s => <Sheet key={s.id} sheet={s} exiting={s.exiting} />)}
    </div>
  )
}
