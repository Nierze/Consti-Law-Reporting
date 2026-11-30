import { Fragment, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react'
import Fuse from 'fuse.js'
import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BookOpen, ChevronRight, FileText, Highlighter, Printer, Search, Scale } from 'lucide-react'
import { data, isQuote, plain, sectionLabel, slides, syllabus, type Case, type Slide } from './data'
import { Badges, Correction, References, SourceRow, Text, useStored, type Jump, type OpenCase } from './shared'
import { TeachingVisual } from './presentation'
import { Practice } from './practice'
import { DoctrineSequence } from './visuals'
import { caseRoles } from './case-people'

export const studyTabs = ['Guides', 'Chapters', 'Cases', 'Timeline', 'Compare', 'Practice', 'Mistakes', 'Sources', 'Saved'] as const
export type StudyTab = typeof studyTabs[number]
export type Personal = Record<string, { booked?: boolean; note?: string; highlights?: string[] }>
type SetPersonal = Dispatch<SetStateAction<Personal>>
type SearchEntry = { kind: StudyTab; id: string; title: string; text: string; meta?: string }

const searchIndex: SearchEntry[] = [
  ...data.guides.flatMap(guide => guide.sections.map(section => ({kind: 'Guides' as const, id: section.id, title: section.heading, text: section.body, meta: guide.title}))),
  ...data.guides.map(guide => ({kind: 'Guides' as const, id: guide.id, title: guide.title, text: guide.questions.map(item => item.prompt + ' ' + item.answer).join(' ')})),
  ...data.slides.map(slide => ({kind: 'Chapters' as const, id: slide.id, title: slide.title, text: [slide.key, slide.explanation, slide.quote, slide.citation, slide.status].join(' '), meta: slide.syllabus })),
  ...data.cases.map(item => ({kind: 'Cases' as const, id: String(item.id), title: item.title, text: item.fields.map(field => field.text).join(' '), meta: 'Case digest'})),
  ...data.timeline.flatMap(era => era.events.map((event, index) => ({kind: 'Timeline' as const, id: `event-${era.id}-${index}`, title: event.event, text: [event.meaning, event.source, event.status].join(' '), meta: event.date}))),
  ...data.tables.map(item => ({kind: 'Compare' as const, id: 'table-' + item.id, title: item.title, text: item.body})),
  ...data.diagrams.map(item => ({kind: 'Compare' as const, id: 'diagram-' + item.id, title: item.title, text: item.body})),
  ...data.quiz.map(item => ({kind: 'Practice' as const, id: item.id, title: item.question, text: item.explanation, meta: 'Quiz'})),
  ...data.cards.map(item => ({kind: 'Practice' as const, id: item.id, title: item.front, text: item.back, meta: 'Flashcard'})),
  ...data.scenarios.map(item => ({kind: 'Practice' as const, id: item.id, title: item.title, text: item.prompt + ' ' + item.analysis, meta: 'Scenario'})),
  ...data.corrections.map(item => ({kind: 'Mistakes' as const, id: 'correction-' + item.id, title: plain(item.text.match(/^\*\*(.+?)\*\*/)?.[1] ?? item.text.split(/[.;] /)[0]), text: item.text})),
  ...data.sources.map(item => ({kind: 'Sources' as const, id: 'source-' + item.id, title: item.title, text: item.cells.join(' '), meta: item.status})),
  ...data.glossary.map((entry, index) => ({kind: 'Sources' as const, id: 'term-' + index, title: entry.term, text: entry.definition, meta: 'Glossary'})),
  ...data.documents.map(doc => ({kind: 'Sources' as const, id: doc.id, title: doc.title, text: doc.text})),
]
const fuse = new Fuse(searchIndex, { keys: [{name: 'title', weight: 3}, 'text', 'meta', 'id'], threshold: 0.32, ignoreLocation: true })

export function SearchPanel({ select }: { select: (entry: SearchEntry) => void }) {
  const [query, setQuery] = useState('')
  const [scope, setScope] = useState('')
  const results = useMemo(() => {
    if (!query.trim()) return []
    const normalized = query.trim().toLowerCase()
    const exact = searchIndex.filter(item => (item.title + ' ' + item.text + ' ' + item.id).toLowerCase().includes(normalized))
    const matches = fuse.search(query.trim()).map(result => result.item)
    return [...new Set([...exact.filter(entry => entry.title.toLowerCase().includes(normalized) || entry.id.toLowerCase() === normalized), ...matches, ...exact])].filter(entry => !scope || entry.kind === scope)
  }, [query, scope])
  return <div className="search-panel">
    <label className="search-input"><Search size={20}/><input data-dialog-focus type="search" placeholder="Search a case, term, quote, or slide ID…" aria-label="Search content" value={query} onChange={event => setQuery(event.target.value)}/></label>
    <label className="filter-label">Search in<select value={scope} onChange={event => setScope(event.target.value)}><option value="">Everything</option>{studyTabs.filter(tab => tab !== 'Saved').map(tab => <option key={tab}>{tab}</option>)}</select></label>
    <p role="status">{query ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Try “full text”, “Santiago”, or “R8”.'}</p>
    <div className="search-results">{results.map(entry => <button key={entry.kind + entry.id} onClick={() => select(entry)}><span className="eyebrow">{entry.kind} {entry.meta && '· ' + entry.meta}</span><strong>{entry.title}</strong><ChevronRight size={17}/></button>)}</div>
  </div>
}

function Document({ text, onCase }: { text: string; onCase: OpenCase }) {
  const blocks = text.split(/\n\n+/)
  return <div className="document-text">{blocks.map((block, index) => {
    if (block.startsWith('## ')) return <h4 key={index}><Text text={block.slice(3)} onCase={onCase}/></h4>
    if (block.startsWith('# ')) return <h3 key={index}><Text text={block.slice(2)} onCase={onCase}/></h3>
    if (block.startsWith('---') && block.length === 3) return <hr key={index}/>
    if (block.startsWith('|')) {
      const [head, , ...rows] = block.split('\n').map(row => row.trim().slice(1, -1).split('|').map(cell => cell.trim()))
      return <TableGrid key={index} head={head} rows={rows} onCase={onCase}/>
    }
    return <p key={index}><Text text={block} onCase={onCase}/></p>
  })}</div>
}

function MarkedQuote({ text, highlights }: { text: string; highlights: string[] }) {
  const ranges = highlights.filter(value => value && text.includes(value)).sort((a, b) => b.length - a.length)
  if (!ranges.length) return <>{text}</>
  const regex = new RegExp('(' + ranges.map(value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g')
  return <>{text.split(regex).map((part, index) => index % 2 ? <mark key={index}>{part}</mark> : part)}</>
}

function ReadingBlock({ slide, personal, setPersonal, openSource, onCase, jump }: {
  slide: Slide; personal: Personal; setPersonal: SetPersonal; openSource: (slide: Slide) => void; onCase: OpenCase; jump: Jump;
}) {
  const info = personal[slide.id] ?? {}
  const update = (changes: Personal[string]) => setPersonal(previous => ({ ...previous, [slide.id]: { ...previous[slide.id], ...changes } }))
  const block = useRef<HTMLElement>(null)
  const [feedback, setFeedback] = useState('')
  const [manual, setManual] = useState('')
  function addHighlight(text: string) {
    if (!text || ![slide.title, slide.key, slide.explanation, slide.quote].some(field => plain(field).includes(text))) {
      setFeedback('Select a passage in this card or enter its exact wording.')
      return
    }
    update({ highlights: [...new Set([...(info.highlights ?? []), text])] })
    setFeedback('Highlight saved.')
  }
  function saveSelection() {
    const selection = window.getSelection()
    if (selection?.anchorNode && block.current?.contains(selection.anchorNode) && selection.focusNode && block.current.contains(selection.focusNode)) addHighlight(selection.toString().trim())
    else setFeedback('Select a passage in this card or use the highlight field in Personal notes.')
  }
  const quote = isQuote(slide.quote)
  return <article id={'study-' + slide.id} className="reading-card" ref={block}>
    <div className="reading-meta">
      <div className="row-wrap"><span className="eyebrow">{slide.id} · {slide.syllabus}</span><Badges values={slide.badges}/>{slide.correctionIds.length > 0 && <span className="badge corrected">Corrected</span>}</div>
      <div className="row-wrap reading-tools"><button className="icon-button" title="Bookmark" aria-label={`Bookmark ${slide.id}`} aria-pressed={Boolean(info.booked)} onClick={() => update({booked: !info.booked})}><Bookmark size={18} fill={info.booked ? 'currentColor' : 'none'}/></button><button className="icon-button" title="Save selected highlight" aria-label={`Highlight selection in ${slide.id}`} onPointerDown={event => event.preventDefault()} onClick={saveSelection}><Highlighter size={18}/></button></div>
    </div>
    <h3><Text text={slide.title} onCase={onCase} context={slide.id} highlights={info.highlights}/></h3>
    <p className="reading-key"><Text text={slide.key} onCase={onCase} context={slide.id} glossary highlights={info.highlights}/></p>
    <p className="preline"><Text text={slide.explanation} onCase={onCase} context={slide.id} glossary highlights={info.highlights}/></p>
    {slide.recent && <aside className="as-of"><strong>As of {data.asOf}</strong><p>{data.caveat}</p></aside>}
    {slide.correctionIds.length > 0 && <div className="correction-stack">{data.corrections.filter(item => slide.correctionIds.includes(item.id)).map(item => <Correction key={item.id} item={item} onCase={onCase} jump={slide.id === 'C2' ? jump : undefined}/>)}</div>}
    <TeachingVisual slide={slide} jump={jump} study/>
    {quote ? <blockquote className="verbatim"><span className="eyebrow">Verbatim quote / provision</span><div><MarkedQuote text={slide.quote} highlights={info.highlights ?? []}/></div></blockquote> : <p className="muted quote-none">Quote / provision · {slide.quote}</p>}
    <div className="reading-citation"><span className="eyebrow">Citation</span><p><Text text={slide.citation} onCase={onCase} context={slide.id}/></p><p className="muted"><strong>Verification.</strong> <Text text={slide.status}/></p><button className="small-button" onClick={() => openSource(slide)}><BookOpen size={16}/> Sources</button></div>
    <p className="feedback" role="status">{feedback}</p>
    <details className="personal-notes">
      <summary>Personal notes{info.note ? ' · Saved' : ''}</summary>
      <label>Note for {slide.id}<textarea rows={3} value={info.note ?? ''} onChange={event => update({note: event.target.value})}/></label>
      <form onSubmit={event => { event.preventDefault(); addHighlight(manual.trim()); setManual('') }}><label>Highlight exact text<input value={manual} onChange={event => setManual(event.target.value)}/></label><button className="small-button" type="submit">Save highlight</button></form>
      {info.highlights?.map(text => <div className="saved-highlight" key={text}><mark>{text}</mark><button className="small-button" aria-label={`Remove highlight: ${text}`} onClick={() => update({highlights: info.highlights!.filter(item => item !== text)})}>Remove</button></div>)}
    </details>
  </article>
}

function CaseLibrary({ onCase }: { onCase: OpenCase }) {
  return <>
    <div className="case-name-key">
      <p>Hover, focus, or tap a name to see their role in the case.</p>
      <ul aria-label="Case name colors">{Object.entries(caseRoles).map(([role, label]) => <li key={role} data-case-role={role}>{label}</li>)}</ul>
    </div>
    <div className="case-grid">{data.cases.map(item => <CaseCard key={item.id} item={item} onCase={onCase}/>)}</div>
  </>
}

function CaseCard({ item, onCase }: { item: Case; onCase: OpenCase }) {
  const [flip, setFlip] = useState(false)
  const essentials = item.fields.filter(field => /^(facts|issues?|ruling|doctrine)/i.test(field.label))
  return <article className="case-card" id={'case-' + item.id}><div className="case-face" key={String(flip)}>
    <span className="eyebrow"><Scale size={15}/> CASE {String(item.id).padStart(2, '0')}</span>
    <h3><Text text={item.title} caseId={item.id}/></h3>
    {flip ? <dl className="case-preview">{(essentials.length ? essentials : item.fields).map(field => <Fragment key={field.label}><dt><Text text={field.label} caseId={item.id}/></dt><dd><Text text={field.text} caseId={item.id}/></dd></Fragment>)}</dl> : <><p><Text text={item.fields.find(field => field.label.startsWith('G.R.'))?.text ?? item.status} caseId={item.id}/></p><Badges values={item.badges}/></>}
  </div><div className="row-wrap"><button className="small-button" aria-pressed={flip} onClick={() => setFlip(!flip)}>{flip ? 'Show case name' : 'Flip for case brief'}</button><button className="inline-link" onClick={() => onCase(item.id)}>Full digest<ArrowUpRight size={15}/></button></div></article>
}

export function CaseDetail({ item, onCase, showNames }: { item: Case; onCase: OpenCase; showNames: boolean }) {
  const caseId = showNames ? item.id : undefined
  return <div className="case-detail"><Badges values={item.badges}/><dl>{item.fields.map(field => <Fragment key={field.label}><dt><Text text={field.label} caseId={caseId}/></dt><dd><Text text={field.text} caseId={caseId} onCase={id => { if (id !== item.id) onCase(id) }}/></dd></Fragment>)}</dl></div>
}

function Timeline({ onCase }: { onCase: OpenCase }) {
  const [track, setTrack] = useState('')
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('arrived'); observer.unobserve(entry.target) }
    }), { threshold: 0.15 })
    wrap.current?.querySelectorAll('.timeline-event').forEach(entry => observer.observe(entry))
    return () => observer.disconnect()
  }, [track])
  return <div ref={wrap}>
    <label className="filter-label">Track <select aria-label="Track" value={track} onChange={event => setTrack(event.target.value)}><option value="">All tracks</option>{['CONST', 'INIT', 'RECALL', 'ELECT'].map(value => <option key={value}>{value}</option>)}</select></label>
    <nav className="row-wrap timeline-index" aria-label="Timeline eras">{data.timeline.map(era => <a className="small-button" key={era.id} href={'#era-' + era.id}>{['1935–85', '1986–89', '1990–2005', '2006', '2007–26'][era.id - 1]}</a>)}</nav>
    <div className="timeline">{data.timeline.map(era => <section key={era.id} id={'era-' + era.id}><h3>{era.title}</h3>{era.events.map((event, index) => (!track || event.track.includes(track)) && <article key={index} id={`event-${era.id}-${index}`} className="timeline-event" data-track={event.track.split(',')[0]}>
      <div className="event-date"><time>{event.date}</time><span>{event.track}</span></div>
      <div className="event-body"><Badges values={event.badges}/><h4><Text text={event.event} onCase={onCase}/></h4><p><Text text={event.meaning} onCase={onCase}/></p><details><summary>Source and verification</summary><p><Text text={event.source} onCase={onCase}/></p><p>{event.status}</p></details></div>
    </article>)}</section>)}</div>
    <div className="as-of"><strong>As of {data.asOf}</strong><p>{data.caveat}</p></div>
  </div>
}

function TableGrid({ head, rows, onCase, jump, matrix }: {head: string[]; rows: string[][]; onCase: OpenCase; jump?: Jump; matrix?: boolean}) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label={head.join(' / ')}><table><thead><tr>{head.map((cell, index) => <th key={index} scope="col">{cell}</th>)}</tr></thead><tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, col) => col ? <td key={col}><Text text={cell} onCase={onCase}/>{matrix && jump && col > 0 && index < 6 && <button className="matrix-link" onClick={() => jump(col === 3 ? (index === 4 ? 'I8' : 'L8') : 'X4')} aria-label={`Read the rule for ${head[col]}, ${row[0]}`}><ArrowUpRight size={15}/></button>}</td> : <th scope="row" key={col}><Text text={cell} onCase={onCase}/></th>)}</tr>)}</tbody></table></div>
}

function Comparison({ jump, onCase, anchor }: { jump: Jump; onCase: OpenCase; anchor: string }) {
  const [statute, setStatute] = useState(0)
  const constitution = ['II', 'V', 'VI', 'VII', 'IX-C', 'X', 'XVII', 'XVIII']
  return <>
    <div className="comparison-tools"><div><TeachingVisual slide={slides.X10} jump={jump}/></div><div><TeachingVisual slide={slides.I15} jump={jump}/></div></div>
    <section className="diagram comparison-slider" aria-label="Initiative lifecycle comparison">
      <div className="diagram-top"><span>INITIATIVE LIFECYCLE</span><span>D8</span></div>
      <label>Statute or local law <input type="range" min="0" max="1" value={statute} aria-valuetext={statute ? 'Constitution' : 'Statute or local law'} onChange={event => setStatute(Number(event.target.value))}/> Constitution</label>
      <p><Text text={slides[statute ? 'I8' : 'I13'].key} onCase={onCase}/></p><button className="inline-link" onClick={() => jump(statute ? 'I8' : 'I13')}>Read the supporting slide <ArrowUpRight size={15}/></button>
    </section>
    {data.tables.map(item => <details className="comparison-table" key={item.id} id={'table-' + item.id} open={anchor ? anchor === 'table-' + item.id || undefined : item.id === 1 || undefined}><summary><span className="eyebrow">Table {item.id}</span>{item.title}</summary>
      {item.grids.map((grid, index) => <Fragment key={index}>{item.grids.length > 1 && <h3>{index === 0 ? 'Before and after R.A. 9244' : 'Continuing limits and rules'}</h3>}<TableGrid {...grid} onCase={onCase} jump={jump} matrix={item.id === 2}/></Fragment>)}
      {item.body.split(/\n\n+/).filter(block => !block.startsWith('|') && !block.startsWith('###')).map((block, index) => <p key={index}><Text text={block} onCase={onCase}/></p>)}
      {item.id === 6 && <DoctrineSequence jump={jump}/>}
      {item.id === 4 && <TeachingVisual slide={slides.R6} jump={jump}/>}
      {item.id === 8 && <TeachingVisual slide={slides.T13} jump={jump}/>}
    </details>)}
    <section className="diagram constitutional-map">
      <div className="diagram-top"><span>ELECTORAL POWER MAP</span><span>D10</span></div>
      <div className="row-wrap">{constitution.map((article, index) => <button className="branch" key={article} onClick={() => jump(['T1','E1','I1','E4','E12','E11','X4','E10'][index])}>Art. {article}</button>)}</div>
    </section>
    <h3>Diagram specifications and text equivalents</h3>
    {data.diagrams.map(item => <details className="source-row" key={item.id} id={'diagram-' + item.id} open={anchor === 'diagram-' + item.id || undefined}><summary>{item.id} · {item.title}</summary>
      {item.body.split(/(```mermaid\n[\s\S]*?\n```)/g).map((part, index) => part.startsWith('```') ? <pre key={index}>{part.replace(/^```mermaid\n|\n```$/g, '')}</pre> : <p className="preline" key={index}><Text text={part.trim()} onCase={onCase}/></p>)}
    </details>)}
  </>
}

function LibrarySources({ onCase, anchor }: { onCase: OpenCase; anchor: string }) {
  const groups = [...new Set(data.sources.map(source => source.group))]
  return <>
    <div className="documents">{data.documents.map(doc => <details className="source-row" id={doc.id} key={doc.id} open={anchor === doc.id || undefined}><summary><FileText size={17}/>{doc.title}</summary><Document text={doc.text} onCase={onCase}/></details>)}</div>
    <details className="source-row" open={anchor.startsWith('term-') || undefined}><summary>Glossary · {data.glossary.length} terms</summary><dl className="glossary-list">{data.glossary.map((entry, index) => <Fragment key={entry.term}><dt id={'term-' + index}>{entry.term}</dt><dd><Text text={entry.definition} onCase={onCase}/></dd></Fragment>)}</dl></details>
    {groups.map(group => <section className="source-section" key={group}><h3>{group}</h3>{data.sources.filter(source => source.group === group).map(source => <div key={source.id} id={'source-' + source.id}><SourceRow source={source} onCase={onCase}/></div>)}</section>)}
  </>
}

function GuideReader({ guide, select, jump, onCase }: { guide: typeof data.guides[number]; select: Jump; jump: Jump; onCase: OpenCase }) {
  const position = data.guides.indexOf(guide)
  const previous = data.guides[position - 1]
  const next = data.guides[position + 1]
  const context = guide.readings[0]
  const concepts = guide.sections.filter(section => section.caseId === null)
  const cases = guide.sections.filter(section => section.caseId !== null)
  const explainedCases = new Set(cases.map(section => section.caseId))
  const related = guide.caseIds.filter(id => !explainedCases.has(id))
  const part = guide.code.startsWith('a') ? 'A' : 'B'
  function paragraphs(body: string, caseId?: number) {
    return body.split(/\n\n+/).map((paragraph, index) => <p key={index}><Text text={paragraph} onCase={onCase} caseId={caseId} context={context}/></p>)
  }
  return <article key={guide.id} className="guide-reader" id={guide.id}>
    <header className="guide-heading">
      <p className="eyebrow">Part {part} · Lesson {position + 1} of {data.guides.length}</p>
      <h2>{guide.title}</h2>
      <nav className="guide-contents" aria-label="Sections in this lesson">
        <a href={'#' + guide.id + '-concepts'}>Concepts</a>
        {cases.length > 0 && <a href={'#' + guide.id + '-cases'}>Cases explained</a>}
        <a href={'#' + guide.id + '-recall'}>Test yourself</a>
      </nav>
    </header>
    <div className="guide-prose">
      <section className="guide-concepts" id={guide.id + '-concepts'}>
        <h3>Concepts</h3>
        {concepts.map(section => <div key={section.id} id={section.id} className={section.heading === 'Worked example' ? 'guide-example' : 'guide-topic'}>
          <h4>{section.heading}</h4>
          {paragraphs(section.body)}
        </div>)}
      </section>
      {cases.length > 0 && <section className="guide-cases" id={guide.id + '-cases'}>
        <h3>Cases explained</h3>
        {cases.length > 2 && <nav className="guide-contents guide-case-index" aria-label="Jump to a case">{cases.map(section => <a key={section.id} href={'#' + section.id}>{section.heading.split(' v. ')[0]}</a>)}</nav>}
        {cases.map(section => <div key={section.id} id={section.id} className="guide-case">
          <h4><Text text={section.heading} caseId={section.caseId!}/></h4>
          {paragraphs(section.body, section.caseId!)}
          <button className="small-button guide-digest" onClick={() => onCase(section.caseId!)} aria-label={'Full digest for ' + section.heading}>Full digest <ArrowUpRight size={15}/></button>
        </div>)}
      </section>}
      <section className="guide-recall" id={guide.id + '-recall'}>
        <h3>Test yourself</h3>
        {guide.questions.map(question => <details key={question.prompt}>
          <summary>{question.prompt}</summary>
          <p><Text text={question.answer} onCase={onCase} context={context}/></p>
        </details>)}
      </section>
      <section className="guide-authorities">
        <h3>Provisions and chapter notes</h3>
        <References ids={guide.readings} jump={jump}/>
        {related.length > 0 && <><h4>Related cases</h4><ul>{related.map(id => <li key={id}><button className="inline-link" onClick={() => onCase(id)}>{data.cases[id - 1].title}<ArrowUpRight size={14}/></button></li>)}</ul></>}
      </section>
      <details className="guide-research">
        <summary>Read the detailed research and citations</summary>
        <p className="muted">From the narrative report · Research as of {data.asOf}</p>
        <Document text={guide.research} onCase={onCase}/>
      </details>
    </div>
    <nav className="guide-neighbors" aria-label="Adjacent guides">
      {previous && <button className="small-button" onClick={() => select(previous.id)}><ArrowLeft size={17}/>{previous.title}</button>}
      {next && <button className="small-button" onClick={() => select(next.id)}>{next.title}<ArrowRight size={17}/></button>}
    </nav>
  </article>
}

const headings: Record<Exclude<StudyTab, 'Guides'>, [string, string]> = {
  Chapters: ['Chapter notes', 'Read the full explanation, verbatim provision, citation and verification for every slide.'],
  Cases: ['Case digests', 'Read the Court’s reasoning, votes, and separate opinions.'],
  Timeline: ['Constitutional timeline', 'Trace the cases, statutes and reported developments across five eras.'],
  Compare: ['Compare the rules', 'Explore the procedures side by side, then test them on examples.'],
  Practice: ['Active recall', 'Test a rule, flip a card, or spot an issue before revealing the analysis.'],
  Mistakes: ['Mistakes to avoid', 'Check the corrections and source discrepancies flagged in the research.'],
  Sources: ['Sources & glossary', 'Read the narrative report, research notes and bibliography.'],
  Saved: ['Saved work', 'Bookmarks, highlights and notes are stored in this browser.'],
}

type StudyProps = {
  tab: StudyTab; setTab: (tab: StudyTab, target?: string) => void; jump: Jump; personal: Personal; setPersonal: SetPersonal;
  anchor: string; openSource: (slide: Slide) => void; onCase: OpenCase; search: () => void;
}

export function Study({ tab, setTab, jump, personal, setPersonal, anchor, openSource, onCase, search }: StudyProps) {
  const [code, setCode] = useState('')
  const [badge, setBadge] = useState('')
  const [caseFilter, setCaseFilter] = useState('')
  const [progress, setProgress] = useState(0)
  const [lastGuide, setLastGuide] = useStored('last-guide', data.guides[0].id)
  const body = useRef<HTMLDivElement>(null)
  const reading = tab === 'Chapters' || tab === 'Guides'
  const activeGuide = data.guides.find(guide => guide.id === anchor || guide.sections.some(section => section.id === anchor))
    ?? data.guides.find(guide => guide.id === lastGuide) ?? data.guides[0]
  useEffect(() => { if (tab === 'Guides') setLastGuide(activeGuide.id) }, [activeGuide.id, setLastGuide, tab])
  const all = data.full.map(id => slides[id])
  const selectedCase = data.cases.find(item => String(item.id) === caseFilter)
  const caseNames = selectedCase?.title.split(/; | and (?=[A-Z])/).map(title => title.split(' v. ')[0]) ?? []
  const visible = all.filter(slide => {
    const fullText = [slide.title, slide.explanation, slide.quote, slide.citation].join(' ')
    const ambiguous = selectedCase && [16, 19, 26, 31].includes(selectedCase.id)
    const sourceDockets = selectedCase?.urls.map(url => url.match(/gr_([\w-]+)_\d{4}/)?.[1]).filter(Boolean) ?? []
    const docketMatch = sourceDockets.some(docket => fullText.includes(docket!))
    const caseMatch = !selectedCase || docketMatch || caseNames.some(name => fullText.includes(name) && (!ambiguous || (name === 'Garcia' ? slide.syllabus === (selectedCase.id === 16 ? 'a.iii' : 'a.iv') : (selectedCase.id === 26 ? slide.id === 'E8' || fullText.includes('Macalintal 2003') : (fullText.includes('2023') || name === 'Ali')))))
    return (!code || slide.syllabus === code) && (!badge || slide.badges.includes(badge)) && caseMatch
  })
  const groups = [...new Set(visible.map(slide => sectionLabel(slide)))]
  useEffect(() => {
    function update() {
      if (!body.current) return
      const top = body.current.getBoundingClientRect().top
      const range = Math.max(1, body.current.offsetHeight - innerHeight + 110)
      setProgress(Math.max(0, Math.min(100, Math.round((110 - top) / range * 100))))
    }
    update()
    window.addEventListener('scroll', update, {passive: true})
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update); window.removeEventListener('resize', update) }
  }, [tab, code, badge, caseFilter, anchor])
  useEffect(() => {
    if (!anchor) return
    const frame = requestAnimationFrame(() => {
      const id = tab === 'Chapters' ? 'study-' + anchor : tab === 'Practice' ? 'practice-' + anchor : anchor
      const target = document.getElementById(id)
      if (target) {
        target.closest('details')?.setAttribute('open', '')
        if (tab === 'Sources') target.querySelector('details')?.setAttribute('open', '')
        target.scrollIntoView({block: 'start'})
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [anchor, tab, code, badge, caseFilter])
  useEffect(() => {
    if (tab === 'Chapters' && anchor) { setCode(''); setBadge(''); setCaseFilter('') }
  }, [tab, anchor])
  const saved = all.filter(slide => personal[slide.id]?.booked || personal[slide.id]?.note || personal[slide.id]?.highlights?.length)
  return <main className="study" id="content">
    <header className="study-hero"><div className="study-width">
      <div className="eyebrow"><span className="gold-rule"/> THE 1987 PHILIPPINE CONSTITUTION</div>
      <h1>Constituent <em>Power</em></h1>
      <div className="study-hero-bottom"><p>Hover, focus, or tap underlined terms for definitions.</p><div className="row-wrap"><button className="small-button" onClick={search}><Search size={17}/> Search library</button><button className="small-button" onClick={() => window.print()}><Printer size={17}/> Print / PDF</button></div></div>
    </div></header>
    <nav className="study-tabs" aria-label="Study sections"><div className="study-width">{studyTabs.map(name => <button key={name} aria-current={tab === name ? 'page' : undefined} onClick={() => setTab(name)}>{name}</button>)}</div><div className="reading-progress" role="progressbar" aria-label="Reading progress" aria-valuenow={progress}><span style={{width: progress + '%'}}/></div></nav>
    <div className={`study-width study-layout ${reading ? '' : 'wide-study'}`} ref={body}>
      {reading && <aside className="study-outline"><h2>On this syllabus</h2><nav aria-label="Study syllabus">
        {tab === 'Guides' ? <div className="syllabus-parts">{[['a', 'Popular sovereignty'], ['b', 'Amendment and revision']].map(([part, label]) => <div key={part} className="syllabus-part">
          <h3>{part.toUpperCase()} · {label}</h3>
          <div className="syllabus-lessons">{data.guides.filter(guide => guide.code.startsWith(part)).map(guide => <button key={guide.id} aria-current={activeGuide.id === guide.id ? 'page' : undefined} onClick={() => setTab('Guides', guide.id)}><span>{guide.code.split('.')[1]}</span>{guide.code === part ? 'Overview' : guide.title}<ChevronRight size={14}/></button>)}</div>
        </div>)}</div> : syllabus.map(([value, name, id]) => <button key={value} aria-current={code === value ? 'true' : undefined} onClick={() => jump(id)}><span>{value}</span>{name}<ChevronRight size={14}/></button>)}
      </nav><p>Research as of {data.asOf}</p></aside>}
      <section className="study-body">
        {tab !== 'Guides' && <><h2>{headings[tab][0]}</h2><p className="study-description">{headings[tab][1]}</p></>}
        {tab === 'Guides' && <GuideReader guide={activeGuide} select={id => setTab('Guides', id)} jump={jump} onCase={onCase}/>}
        {tab === 'Chapters' && <>
          <div className="study-filters">
            <label>Syllabus<select aria-label="Syllabus" value={code} onChange={event => setCode(event.target.value)}><option value="">All syllabus items</option>{syllabus.map(([value, name]) => <option key={value} value={value}>{value} · {name}</option>)}<option value="all">Opening & closing</option></select></label>
            <label>Case<select aria-label="Case" value={caseFilter} onChange={event => setCaseFilter(event.target.value)}><option value="">All cases</option>{data.cases.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
            <label>Verification<select aria-label="Verification" value={badge} onChange={event => setBadge(event.target.value)}><option value="">All statuses</option>{[...new Set(all.flatMap(slide => slide.badges))].map(value => <option key={value}>{value}</option>)}</select></label>
          </div>
          <p className="muted" role="status">{visible.length} of {all.length} entries</p>
          {!visible.length && <button className="small-button" onClick={() => {setCode(''); setBadge(''); setCaseFilter('')}}>Clear filters</button>}
          {groups.map(group => <section key={group} className="chapter"><h3 className="chapter-title">{group}</h3>{visible.filter(slide => sectionLabel(slide) === group).map(slide => <ReadingBlock key={slide.id} {...{slide, personal, setPersonal, openSource, onCase, jump}}/>)}</section>)}
        </>}
        {tab === 'Cases' && <CaseLibrary onCase={onCase}/>}
        {tab === 'Timeline' && <Timeline onCase={onCase}/>}
        {tab === 'Compare' && <Comparison jump={jump} onCase={onCase} anchor={anchor}/>}
        {tab === 'Practice' && <Practice key={anchor} jump={jump} onCase={onCase} initial={anchor}/>}
        {tab === 'Mistakes' && <div className="correction-stack">{data.corrections.map(item => <div key={item.id} id={'correction-' + item.id}><Correction {...{item, jump, onCase}}/></div>)}</div>}
        {tab === 'Sources' && <LibrarySources onCase={onCase} anchor={anchor}/>}
        {tab === 'Saved' && (saved.length ? saved.map(slide => <article key={slide.id} className="practice-card"><button className="inline-link" onClick={() => jump(slide.id)}>{slide.id} · {slide.title}<ArrowUpRight size={16}/></button>{personal[slide.id]?.note && <p>{personal[slide.id].note}</p>}{personal[slide.id]?.highlights?.map(text => <p key={text}><mark>{text}</mark></p>)}</article>) : <p>No saved work yet. Save an entry from Chapters.</p>)}
      </section>
    </div>
    <footer className="study-width study-footer">Constitutional Law · Research as of {data.asOf}</footer>
  </main>
}
