// Fit Pro Player control set.
//
// Every input in the app is built here rather than styled on top of a native
// widget. Native controls are the single loudest "unfinished" tell: a checkbox
// renders blue on iOS and grey on Android, a range slider paints its own white
// track that no theme reaches, and a <select> opens a system list that ignores
// dark mode entirely. Rebuilding them means one visual language and one focus
// treatment across every platform.
//
// Shared rules:
//   · every control is driven by (value, onChange) — no internal source of truth
//   · hit targets are ≥44px even when the painted control is smaller
//   · :active gives a scale/tint response so touch feels acknowledged
//   · focus-visible draws a ring; pointer interaction never does

import { useRef, useState, useSyncExternalStore, useEffect, useLayoutEffect, useCallback, forwardRef, useId, Children, cloneElement, isValidElement } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon.jsx'
import FppPerformanceButton from './FppPerformanceButton.jsx'
import { useFppActivation } from './useFppActivation.js'
import { t } from '../lib/i18n.js'

/* ============================ text ============================ */

// Numeric input accepting "," as decimal separator — iOS decimal keypads in many
// locales only offer a comma, and type="number" reports "" for it (value snaps to
// 0). Keeps a local string draft while focused so partial input like "33," survives.
// `nullable` is for fields where "nothing entered" and 0 mean different things (RIR: a
// logged 0 is a set taken to failure). Those clear back to null instead of snapping to 0.
export function NumberField({ value = undefined, onChange = undefined, decimal = true, nullable = false, className = '', ...rest }) {
  const [draft, setDraft] = useState(null)
  const committed = useRef(null)
  // null and undefined are the same "empty" here — a nullable field's key is dropped once cleared.
  if (draft !== null && (committed.current ?? null) !== (value ?? null) &&
    !(Number.isFinite(committed.current) && Number.isFinite(value) && Math.abs(committed.current - value) < 1e-8)) { setDraft(null); committed.current = null }
  const commit = raw => {
    let s = raw.replace(/,/g, '.').replace(/[^0-9.]/g, '')
    const i = s.indexOf('.')
    if (i !== -1) s = decimal ? s.slice(0, i + 1) + s.slice(i + 1).replace(/\./g, '') : s.slice(0, i)
    const n = s === '' || s === '.' ? (nullable ? null : 0) : Math.max(0, parseFloat(s))
    committed.current = n
    setDraft(s)
    onChange(n)
  }
  return (
    <input
      type="text"
      inputMode={decimal ? 'decimal' : 'numeric'}
      className={'num ' + className}
      value={draft ?? (value ?? '')}
      onFocus={e => e.target.select()}
      onChange={e => commit(e.target.value)}
      onBlur={() => { setDraft(null); committed.current = null }}
      {...rest}
    />
  )
}

// forwardRef so callers can focus it or read its value imperatively
export const TextField = forwardRef(/** @param {import('react').InputHTMLAttributes<HTMLInputElement>} props @param {import('react').ForwardedRef<HTMLInputElement>} ref */ function TextField({ className = '', ...rest }, ref) {
  return <input ref={ref} className={'field ' + className} {...rest} />
})

export function TextArea({ className = '', ...rest }) {
  return <textarea className={'field area ' + className} {...rest} />
}

export function SearchField({ value = undefined, onChange = undefined, onClear = undefined, ...rest }) {
  return (
    <div className="searchf">
      <Icon name="magnifier" className="lead" />
      <input type="search" className="field" value={value} onChange={onChange} aria-label={rest['aria-label'] || rest.placeholder} {...rest} />
      {!!value && (
        <button type="button" className="clear" onClick={onClear} aria-label={t('Clear')}>
          <Icon name="xmark" />
        </button>
      )}
    </div>
  )
}

/* ============================ switch ============================ */

export function Switch({ checked, onChange = undefined, disabled = undefined, ariaLabel = undefined, ...rest }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={!!checked}
      aria-label={ariaLabel || rest['aria-label']}
      {...rest}
      disabled={disabled}
      className={'sw fpp-quick-control' + (checked ? ' on' : '')}
      onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') event.currentTarget.dataset.input = 'keyboard'; rest.onKeyDown?.(event) }}
      onPointerDown={event => { event.currentTarget.dataset.input = 'pointer'; rest.onPointerDown?.(event) }}
      onClick={() => onChange(!checked)}
    >
      <span className="knob" />
    </button>
  )
}

/* ============================ segmented ============================ */

// options: [{ value, label, icon? }]  — the selected pill slides between cells.
export function Segmented({ options, value = undefined, onChange = undefined, className = '' }) {
  const i = Math.max(0, options.findIndex(o => o.value === value))
  return (
    <div className={'seg ' + className} style={{ '--n': options.length, '--i': i }}>
      <span className="seg-sel" aria-hidden="true" />
      {options.map(o => (
        <button
          type="button"
          key={o.value}
          className={o.value === value ? 'on' : ''}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.icon && <Icon name={o.icon} />}
          {o.label && <span>{o.label}</span>}
        </button>
      ))}
    </div>
  )
}

/* ============================ stepper ============================ */

export function Stepper({ value = undefined, step = 1, onChange = undefined, decimal = true, className = '', label = undefined, unit = undefined, ariaLabel = undefined }) {
  const name = ariaLabel || label || t('Value')
  const set = v => onChange(Math.max(0, Math.round((v || 0) * 100) / 100))
  const inner = (
    <div className={'stp ' + className}>
      <button type="button" onClick={() => set((+value || 0) - step)} aria-label={`${t('Decrease')} ${name}`}><Icon name="minus" /></button>
      <span className="val">
        <NumberField value={value} decimal={decimal} onChange={onChange} aria-label={unit ? `${name} (${unit})` : name} />
        {unit && <i>{unit}</i>}
      </span>
      <button type="button" onClick={() => set((+value || 0) + step)} aria-label={`${t('Increase')} ${name}`}><Icon name="plus" /></button>
    </div>
  )
  if (!label) return inner
  return <div className="stp-w"><span className="stp-l">{label}</span>{inner}</div>
}

/* ============================ slider ============================ */

// Pointer-driven so the fill, track and thumb are all ours — no ::-webkit-*
// pseudo-elements, which is the only way the control looks identical on every
// platform and can pick up the accent colour.
export function Slider({ value = undefined, min = 0, max = 100, step = 1, onChange = undefined, className = '', ariaLabel = undefined, ...rest }) {
  const ref = useRef(null)
  const [drag, setDrag] = useState(false)
  const [trackWidth, setTrackWidth] = useState(0)
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return undefined
    const measure = () => setTrackWidth(el.getBoundingClientRect().width)
    measure()
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(measure)
      observer.observe(el)
      return () => observer.disconnect()
    }
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const posToValue = useCallback(clientX => {
    const el = ref.current
    if (!el) return value
    const r = el.getBoundingClientRect()
    const f = Math.min(1, Math.max(0, (clientX - r.left) / r.width))
    const raw = min + f * (max - min)
    const snapped = Math.round(raw / step) * step
    // step can be fractional (0.1) — round away binary noise
    return Math.min(max, Math.max(min, Math.round(snapped * 1000) / 1000))
  }, [min, max, step, value])

  useEffect(() => {
    if (!drag) return
    const move = e => {
      e.preventDefault()
      onChange(posToValue(e.touches ? e.touches[0].clientX : e.clientX))
    }
    const up = () => setDrag(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [drag, onChange, posToValue])

  const key = e => {
    if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); onChange(e.key === 'Home' ? min : max); return }
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? step
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -step : 0
    if (!d) return
    e.preventDefault()
    onChange(Math.min(max, Math.max(min, Math.round((value + d) * 1000) / 1000)))
  }

  return (
    <div
      ref={ref}
      className={'sld' + (drag ? ' dragging' : '') + ' ' + className}
      style={{ '--sld-pct': pct / 100, '--sld-x': (trackWidth * pct / 100) + 'px' }}
      role="slider"
      tabIndex={0}
      aria-valuenow={value} aria-valuemin={min} aria-valuemax={max}
      aria-label={ariaLabel || rest['aria-label']}
      {...rest}
      data-nodrag                                  /* keeps the sheet from swipe-dismissing */
      onKeyDown={key}
      onPointerDown={e => { e.currentTarget.setPointerCapture?.(e.pointerId); setDrag(true); onChange(posToValue(e.clientX)) }}
    >
      <span className="sld-track"><span className="sld-fill" /></span>
      <span className="sld-knob" />
    </div>
  )
}

/* ============================ checkbox ============================ */

export function Check({ checked, onChange = undefined, className = '', size = undefined, playMode = false, disabled = false, ariaLabel = undefined, ariaDescribedBy = undefined, uncheckedIcon = undefined }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={!!checked}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      disabled={disabled}
      className={'chk fpp-quick-control' + (checked ? ' on' : '') + (playMode && !checked ? ' play-mode' : '') + ' ' + className}
      style={size ? { width: size, height: size } : null}
      onClick={() => onChange(!checked)}
      onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') event.currentTarget.dataset.input = 'keyboard' }}
      onPointerDown={event => { event.currentTarget.dataset.input = 'pointer' }}
    >
      {checked ? <Icon name="check" /> : uncheckedIcon ? <Icon name={uncheckedIcon} /> : null}
    </button>
  )
}

/* ============================ grouped list ============================ */

// The inset-grouped list is the app's main structural primitive: a titled
// section holding rows separated by hairlines that stop short of the leading
// edge, so the icon column reads as a continuous rail.
export function Section({ title, footer = undefined, children = undefined, className = '', collapsible = false, defaultOpen = true, id = undefined }) {
  const panelId = useId()
  const [open, setOpen] = useState(defaultOpen)
  const [rendered, setRendered] = useState(defaultOpen)
  const [expanded, setExpanded] = useState(defaultOpen)
  const closeTimer = useRef(null)
  const expandFrame = useRef(null)
  useEffect(()=>{if(defaultOpen){clearTimeout(closeTimer.current);setOpen(true);setRendered(true);setExpanded(true)}},[defaultOpen])
  useEffect(() => () => {
    clearTimeout(closeTimer.current)
    if (expandFrame.current != null) cancelAnimationFrame(expandFrame.current)
  }, [])
  const toggle = () => {
    if (open) {
      if (expandFrame.current != null) cancelAnimationFrame(expandFrame.current)
      setOpen(false)
      setExpanded(false)
      closeTimer.current = setTimeout(() => setRendered(false), window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:120)
      return
    }
    clearTimeout(closeTimer.current)
    setRendered(true)
    setExpanded(false)
    setOpen(true)
    // Render the collapsed grid first, then let CSS interpolate to its natural height.
    expandFrame.current = requestAnimationFrame(() => setExpanded(true))
  }
  const content = <><div className="sect-b">{children}</div>{footer && <p className="sect-f">{footer}</p>}</>
  return (
    <section id={id} className={'sect ' + className}>
      {title && (collapsible ? <button type="button" className={'sect-t sect-toggle' + (open ? ' open' : '')} aria-expanded={open} aria-controls={panelId} onClick={toggle}><span>{title}</span><Icon name={open ? 'minus' : 'plus'} /></button> : <h2 className="sect-t">{title}</h2>)}
      {!collapsible ? content : <div id={panelId} hidden={!rendered} inert={!open} aria-hidden={!open} className={'sect-motion' + (expanded ? ' open' : '')}>{rendered && <div className="sect-motion-inner">{content}</div>}</div>}
    </section>
  )
}

export function Row({ icon = undefined, iconTint = undefined, title, subtitle = undefined, value = undefined, accessory = 'none', onClick = undefined, danger = undefined, children = undefined, className = '', activation = 'animated', disabled = false, ...rest }) {
  const titleId = useId()
  const trigger = useFppActivation({ onActivate: onClick, disabled: disabled || !onClick, activation })
  const controls = Children.map(children, child => isValidElement(child) && (child.type === Switch || child.type === Slider || child.type === Stepper)
    ? cloneElement(child, { ariaLabel: child.props.ariaLabel || (typeof title === 'string' ? title : undefined), ...(!child.props.ariaLabel && typeof title !== 'string' ? { 'aria-labelledby': titleId } : {}) }) : child)
  const hasControls = Children.toArray(children).some(child => isValidElement(child) &&
    ([Switch, Slider, Stepper, Check, FppPerformanceButton].some(type=>type===child.type) ||
      (typeof child.type==='string'&&['button', 'input', 'textarea', 'select', 'a'].includes(child.type)) || (child.props&&typeof child.props==='object'&&'onClick' in child.props&&child.props.onClick)))
  const split = !!onClick && hasControls
  const Tag = onClick && !split ? 'button' : 'div'
  const copy = <>
      {icon && <span className="lrow-i" style={iconTint ? { '--tint': iconTint } : null}><Icon name={icon} /></span>}
      {title && <span className="lrow-m">
        <span className="lrow-t" id={titleId}>{title}</span>
        {subtitle && <span className="lrow-s">{subtitle}</span>}
      </span>}
      {!split && controls}
      {value != null && <span className="lrow-v">{value}</span>}
      {accessory === 'chevron' && <Icon name="chevronRight" className="lrow-c" />}
      {accessory === 'check' && <Icon name="check" className="lrow-k" />}
  </>
  return <Tag {...rest} {...(onClick && !split ? { type: 'button', disabled, 'aria-busy': rest['aria-busy'] || undefined } : {})}
    className={'lrow' + (onClick && !split ? ' tap fpp-action-trigger' : '') + (danger ? ' danger' : '') + ' ' + className}
    onClick={onClick && !split ? trigger.run : undefined}>
    {split ? <><button type="button" className="lrow-trigger" disabled={disabled} aria-labelledby={titleId} onClick={trigger.run}>{copy}</button>{controls}</> : copy}
  </Tag>
}

/* ============================ picker ============================ */

// Replaces <select>. A native select opens a system list that ignores the app's
// theme entirely — on dark mode it flashes a white sheet — and can't show more
// than a bare label per option. This opens our own sheet with a checkmark on the
// current value, which is also how iOS itself handles a long option list.
export function SelectRow({ icon = undefined, iconTint = undefined, title, value = undefined, options, onChange = undefined, sheetTitle = undefined }) {
  const cur = options.find(o => o.value === value)
  const open = () => {
    const { openSheet } = require_ui()
    const h = openSheet(close => (
      <>
        <h3>{sheetTitle || title}</h3>
        <div className="sect-b">
          {options.map(o => (
            <button type="button" key={o.value} className="lrow tap" aria-pressed={o.value === value} onClick={() => { close(); onChange(o.value) }}>
              <span className="lrow-m"><span className="lrow-t">{o.label}</span>
                {o.subtitle && <span className="lrow-s">{o.subtitle}</span>}</span>
              {o.value === value && <Icon name="check" className="lrow-k" />}
            </button>
          ))}
        </div>
        <div style={{ height: 8 }} />
      </>
    ))
    return h
  }
  return (
    <Row icon={icon} iconTint={iconTint} title={title} value={cur ? cur.label : value} accessory="chevron" onClick={open} className={!title ? 'lrow-value-only' : ''} />
  )
}

// Late import keeps this module free of a cycle at load time (useUI pulls in the
// store, which pulls in helpers that import controls).
const subscribeWithoutStore=()=>()=>{}
let _ui = null
export function bindUI(store) { _ui = store }
function require_ui() {
  if (!_ui) throw new Error('ui store not bound — call bindUI(useUI) once at boot')
  return _ui.getState()
}

/* ============================ action groups ============================ */

/** Groups actions without modifying the existing animated Button behavior. */
export function ActionGroup({ children = undefined, layout = 'wrap', className = '', ...rest }) {
  return <div {...rest} className={`fpp-action-group ${className}`.trim()} data-layout={layout}>{children}</div>
}

/* ============================ buttons ============================ */

/** One actions list: sheet on touch layouts, anchored keyboard menu on desktop. */
export function ActionMenu({ label = t('Mais opções'), items }) {
  const trigger = useRef(null), menu = useRef(null)
  const [anchor, setAnchor] = useState(null)
  const [mobileId,setMobileId]=useState(null)
  const mobileOpen=useSyncExternalStore(_ui?.subscribe||subscribeWithoutStore,()=>Boolean(mobileId&&require_ui().sheets.some(sheet=>sheet.id===mobileId)),()=>false)
  const id = useId()
  const close = useCallback(() => { setAnchor(null); trigger.current?.focus() }, [])
  useEffect(() => {
    if (!anchor) return undefined
    menu.current?.querySelector('button:not(:disabled)')?.focus()
    const outside = event => {
      if (!menu.current?.contains(event.target) && !trigger.current?.contains(event.target)) close()
    }
    const resize = () => close()
    document.addEventListener('pointerdown', outside)
    window.addEventListener('resize', resize)
    return () => { document.removeEventListener('pointerdown', outside); window.removeEventListener('resize', resize) }
  }, [anchor, close])
  const list = (dismiss, desktop = false) => items.map(item => <FppPerformanceButton key={item.id}
    role={desktop ? 'menuitem' : undefined} variant={item.danger ? 'danger' : 'ghost'} icon={item.icon}
    disabled={item.disabled} className="fpp-menu-item" onAction={async event => {
      const result = await item.onSelect(event)
      if (result !== false) dismiss()
      return result
    }}>{item.label}</FppPerformanceButton>)
  const open = () => {
    if (window.matchMedia('(max-width:767px)').matches) {
      const sheet=require_ui().openSheet(dismiss => <><h3>{label}</h3><div className="fpp-menu-list">{list(dismiss)}</div></>, { title: label })
      setMobileId(sheet.id)
    } else {
      const box = trigger.current.getBoundingClientRect()
      setAnchor({ left: Math.max(8, Math.min(box.right - 256, window.innerWidth - 264)), top: Math.min(box.bottom + 8, window.innerHeight - 72) })
    }
  }
  const keys = event => {
    const buttons = [...menu.current.querySelectorAll('button:not(:disabled)')]
    const current = buttons.indexOf(document.activeElement)
    if (event.key === 'Escape' || event.key === 'Tab') { close(); if (event.key === 'Escape') event.preventDefault(); return }
    let index
    if (event.key === 'ArrowDown') index = (current + 1) % buttons.length
    if (event.key === 'ArrowUp') index = (current - 1 + buttons.length) % buttons.length
    if (event.key === 'Home') index = 0
    if (event.key === 'End') index = buttons.length - 1
    if (index !== undefined) { event.preventDefault(); buttons[index]?.focus() }
  }
  return <>
    <FppPerformanceButton ref={trigger} appearance="custom" className="iconbtn" aria-label={label}
      aria-haspopup="menu" aria-expanded={!!anchor||mobileOpen} aria-controls={anchor ? id : undefined} onClick={open}><Icon name="more" /></FppPerformanceButton>
    {anchor && createPortal(<div ref={menu} id={id} role="menu" aria-label={label} className="fpp-menu-list fpp-context-menu"
      style={{ left: anchor.left, top: anchor.top, maxHeight: Math.max(44, window.innerHeight - anchor.top - 8) }} onKeyDown={keys}>{list(close, true)}</div>, document.body)}
  </>
}

export const Button = FppPerformanceButton
export { FppPerformanceButton }
