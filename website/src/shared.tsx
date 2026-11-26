import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, BookOpen, CircleAlert, X } from 'lucide-react'
import { data, plain, slides, type Source } from './data'

export type OpenCase = (id: number) => void
export type Jump = (id: string) => void

export function useStored<T,>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { return JSON.parse(localStorage.getItem('constituent-' + key) ?? 'null') ?? initial }
    catch { return initial }
  })
  useEffect(() => {
    try { localStorage.setItem('constituent-' + key, JSON.stringify(value)) }
    catch { /* The current session remains usable when storage is unavailable. */ }
  }, [key, value])
  return [value, setValue] as const
}

export function Badges({ values }: { values: string[] }) {
  return <span className="badge-group">{values.map(value => <span key={value} className={`badge ${value.includes('UNVERIFIED') ? 'unverified' : ''}`}>{value}</span>)}</span>
}

export function Modal({ title, onClose, children, variant = '' }: { title: string; onClose: () => void; children: ReactNode; variant?: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    const previous = document.activeElement
    element.showModal()
    element.querySelector<HTMLElement>('[data-dialog-focus]')?.focus()
    return () => {
      element.close()
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
    }
  }, [])
  return <dialog ref={dialog} className={`modal ${variant}`} aria-labelledby="dialog-title"
    onKeyDownCapture={event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); onClose() }
    }}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="modal-inner">
      <header className="modal-head"><h2 id="dialog-title">{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={21}/></button></header>
      {children}
    </div>
  </dialog>
}

const caseAliases = data.cases.flatMap(item => item.title.split(/; | and (?=[A-Z])/).flatMap(full => {
  const first = full.match(/^(.+?) v\. (?:COMELEC|Executive Secretary|Medialdea|Cuenco|Lopez Vito|Bayron|Esguerra|Bangsamoro Transition Authority Parliament)/)?.[0]
  if (!first) return []
  const short = first.split(' v. ')[0]
  const year = item.id === 26 ? '2003' : item.id === 31 && short === 'Macalintal' ? '2023' : item.id === 16 ? '1994' : item.id === 19 ? '1993' : ''
  if (year) return [first + ' (' + year + ')', short + ' (' + year + ')', short + ' ' + year].map(label => ({ label, id: item.id }))
  return [first, short].map(label => ({ label, id: item.id }))
}))
const escape = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const caseMap = new Map(caseAliases.map(({label, id}) => [label.toLowerCase(), id]))
const termMap = new Map(data.glossary.map(entry => [entry.term.toLowerCase(), entry]))
const termPattern = [...new Set([...caseAliases.map(entry => entry.label), 'Garcia v. COMELEC', 'Macalintal v. COMELEC', ...data.glossary.map(entry => entry.term)])]
  .sort((a, b) => b.length - a.length).map(escape).join('|')
const pattern = new RegExp(`(https?://[^\\s<>"|\\]]+|(?<![\\p{L}\\p{N}-])(?:${termPattern})(?![\\p{L}\\p{N}-]))`, 'giu')

export function Text({ text, onCase, context = '', glossary = false, highlights = [] }: { text: string; onCase?: OpenCase; context?: string; glossary?: boolean; highlights?: string[] }) {
  const seen = new Set<string>()
  const highlightSet = [...highlights].sort((a, b) => b.length - a.length)
  const highlightPattern = highlightSet.length ? new RegExp('(' + highlightSet.map(escape).join('|') + ')', 'g') : null
  const mark = (value: string) => highlightPattern && value.split(highlightPattern).some(part => highlightSet.includes(part))
    ? value.split(highlightPattern).map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part)
    : value
  function annotate(segment: string) {
    return segment.split(pattern).map((part, index) => {
      if (/^https?:\/\//.test(part)) {
        const href = part.replace(/[).,;]+$/, '')
        return <Fragment key={index}><a href={href} target="_blank" rel="noreferrer">{href}</a>{part.slice(href.length)}</Fragment>
      }
      const lower = part.toLowerCase()
      let id = caseMap.get(lower)
      if (lower === 'garcia v. comelec') id = context.startsWith('R') ? 19 : context.startsWith('I') ? 16 : undefined
      if (lower === 'macalintal v. comelec' && context === 'E8') id = 26
      if (onCase && id) return <button className="inline-link" key={index} onClick={() => onCase(id!)}>{mark(part)}</button>
      const term = termMap.get(lower)
      if (glossary && term && !seen.has(lower)) {
        seen.add(lower)
        return <span key={index} className="definition" tabIndex={0} aria-label={`${part}. ${term.definition}`}>{mark(part)}<span className="tooltip" aria-hidden="true">{term.definition}</span></span>
      }
      return <Fragment key={index}>{mark(part)}</Fragment>
    })
  }
  return <>{text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\(https?:\/\/[^)]+\))/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{annotate(part.slice(2, -2))}</strong>
    if (part.startsWith('*') && part.endsWith('*')) return <em key={index}>{annotate(part.slice(1, -1))}</em>
    const link = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/)
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a>
    return <Fragment key={index}>{annotate(part)}</Fragment>
  })}</>
}

export function SourceRow({ source, onCase }: { source: Source; onCase?: OpenCase }) {
  return <details className="source-row">
    <summary><span>{source.title}</span><Badges values={source.badges}/></summary>
    <dl>{source.cells.slice(1).map((cell, index) => cell && <Fragment key={index}><dt>{source.head[index + 1]}</dt><dd><Text text={cell} onCase={onCase}/></dd></Fragment>)}</dl>
  </details>
}

export function Correction({ item, jump, onCase, compact = false }: { item: typeof data.corrections[number]; jump?: Jump; onCase?: OpenCase; compact?: boolean }) {
  if (compact) return <aside className="correction compact"><div className="eyebrow"><CircleAlert size={15}/> Watch out</div><p>{item.brief}</p></aside>
  const heading = item.text.match(/^\*\*(.+?)\*\*/)
  return <aside className="correction">
    <div className="eyebrow"><CircleAlert size={15}/> Watch out</div>
    {heading && <strong>{plain(heading[1])}</strong>}
    {<p><Text text={heading ? item.text.slice(heading[0].length).trim() : item.text} onCase={onCase}/></p>}
    {!!jump && <div className="row-wrap">{item.slideIds.map(id => <button key={id} className="small-button" onClick={() => jump(id)} aria-label={`Read ${id}: ${slides[id].title}`}>{id}<BookOpen size={13}/></button>)}</div>}
  </aside>
}

export function References({ ids, jump }: { ids: string[]; jump: Jump }) {
  return <div className="row-wrap refs">{ids.map(id => <button key={id} className="small-button" onClick={() => jump(id)}>{id} · {slides[id].title}<ArrowUpRight size={13}/></button>)}</div>
}
