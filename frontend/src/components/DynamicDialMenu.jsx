import { useEffect, useRef, useState } from 'react'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'
import './dynamic-dial-menu.css'

// Teste (branch menu-dinamico-teste): botão dinâmico central na página inicial
// do cliente logado, no mobile. Expansão somente para cima, em semicírculo
// acima do botão fixo embaixo no centro (ergonomia do polegar).
//
// Nível 1: destinos principais do menu inferior atual. Áreas com submenus
// internos reais abrem o nível 2 no próprio arco (centro mostra a área e é o
// botão Voltar); áreas sem submenu navegam direto; "Mais" fecha o dial e abre
// o painel lateral existente (decisão de quem chama, via onSelect).
//
// Interação: toque no botão abre/fecha; toque numa opção seleciona; arrastar
// o dedo sobre o arco destaca a opção e o centro mostra nome/contexto; soltar
// sobre uma opção seleciona. Tocar fora, no botão ou arrastar para baixo fecha.

const CX = 184
const CY = 184
const SINGLE = { out: 178, inn: 90 }
const OUTER = { out: 182, inn: 132.5 }
const INNER = { out: 131, inn: 84 }

const point = (radius, deg) => {
  const rad = (deg * Math.PI) / 180
  return [CX + radius * Math.cos(rad), CY - radius * Math.sin(rad)]
}

// Setor anular entre dois ângulos (graus, 180 = esquerda, 0 = direita).
function sectorPath(band, fromDeg, toDeg) {
  const [x1, y1] = point(band.out, fromDeg)
  const [x2, y2] = point(band.out, toDeg)
  const [x3, y3] = point(band.inn, toDeg)
  const [x4, y4] = point(band.inn, fromDeg)
  return `M ${x1} ${y1} A ${band.out} ${band.out} 0 0 1 ${x2} ${y2} L ${x3} ${y3} A ${band.inn} ${band.inn} 0 0 0 ${x4} ${y4} Z`
}

// Até 6 opções: um arco. Mais que isso: dois arcos concêntricos (externo com
// a primeira metade, interno com o restante), mantendo alvos tocáveis.
function layout(items) {
  if (items.length <= 7) {
    const step = 180 / items.length
    return items.map((item, index) => ({
      item, index, band: SINGLE, ring: 0, ringIndex: index, ringCount: items.length,
      from: 180 - step * index, to: 180 - step * (index + 1),
      angle: 180 - step * (index + 0.5), radius: (SINGLE.out + SINGLE.inn) / 2,
    }))
  }
  const outerCount = Math.ceil(items.length / 2)
  return items.map((item, index) => {
    const ring = index < outerCount ? 0 : 1
    const ringIndex = ring === 0 ? index : index - outerCount
    const ringCount = ring === 0 ? outerCount : items.length - outerCount
    const band = ring === 0 ? OUTER : INNER
    const step = 180 / ringCount
    return {
      item, index, band, ring, ringIndex, ringCount,
      from: 180 - step * ringIndex, to: 180 - step * (ringIndex + 1),
      angle: 180 - step * (ringIndex + 0.5), radius: (band.out + band.inn) / 2,
    }
  })
}

export default function DynamicDialMenu({ items, open, onOpenChange, centerRef }) {
  const [level, setLevel] = useState(null) // item do nível 1 com submenus
  const displayItems = level ? level.children : items
  // Sem destaque inicial: só o ícone aparece; o nome surge ao passar o mouse,
  // mover o dedo sobre a opção ou focar pelo teclado.
  const [highlight, setHighlight] = useState(null)
  const drag = useRef(null)
  const suppressClick = useRef({ until: 0, key: null })
  const wrapRef = useRef(null)
  const slots = layout(displayItems)
  const twoRings = displayItems.length > 7

  useEffect(() => { if (!open) setLevel(null) }, [open])
  useEffect(() => { setHighlight(null) }, [level, open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = event => {
      if (event.key !== 'Escape') return
      if (level) setLevel(null)
      else {
        onOpenChange(false)
        centerRef?.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, level, onOpenChange, centerRef])

  const slotAtPointer = event => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return null
    const cx = rect.left + rect.width / 2
    const cy = rect.bottom
    const dx = event.clientX - cx
    const dy = cy - event.clientY
    const dist = Math.hypot(dx, dy)
    const scale = rect.width / (CX * 2)
    if (dist < INNER.inn * 0.62 * scale) return { slot: null, dist, scale }
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI
    if (deg < 0) deg = dx >= 0 ? 0 : 180
    const ring = twoRings && dist < OUTER.inn * scale ? 1 : 0
    const ringSlots = slots.filter(slot => slot.ring === ring)
    const step = 180 / ringSlots.length
    const ringIndex = Math.min(ringSlots.length - 1, Math.max(0, Math.floor((180 - deg) / step)))
    return { slot: ringSlots[ringIndex], dist, scale }
  }

  const select = item => {
    if (item.children?.length) {
      setLevel(item)
      return
    }
    onOpenChange(false)
    item.onSelect()
  }

  const onPointerDown = event => {
    if (!open || event.isPrimary === false) return
    drag.current = { x: event.clientX, y: event.clientY, moved: false }
  }
  const onPointerMove = event => {
    if (!open) return
    if (!drag.current) {
      // Hover do mouse sobre o arco (inclusive entre os botões) revela o nome.
      if (event.pointerType === 'mouse') {
        const hit = slotAtPointer(event)
        setHighlight(hit?.slot ? hit.slot.index : null)
      }
      return
    }
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    if (!drag.current.moved && Math.hypot(dx, dy) < 10) return
    drag.current.moved = true
    const hit = slotAtPointer(event)
    if (hit?.slot) setHighlight(hit.slot.index)
  }
  const onPointerUp = event => {
    const origin = drag.current
    drag.current = null
    if (!open || !origin?.moved) return
    const dy = event.clientY - origin.y
    const hit = slotAtPointer(event)
    // Arrastar para baixo, de volta ao botão, fecha sem navegar.
    if (dy > 56 && (!hit?.slot || hit.dist < INNER.inn * hit.scale)) {
      suppressClick.current = { until: Date.now() + 350, key: null }
      onOpenChange(false)
      return
    }
    if (hit?.slot && hit.dist >= INNER.inn * 0.8 * hit.scale) {
      suppressClick.current = { until: Date.now() + 350, key: hit.slot.item.k }
      select(hit.slot.item)
      return
    }
    setHighlight(null)
  }
  const clickItem = item => {
    // Só ignora o clique sintético logo após soltar o arrasto sobre o mesmo item.
    if (Date.now() < suppressClick.current.until && suppressClick.current.key === item.k) return
    select(item)
  }

  const current = highlight == null ? null : displayItems[highlight]

  return <>
    {open && <button type="button" className="dial-backdrop" aria-label={t('Close more options')}
      onClick={() => onOpenChange(false)} />}
    <div ref={wrapRef} className={'dial-wrap' + (open ? ' is-open' : '') + (twoRings ? ' is-two-rings' : '')} data-count={displayItems.length}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerUp} onPointerCancel={() => { drag.current = null }}>
      <svg key={`arc-${level?.k || 'main'}`} className="dial-arc" viewBox={`0 0 ${CX * 2} ${CY}`} aria-hidden="true" focusable="false">
        {slots.map(slot => (
          <path key={slot.item.k} d={sectorPath(slot.band, slot.from - 0.35, slot.to + 0.35)}
            className={'dial-sector' + (slot.index === highlight ? ' is-highlight' : '') + (slot.item.active ? ' is-active' : '')} />
        ))}
      </svg>
      {level
        ? <button type="button" className="dial-center dial-center--back"
            aria-label={`${t('Back')}: ${level.label}`}
            onClick={() => { if (Date.now() >= suppressClick.current.until) setLevel(null) }}>
            <span className="dial-center-area">{level.label}</span>
            {current && <strong>{current.label}</strong>}
            <small><Icon name="chevronLeft" /> {t('Back')}</small>
          </button>
        : <div className="dial-center" aria-hidden="true">
            {current
              ? <><strong>{current.label}</strong><small>{current.sub}</small></>
              : <img className="dial-center-logo" src="/fpp-wordmark.svg" alt="" draggable="false" />}
          </div>}
      <nav key={`items-${level?.k || 'main'}`} className="dial-items" aria-label={level ? level.label : t('Main navigation')}
        aria-hidden={!open} inert={!open}>
        {slots.map(slot => {
          const [x, y] = point(slot.radius, slot.angle)
          const item = slot.item
          return <button key={item.k} type="button" data-dial-key={item.k}
            className={'dial-item' + (slot.ring === 1 ? ' is-inner' : '') + (slot.index === highlight ? ' is-highlight' : '') + (slots[highlight] && slot.ring === slots[highlight].ring && Math.abs(slot.ringIndex - slots[highlight].ringIndex) === 1 ? ' is-neighbor' : '') + (item.active ? ' is-active' : '')}
            style={{ '--dial-x': `${(x / (CX * 2)) * 100}%`, top: `${(y / CY) * 100}%`, '--dial-i': slot.index }}
            aria-label={item.children?.length ? `${item.label}: ${item.sub}` : item.label}
            aria-haspopup={item.children?.length ? 'menu' : undefined}
            aria-current={item.active ? 'page' : undefined}
            tabIndex={open ? undefined : -1}
            onMouseEnter={() => setHighlight(slot.index)}
            onMouseLeave={() => setHighlight(null)}
            onPointerEnter={() => setHighlight(slot.index)}
            onFocus={() => setHighlight(slot.index)}
            onBlur={() => setHighlight(null)}
            onClick={() => clickItem(item)}>
            <span className="dial-item-icon"><Icon name={item.icon} /></span>
            <span className="dial-item-label">{item.label}</span>
            {item.badge ? <span className="dial-item-badge">{item.badge}</span> : null}
          </button>
        })}
      </nav>
    </div>
    <button type="button" ref={centerRef} className={'dial-toggle' + (open ? ' is-open' : '')}
      aria-label={open ? t('Close more options') : t('Open more options')}
      aria-haspopup="menu" aria-expanded={open}
      onClick={() => onOpenChange(!open)}>
      <img className="dial-toggle-logo" src="/fpp-wordmark.svg" alt="" aria-hidden="true" draggable="false" />
    </button>
  </>
}
