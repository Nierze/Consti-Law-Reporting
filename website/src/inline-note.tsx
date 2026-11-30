import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { CaseRole } from './case-people'

export function InlineNote({ title, description, caseRole, children }: { title: string; description: string; caseRole?: CaseRole; children: ReactNode }) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const tooltip = useRef<HTMLSpanElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [open, setOpen] = useState(false)

  function position() {
    const anchor = trigger.current!
    const bubble = tooltip.current!
    const rects = anchor.getClientRects()
    const rect = anchor.getBoundingClientRect()
    const {clientWidth, clientHeight} = document.documentElement
    const edge = 12
    const gap = 6
    if (!rects.length || rect.bottom < 0 || rect.top > clientHeight) {
      bubble.hidePopover()
      return
    }
    const {width, height} = bubble.getBoundingClientRect()
    const left = Math.max(edge, Math.min(rect.left, clientWidth - width - edge))
    const below = rect.bottom + gap
    const above = rect.top - gap - height
    const top = below + height <= clientHeight - edge ? below : Math.max(edge, above)
    bubble.style.left = `${left}px`
    bubble.style.top = `${top}px`
  }

  function show() {
    clearTimeout(closeTimer.current)
    const bubble = tooltip.current!
    if (!bubble.matches(':popover-open')) bubble.showPopover()
    position()
  }

  function hide() {
    clearTimeout(closeTimer.current)
    tooltip.current?.hidePopover()
  }

  useEffect(() => {
    if (!open) return
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => {
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [open])
  useEffect(() => () => clearTimeout(closeTimer.current), [])

  return <span className="inline-note" data-case-role={caseRole} data-glossary-term={caseRole ? undefined : title}
    onPointerLeave={event => {
      if (event.pointerType !== 'touch' && !trigger.current?.matches(':focus-visible')) {
        clearTimeout(closeTimer.current)
        closeTimer.current = setTimeout(hide, 150)
      }
    }}>
    <button type="button" ref={trigger} className="inline-note-trigger" aria-describedby={id}
      onPointerEnter={event => { if (event.pointerType !== 'touch') show() }}
      onFocus={event => { if (event.currentTarget.matches(':focus-visible')) show() }}
      onBlur={event => { if (!event.currentTarget.matches(':hover')) hide() }}
      onClick={show}>{children}</button>
    <span ref={tooltip} id={id} className="inline-note-tooltip" role="tooltip" popover="auto"
      onToggle={event => setOpen(event.newState === 'open')}
      onPointerEnter={() => clearTimeout(closeTimer.current)}>
      <strong>{title}</strong>
      <span>{description}</span>
    </span>
  </span>
}
