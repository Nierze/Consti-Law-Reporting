import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, ChevronRight, CircleAlert, Clock3, Focus, LayoutGrid, Maximize, Minimize, PanelRight, Scale } from 'lucide-react'
import { m } from 'motion/react'
import { data, deckOptions, featuredQuote, getDeck, isQuote, partBTopics, projectionLead, sectionLabel, syllabus, type DeckKind, type Slide } from './data'
import { Badges, Correction, Text, type Jump, type OpenCase } from './shared'
import { Bench, Exercise, Gates, Hierarchy, Procedure, Recall, Streams } from './visuals'
import { Quiz } from './practice'
import { lectureSlides } from './projection'
import { LectureVisual } from './lecture-visual'

export function TeachingVisual({ slide, jump, study = false }: { slide: Slide; jump: Jump; study?: boolean }) {
  if (['O1', 'T1', 'E4'].includes(slide.id)) return <Streams jump={jump}/>
  if (['X1', 'X2', 'X3', 'X4', 'X17'].includes(slide.id)) return <Procedure jump={jump}/>
  if (['L5', 'L8', 'L9', 'L15'].includes(slide.id)) return <Gates jump={jump}/>
  if (['L1', 'L12', 'L14'].includes(slide.id)) return <Bench/>
  if (['I8', 'I11', 'I12'].includes(slide.id)) return <Bench santiago/>
  if (['R5', 'R6', 'R8'].includes(slide.id)) return <Recall jump={jump} historical={!study && slide.id === 'R8'}/>
  if (['T13', 'C1'].includes(slide.id)) return <Hierarchy jump={jump}/>
  if (slide.id === 'X10') return <Exercise kind="sort" jump={jump}/>
  if (['I15', 'I1'].includes(slide.id)) return <Exercise kind="ballot" jump={jump}/>
  if (slide.id === 'E1') return <figure className="diagram articles"><div className="diagram-top"><span>1987 CONSTITUTION</span><span>ARTICLE NUMBERING</span></div><div><span>IV</span><strong>Citizenship</strong></div><button onClick={() => jump('E2')}><span>V</span><strong>Suffrage</strong></button></figure>
  if (!study && ['X12', 'X13', 'X14', 'X16'].includes(slide.id)) return <figure className="diagram chambers"><div className="diagram-top"><span>CONSTITUENT ASSEMBLY</span><span>ART. XVII, §1</span></div><div>Senate <Scale size={24}/> House</div><p>{slide.id === 'X12' ? 'The 1987 text leaves the voting method open.' : slide.id === 'X16' ? '18 of 24 senators would be needed on a separate vote.' : 'Mendoza’s position · Meet jointly and vote separately.'}</p></figure>
  if (!study && ['R1', 'R2'].includes(slide.id)) return <figure className="diagram hierarchy"><div className="diagram-top"><span>LOCAL RECALL</span><span>ART. X, §3</span></div><div className="hierarchy-layers"><strong>Registered voters in the local unit</strong><button onClick={() => jump('R8')}>Petition for loss of confidence</button><button onClick={() => jump('R6')}>Local elective official</button></div></figure>
  return null
}

type Props = {
  slide: Slide; kind: DeckKind; changeKind: (kind: DeckKind) => void; onSlide: Jump; onStudy: Jump;
  openOverview: () => void; openSources: (slide: Slide) => void; openQuiz: () => void; onCase: OpenCase; modalOpen: boolean
}

export function Presentation({ slide, kind, changeKind, onSlide, onStudy, openOverview, openSources, openQuiz, onCase, modalOpen }: Props) {
  const deck = getDeck(kind)
  const index = Math.max(0, deck.findIndex(item => item.id === slide.id))
  const [presenter, setPresenter] = useState(false)
  const [spotlight, setSpotlight] = useState(false)
  const [full, setFull] = useState(Boolean(document.fullscreenElement))
  const [blackout, setBlackout] = useState(false)
  const [build, setBuild] = useState('')
  const highlighted = build === slide.id
  const opening = slide.id === 'T1' || slide.id === 'O1'
  const partB = slide.partB
  const lecture = lectureSlides[slide.id]
  const lead = partB?.lead ?? lecture?.lead
  const quote = lecture?.showQuote === false ? '' : featuredQuote(slide)
  const headline = lecture?.headline ?? projectionLead(slide)
  const mainVisual = Boolean(partB) || ['O1', 'T1', 'E4', 'X1', 'X2', 'X3', 'X4', 'X17', 'L5', 'L8', 'L9', 'L15', 'L1', 'L12', 'L14', 'I8', 'I11', 'I12', 'R5', 'R6', 'R8', 'T13', 'C1', 'X10', 'I15', 'I1', 'E1', 'X12', 'X13', 'X14', 'X16', 'R1', 'R2'].includes(slide.id)
  const closingQuiz = slide.id === 'C5'
  const next = deck[index + 1]
  const prev = deck[index - 1]
  const quizAtEnd = kind === 'short' && slide.id === 'C1'
  const rail: ReadonlyArray<readonly [string, string, string?]> = kind === 'partB' ? partBTopics : syllabus
  const showTimer = presenter
  const [started, setStarted] = useState(() => Date.now())
  const [seconds, setSeconds] = useState(0)
  const [fullscreenError, setFullscreenError] = useState('')

  function step(direction: number) {
    if (direction > 0 && quote && !mainVisual && !highlighted) { setBuild(slide.id); return }
    if (direction < 0 && highlighted) { setBuild(''); return }
    const target = deck[index + direction]
    if (target) { setBuild(''); onSlide(target.id) }
    else if (direction > 0 && quizAtEnd) openQuiz()
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
      setFullscreenError('')
    } catch { setFullscreenError('Fullscreen is unavailable in this browser window.') }
  }

  useEffect(() => {
    const listener = () => setFull(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', listener)
    return () => document.removeEventListener('fullscreenchange', listener)
  }, [])
  useEffect(() => {
    if (!showTimer) return
    const tick = () => setSeconds(Math.max(0, Math.floor((Date.now() - started) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => clearInterval(timer)
  }, [started, showTimer])
  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      if (modalOpen || event.altKey || event.metaKey || event.ctrlKey || event.repeat) return
      if ((event.target as HTMLElement)?.closest('input, select, textarea, button, a, summary, [contenteditable]') && [' ', 'Enter'].includes(event.key)) return
      if ((event.target as HTMLElement)?.closest('input, select, textarea, [contenteditable]')) return
      const actions: Record<string, () => void> = {
        ArrowRight: () => step(1), PageDown: () => step(1), ' ': () => step(1), Enter: () => step(1),
        ArrowLeft: () => step(-1), PageUp: () => step(-1), Home: () => onSlide(deck[0].id),
        End: () => onSlide(deck.at(-1)!.id), o: openOverview, p: () => setPresenter(value => !value),
        b: () => setBlackout(value => !value), f: () => { void fullscreen() }, l: () => setSpotlight(value => !value),
        Escape: () => { setSpotlight(false); setBlackout(false) },
      }
      const action = actions[event.key]
      if (action) { event.preventDefault(); action() }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  })

  return <main id="content" className="presentation">
    <div className="deck-wrap">
      <div className="deck-meta">
        <div className="eyebrow"><span className="gold-rule"/> <span className="deck-section">{opening ? 'Class presentation' : sectionLabel(slide)}</span> <span className="dim">/</span> <span className="deck-slide-id">{slide.id}</span></div>
        <div className="row-wrap"><div className="segmented deck-kind" aria-label="Presentation decks">{deckOptions.map(({id, label}) => <button key={id} aria-pressed={kind === id} onClick={() => changeKind(id)}>{label} <span>{data[id].length}</span></button>)}</div><button className="icon-button overview-button" aria-label="Slide overview" title="Slide overview (O)" onClick={openOverview}><LayoutGrid size={19}/></button></div>
      </div>
      <div className={`presenter-layout ${presenter ? 'notes-open' : ''}`}>
        <section
          className={`stage ${opening ? 'cover' : ''} ${mainVisual ? 'has-visual' : 'focus-stage'} ${partB ? 'part-b-stage' : ''} ${spotlight ? 'spotlight' : ''} ${blackout ? 'blackout' : ''}`}
          aria-label="Current slide" onClick={event => {
            if (!window.getSelection()?.toString() && !(event.target as HTMLElement).closest('button, a, textarea, input, summary, figure, form, .correction')) step(1)
          }} onPointerMove={event => {
            if (!spotlight) return
            const bounds = event.currentTarget.getBoundingClientRect()
            event.currentTarget.style.setProperty('--spot-x', event.clientX - bounds.left + 'px')
            event.currentTarget.style.setProperty('--spot-y', event.clientY - bounds.top + 'px')
          }}>
          <div className="stage-decoration" aria-hidden="true"/>
          {blackout ? <button className="small-button resume" onClick={event => { event.stopPropagation(); setBlackout(false) }}>Resume presentation</button> : (
            <div key={slide.id} className="stage-viewport" role="region" aria-label="Slide content" tabIndex={0}>
              <m.div className="stage-content" initial={opening ? false : {opacity: .4}} animate={{opacity: 1}} transition={{duration: 0.2}}>
                <div className="stage-copy">
                  {!lecture && !partB?.issue && (opening || slide.title.toLowerCase() !== headline.toLowerCase()) && <div className="eyebrow stage-kicker"><span className="gold-rule"/> {opening ? 'The 1987 Philippine Constitution' : slide.title}</div>}
                  {opening ? <><h1 className="cover-title">Constituent<br/><em>Power</em></h1><p className="cover-thesis">Sovereignty resides in the people.</p><p className="stage-sub"><Text text={slide.key} onCase={onCase} context={slide.id}/></p></>
                    : <h1 className={headline.length > 145 ? 'long-key' : ''}>{partB?.issue ? headline : <Text text={headline} onCase={onCase} context={slide.id}/>}</h1>}
                  {partB?.issue && <p className="stage-case-issue">{partB.issue}</p>}
                  {lead && <p className="stage-lead"><Text text={lead} onCase={onCase} context={slide.id}/></p>}
                  {lecture?.points && <ul className="stage-points">{lecture.points.map(point => <li key={point}><Text text={point} onCase={onCase} context={slide.id}/></li>)}</ul>}
                  {slide.recent && <div className="stage-recent"><strong>As of {data.asOf}</strong><p>{data.caveat}</p></div>}
                  {!!slide.correctionIds.length && !lecture && !opening && <Correction compact item={data.corrections[slide.correctionIds[0] - 1]}/>}
                  {!mainVisual && !closingQuiz && quote && <blockquote className="stage-quote"><span className={highlighted ? 'quote-highlight' : ''}>{quote}</span><cite><button className="inline-link" onClick={() => openSources(slide)}>Verbatim excerpt · View citation</button></cite></blockquote>}
                  {slide.id === 'C1' && <button className="primary" onClick={openQuiz}>Start class quiz<ArrowRight size={17}/></button>}
                  {slide.id === 'C2' && <button className="small-button" onClick={() => onStudy('C2')}>Read all corrections <BookOpen size={15}/></button>}
                </div>
                {partB ? <LectureVisual id={slide.id} panels={partB.panels} onCase={onCase}/> : mainVisual && <TeachingVisual slide={slide} jump={onSlide}/>}
                {closingQuiz && <Quiz item={data.quiz[7]} jump={onStudy} onCase={onCase} live/>}
              </m.div>
            </div>
          )}
        </section>
        {presenter && <aside key={slide.id} className="speaker panel" aria-label="Presenter notes" tabIndex={0}>
          <div className="row-wrap between"><h2>Presenter notes</h2><button className="icon-button" aria-label="Close presenter notes" onClick={() => setPresenter(false)}><PanelRight size={17}/></button></div>
          <div className="row-wrap"><Clock3 size={16}/><output aria-label="Presenter timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</output><button className="small-button" onClick={() => { setStarted(Date.now()); setSeconds(0) }}>Reset timer</button></div>
          <p className="speaker-key"><strong><Text text={slide.key} onCase={onCase} context={slide.id}/></strong></p>
          <p><Text text={slide.explanation} onCase={onCase} context={slide.id}/></p>
          {slide.correctionIds.map(id => <Correction compact key={id} item={data.corrections[id - 1]}/>)}
          {isQuote(slide.quote) && <blockquote>{slide.quote}</blockquote>}
          <Badges values={slide.badges}/>
          <div className="next-preview"><span className="eyebrow">Up next</span><p>{next?.title ?? (quizAtEnd ? 'Class quiz' : 'End of deck')}</p></div>
        </aside>}
      </div>
      <div className="slide-foot">
        <button className="foot-source" onClick={() => openSources(slide)}><BookOpen size={16}/> <span>Sources</span>{partB ? <span className="foot-lecture-cite">{partB.reference}</span> : <Badges values={slide.badges}/>}</button>
        <div className="present-tools">
          <button className="icon-button" aria-pressed={presenter} aria-label="Presenter view" title="Presenter view (P)" onClick={() => setPresenter(!presenter)}><PanelRight size={19}/></button>
          <button className="icon-button" aria-pressed={spotlight} aria-label="Spotlight" title="Spotlight (L)" onClick={() => setSpotlight(!spotlight)}><Focus size={19}/></button>
          <button className="icon-button" aria-label={full ? 'Exit fullscreen' : 'Fullscreen'} title="Fullscreen (F)" onClick={() => { void fullscreen() }}>{full ? <Minimize size={19}/> : <Maximize size={19}/>}</button>
        </div>
      </div>
      {fullscreenError && <p role="status">{fullscreenError}</p>}
      <div className="deck-progress" role="progressbar" aria-label="Deck progress" aria-valuemin={0} aria-valuemax={deck.length} aria-valuenow={index + 1}><span style={{width: `${(index + 1) / deck.length * 100}%`}}/></div>
      <div className="transport">
        <nav className={`chapter-rail ${partB ? 'part-b-rail' : ''}`} aria-label="Presentation syllabus">{rail.map(([code, label, id]) => {
          const first = deck.find(item => item.syllabus === code)
          return <button title={label} aria-label={partB ? label : code + ' ' + label} aria-current={slide.syllabus === code ? 'step' : undefined} key={code} onClick={() => { const target = first?.id ?? id; if (target) onSlide(target) }}>{partB ? label : <>{code}<span>{' '}{label}</span></>}</button>
        })}</nav>
        <div className="slide-controls">
          <button className="icon-button" aria-label="Previous slide" disabled={!prev && !highlighted} onClick={() => step(-1)}><ArrowLeft size={20}/></button>
          <span className="counter" aria-live="polite">{String(index + 1).padStart(2, '0')} <span>/</span> {deck.length}</span>
          <button className="next-button" aria-label="Next slide" disabled={!next && !quizAtEnd && (!quote || mainVisual || highlighted)} onClick={() => step(1)}>Next<ArrowRight size={18}/></button>
        </div>
      </div>
      <div className="presentation-footer">
        <span>Constitutional Law · Research as of {data.asOf}</span>
        <span>Use arrow keys or Space to advance</span>
        <button className="inline-link" onClick={() => onStudy(slide.id)}>{partB ? 'Read the study guide' : 'Read this slide in study mode'}<ChevronRight size={14}/></button>
      </div>
    </div>
  </main>
}

export function Overview({ kind, jump }: { kind: DeckKind; jump: Jump }) {
  const deck = getDeck(kind)
  function slideButton(item: Slide) {
    return <button key={item.id} onClick={() => jump(item.id)}><span className="eyebrow">{String(deck.indexOf(item) + 1).padStart(2, '0')} · {item.id}</span><strong>{item.title}</strong>{item.partB?.issue && <small>{item.partB.issue}</small>}{item.correctionIds.length > 0 && <CircleAlert size={14} aria-label="Correction"/>}</button>
  }
  if (kind !== 'partB') return <div className="overview-grid">{deck.map(slideButton)}</div>
  const groups = [...new Set(deck.map(sectionLabel))]
  return <div className="overview-groups">{groups.map(group => <section key={group}><h3>{group}</h3><div className="overview-grid">{deck.filter(item => sectionLabel(item) === group).map(slideButton)}</div></section>)}</div>
}
