import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useDialogFocus } from '../lib/dialog-focus.js'
import { t } from '../lib/i18n.js'

export default function Dialog({ title, onClose, children = undefined, className = '', locked = false, beforeClose = undefined }) {
  const ref = useRef(null), titleId = useId(), closeRef = useRef(onClose), lockedRef = useRef(locked)
  const layerRef = useRef(null), guardRef = useRef(beforeClose), pending = useRef(null)
  guardRef.current = beforeClose
  const requestClose = reason => {
    if (lockedRef.current) return Promise.resolve(false)
    if (pending.current) return pending.current
    const operation = Promise.resolve().then(() => guardRef.current?.({ reason })).then(approved => {
      if (approved === false) return false
      closeRef.current?.(); return true
    }, () => false).finally(() => { pending.current = null })
    pending.current = operation
    return operation
  }
  const requestRef = useRef(requestClose); requestRef.current = requestClose
  closeRef.current = onClose
  lockedRef.current = locked
  useDialogFocus(ref, { onClose: () => requestRef.current('escape'), locked, titleId, layerRef })
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const openedAt = location.href
    let disposed = false, pushed = false
    // StrictMode's trial setup is cleaned up before this microtask. It must not
    // enqueue an asynchronous history.back that closes the real mounted dialog.
    queueMicrotask(() => {
      if (!disposed) { history.pushState({ ...history.state, fitProPlayerDialog: titleId }, ''); pushed = true }
    })
    let consumed = false
    const back = () => {
      consumed = true
      if (guardRef.current && !lockedRef.current) { history.pushState({ ...history.state, fitProPlayerDialog: titleId }, ''); consumed = false }
      void requestRef.current('back')
    }
    window.addEventListener('popstate', back)
    return () => {
      document.body.style.overflow = previous
      disposed = true
      window.removeEventListener('popstate', back)
      if (pushed && !consumed && location.href === openedAt && history.state?.fitProPlayerDialog === titleId) history.back()
    }
  }, [titleId])
  return createPortal(<div ref={layerRef} className="dialog-layer">
    <div className="dialog-backdrop" onClick={() => { if (!locked) void requestClose('backdrop') }} />
    <section ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className={`dialog-surface ${className}`}>
      <header className="dialog-header"><h2 id={titleId}>{title}</h2><button type="button" className="dialog-close" aria-label={t('Close')} disabled={locked} onClick={() => void requestClose('button')}>×</button></header>
      {children}
    </section>
  </div>, document.body)
}
