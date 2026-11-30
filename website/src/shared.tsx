import { createContext, Fragment, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, BookOpen, CircleAlert, X } from 'lucide-react'
import { data, plain, slides, type Source } from './data'
import { InlineNote } from './inline-note'
import { casePeople } from './case-people'
import { glossaryTerms, lookupKey } from './glossary'

export type OpenCase = (id: number) => void
export type Jump = (id: string) => void
export const StudyGlossary = createContext(false)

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

export function Modal({ title, titleContent, onClose, children, variant = '' }: { title: string; titleContent?: ReactNode; onClose: () => void; children: ReactNode; variant?: string }) {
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
      if (event.key === 'Escape' && !event.currentTarget.querySelector(':popover-open')) { event.preventDefault(); event.stopPropagation(); onClose() }
    }}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="modal-inner">
      <header className="modal-head"><h2 id="dialog-title" aria-label={titleContent ? title : undefined}>{titleContent ?? title}</h2><button className="icon-button" aria-label="Close dialog" data-dialog-focus={titleContent ? '' : undefined} onClick={onClose}><X size={21}/></button></header>
      {children}
    </div>
  </dialog>
}

const caseAliases = data.cases.flatMap(item => item.title.split(/; | and (?=[A-Z])/).flatMap(full => {
  const first = full.match(/^(.+?) v\. (?:COMELEC|Executive Secretary|Medialdea|Cuenco|Lopez Vito|Bayron|Esguerra|Carbonell|Bangsamoro Transition Authority Parliament)/)?.[0]
  if (!first) return []
  const short = first.split(' v. ')[0]
  const year = item.id === 26 ? '2003' : item.id === 31 && short === 'Macalintal' ? '2023' : item.id === 16 ? '1994' : item.id === 19 ? '1993' : ''
  if (year) return [first + ' (' + year + ')', short + ' (' + year + ')', short + ' ' + year].map(label => ({ label, id: item.id }))
  const labels = item.id === 9 ? [first, short, 'Del Rosario v. COMELEC'] : [first, short]
  return labels.map(label => ({ label, id: item.id }))
}))
const escape = (term: string) => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const caseMap = new Map(caseAliases.map(({label, id}) => [label.toLowerCase(), id]))
const terms = new Set([...caseMap.keys(), 'garcia v. comelec', 'macalintal v. comelec'])
const studyTerms = new Set([...terms, ...glossaryTerms.keys()])
function textPattern(terms: Iterable<string>) {
  const alternatives = [...terms].sort((a, b) => b.length - a.length)
    .map(term => escape(term).replace(/'/g, "['’]").replace(/-/g, '[-‐‑–]')).join('|')
  return new RegExp(`(https?://[^\\s<>"|\\]]+|(?<![\\p{L}\\p{N}‐‑–-])(?:${alternatives})(?![\\p{L}\\p{N}‐‑–-]))`, 'giu')
}
const pattern = textPattern(terms)
const studyPattern = textPattern(studyTerms)
const casePatterns = new Map([...casePeople].map(([id, people]) => [id, textPattern(new Set([...studyTerms, ...people.names.keys()]))]))

export function Text({ text, onCase, caseId, context = '', glossary, highlights = [] }: { text: string; onCase?: OpenCase; caseId?: number; context?: string; glossary?: boolean; highlights?: string[] }) {
  const studyGlossary = useContext(StudyGlossary)
  const showGlossary = glossary ?? studyGlossary
  const people = caseId === undefined ? undefined : casePeople.get(caseId)
  const defaultPattern = showGlossary ? studyPattern : pattern
  const annotations = caseId === undefined ? defaultPattern : casePatterns.get(caseId) ?? defaultPattern
  const highlightSet = [...highlights].sort((a, b) => b.length - a.length)
  const highlightPattern = highlightSet.length ? new RegExp(highlightSet.map(escape).join('|'), 'g') : null
  function annotate(segment: string) {
    const ranges = highlightPattern ? [...segment.matchAll(highlightPattern)] : []
    function mark(value: string, start: number) {
      if (!ranges.length || !value) return value
      const end = start + value.length
      const marked: ReactNode[] = []
      let index = start
      for (const range of ranges) {
        const from = Math.max(range.index, start)
        const to = Math.min(range.index + range[0].length, end)
        if (from >= to) continue
        marked.push(segment.slice(index, from), <mark key={from}>{segment.slice(from, to)}</mark>)
        index = to
      }
      return marked.length ? [...marked, segment.slice(index, end)] : value
    }
    let offset = 0
    return segment.split(annotations).map((part, index) => {
      const start = offset
      offset += part.length
      if (/^https?:\/\//.test(part)) {
        const href = part.replace(/[).,;]+$/, '')
        return <Fragment key={index}><a href={href} target="_blank" rel="noreferrer">{href}</a>{part.slice(href.length)}</Fragment>
      }
      const lower = lookupKey(part)
      const person = people?.names.get(lower)
      if (person) return <InlineNote key={index} title={person.name} description={person.description} caseRole={person.role}>{mark(part, start)}</InlineNote>
      let id = caseMap.get(lower)
      if (lower === 'garcia v. comelec') id = context.startsWith('R') ? 19 : context.startsWith('I') ? 16 : undefined
      if (lower === 'macalintal v. comelec' && context === 'E8') id = 26
      if (onCase && id && id !== caseId) return <button className="inline-link" key={index} onClick={() => onCase(id!)}>{mark(part, start)}</button>
      const term = showGlossary ? glossaryTerms.get(lower) : undefined
      if (term) return <InlineNote key={index} title={term.term} description={term.definition}>{mark(part, start)}</InlineNote>
      if (people && index % 2) {
        let nameOffset = start
        return <Fragment key={index}>{part.split(people.pattern).map((name, position) => {
          const content = mark(name, nameOffset)
          nameOffset += name.length
          const person = people.names.get(lookupKey(name))
          return person ? <InlineNote key={position} title={person.name} description={person.description} caseRole={person.role}>{content}</InlineNote> : <Fragment key={position}>{content}</Fragment>
        })}</Fragment>
      }
      return <Fragment key={index}>{mark(part, start)}</Fragment>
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
