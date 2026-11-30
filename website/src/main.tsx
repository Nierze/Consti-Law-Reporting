import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, Download, Monitor, Moon, Scale, Search, Sun } from 'lucide-react'
import { LazyMotion, MotionConfig } from 'motion/react'
import '@fontsource-variable/inter'
import '@fontsource-variable/source-serif-4'
import '@fontsource-variable/source-serif-4/wght-italic.css'
import './styles.css'
import { data, deckOption, deckOptions, getDeck, isQuote, slides, sourceFor, type DeckKind, type Slide } from './data'
import { Badges, Correction, Modal, SourceRow, StudyGlossary, Text, useStored } from './shared'
import { Overview, Presentation } from './presentation'
import { CaseDetail, SearchPanel, Study, type Personal, type StudyTab } from './study'
import { Quiz } from './practice'

const loadMotion = () => import('./motion-features').then(module => module.default)
type Dialog = { kind: 'search' | 'export' | 'overview' | 'quiz' } | { kind: 'case'; id: number } | { kind: 'source'; slide: Slide }

function App() {
  const [mode, setMode] = useStored<'presentation' | 'study'>('mode', 'presentation')
  const [theme, setTheme] = useStored<'light' | 'dark'>('theme', 'light')
  const [kind, setKind] = useStored<DeckKind>('presentation-deck', 'partB')
  const [positions, setPositions] = useStored<Partial<Record<DeckKind, string>>>('position', {short: 'T1', full: 'O1'})
  const [personal, setPersonal] = useStored<Personal>('personal', {})
  const [tab, setTab] = useState<StudyTab>('Guides')
  const [anchor, setAnchor] = useState('')
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [exporting, setExporting] = useState<DeckKind | null>(null)
  const [exportError, setExportError] = useState('')
  const [liveIndex, setLiveIndex] = useState(0)
  const deck = getDeck(kind)
  const slide = deck.find(item => item.id === positions[kind]) ?? deck[0]
  const caseItem = dialog?.kind === 'case' ? data.cases[dialog.id - 1] : undefined
  const sourceCaseId = dialog?.kind === 'source' ? dialog.slide.partB?.caseId : undefined
  const classroomQuestions = kind === 'partB' ? [data.quiz[16], data.quiz[7], data.quiz[3]] : [data.quiz[7], data.quiz[5], data.quiz[14]]

  useEffect(() => { document.documentElement.dataset.theme = theme }, [theme])
  useEffect(() => {
    function searchKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setDialog({kind: 'search'})
      }
    }
    window.addEventListener('keydown', searchKey)
    return () => window.removeEventListener('keydown', searchKey)
  }, [])

  function goToStudy(nextTab: StudyTab, target = '') {
    setMode('study')
    setTab(nextTab)
    setAnchor(target)
    setDialog(null)
    if (!target) window.scrollTo({top: 0})
    else requestAnimationFrame(() => {
      const id = nextTab === 'Chapters' ? 'study-' + target : nextTab === 'Practice' ? 'practice-' + target : target
      document.getElementById(id)?.scrollIntoView({block: 'start'})
    })
  }
  function goToSlide(id: string) {
    const nextKind = data[kind].includes(id) ? kind : data.partB.includes(id) ? 'partB' : 'full'
    setKind(nextKind)
    setPositions(previous => ({...previous, [nextKind]: id}))
    setDialog(null)
  }
  function toggleMode(next: typeof mode) {
    if (mode === next) return
    setMode(next)
    setAnchor('')
    window.scrollTo({top: 0})
  }
  function openCase(id: number) { setDialog({kind: 'case', id}) }
  function openSource(item: Slide) { setDialog({kind: 'source', slide: item}) }
  function openQuiz() { setLiveIndex(0); setDialog({kind: 'quiz'}) }
  const studySlide = (id: string) => goToStudy('Chapters', id)
  function studyPresentationSlide(id: string) {
    const selected = slides[id]
    if (!selected.partB) { studySlide(id); return }
    const guide = data.guides.find(guide => guide.code === selected.syllabus)
    const caseSection = guide?.sections.find(section => section.caseId !== null && section.caseId === selected.partB?.caseId)
    goToStudy('Guides', caseSection?.id ?? guide?.id)
  }
  async function download(target: DeckKind) {
    setExportError('')
    setExporting(target)
    try {
      const { makePptx } = await import('./pptx')
      await makePptx(target).writeFile({fileName: `constituent-power-${deckOption(target).slug}.pptx`, compression: true})
      setDialog(null)
    } catch (error) {
      console.error(error)
      setExportError('The export could not be generated. Try again or use the command-line export.')
    } finally { setExporting(null) }
  }

  return <MotionConfig reducedMotion="user"><LazyMotion features={loadMotion}><StudyGlossary value={mode === 'study'}>
    <a href="#content" className="skip">Skip to content</a>
    <header className="app-header"><div className="header-inner">
      <button className="brand" onClick={() => { if (mode === 'study') goToStudy('Guides'); else goToSlide(deck[0].id) }}><span className="brand-icon"><Scale aria-hidden="true" size={22}/></span><span><strong>Constituent Power</strong><small>1987 PHILIPPINE CONSTITUTION</small></span></button>
      <div className="segmented mode-switch" aria-label="Display mode"><button aria-pressed={mode === 'presentation'} onClick={() => toggleMode('presentation')}><Monitor size={16}/><span>Presentation</span></button><button aria-pressed={mode === 'study'} onClick={() => toggleMode('study')}><BookOpen size={16}/><span>Study</span></button></div>
      <div className="header-tools"><button className="icon-button" aria-label="Search library" title="Search (Ctrl or Command + K)" onClick={() => setDialog({kind: 'search'})}><Search size={20}/></button><button className="icon-button" aria-label={theme === 'light' ? 'Use dark theme' : 'Use light theme'} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <Moon size={19}/> : <Sun size={20}/>}</button><button className="export-button small-button" aria-label="Export PowerPoint" onClick={() => {setExportError(''); setDialog({kind: 'export'})}}><Download size={17}/><span>Export</span></button></div>
    </div></header>
    {mode === 'presentation' ? <Presentation slide={slide} kind={kind} changeKind={setKind} onSlide={goToSlide} onStudy={studyPresentationSlide} openOverview={() => setDialog({kind:'overview'})} openSources={openSource} openQuiz={openQuiz} onCase={openCase} modalOpen={Boolean(dialog)}/> :
      <Study {...{tab, personal, setPersonal, anchor, onCase: openCase}} setTab={goToStudy} jump={studySlide} openSource={openSource} search={() => setDialog({kind:'search'})}/>}
    {dialog?.kind === 'search' && <Modal title="Search the library" variant="search-modal" onClose={() => setDialog(null)}><SearchPanel select={entry => entry.kind === 'Cases' ? openCase(Number(entry.id)) : goToStudy(entry.kind, entry.id)}/></Modal>}
    {dialog?.kind === 'overview' && <Modal title={deckOption(kind).label + ' deck overview'} variant="overview-modal" onClose={() => setDialog(null)}><Overview kind={kind} jump={goToSlide}/></Modal>}
    {dialog?.kind === 'export' && <Modal title="Export PowerPoint" onClose={() => { if (!exporting) setDialog(null) }}><div className="export-options">
      <p>Editable slides with speaker notes, citations and verification labels.</p>
      {deckOptions.map(({id, title}) => <button className="export-choice" key={id} disabled={exporting !== null} onClick={() => void download(id)}><Download size={21}/><span><strong>{title}</strong><small>{data[id].length} slides</small></span></button>)}
      <p role="status">{exporting ? `Preparing ${deckOption(exporting).title}…` : exportError}</p>
    </div></Modal>}
    {caseItem && <Modal title={caseItem.title} titleContent={mode === 'study' ? <Text text={caseItem.title} caseId={caseItem.id}/> : undefined} variant="drawer" onClose={() => setDialog(null)}><CaseDetail item={caseItem} onCase={openCase} showNames={mode === 'study'}/></Modal>}
    {dialog?.kind === 'source' && <Modal title={`${dialog.slide.id} · Sources`} variant="drawer" onClose={() => setDialog(null)}><div className="slide-sources">
      <h3>{dialog.slide.title}</h3><Badges values={dialog.slide.badges}/><p><Text text={dialog.slide.status}/></p>
      <p className="preline"><Text text={dialog.slide.citation} onCase={openCase} context={dialog.slide.id}/></p>
      {sourceCaseId && <button className="small-button" onClick={() => openCase(sourceCaseId)}>Full case digest</button>}
      {isQuote(dialog.slide.quote) && <blockquote className="verbatim">{dialog.slide.quote}</blockquote>}
      {dialog.slide.correctionIds.length > 0 && <div className="correction-stack">
        {dialog.slide.correctionIds.map(id => <Correction key={id} item={data.corrections[id - 1]} onCase={openCase}/>)}
      </div>}
      {sourceFor(dialog.slide).map(item => <SourceRow key={item.id} source={item} onCase={openCase}/>)}
      <button className="small-button" onClick={() => goToStudy('Sources')}>View bibliography</button>
    </div></Modal>}
    {dialog?.kind === 'quiz' && <Modal title={`Class quiz · ${liveIndex + 1} of ${classroomQuestions.length}`} variant="quiz-modal" onClose={() => setDialog(null)}><Quiz key={liveIndex} item={classroomQuestions[liveIndex]} jump={studySlide} onCase={openCase} live/><button className="small-button next-question" onClick={() => liveIndex + 1 < classroomQuestions.length ? setLiveIndex(liveIndex + 1) : setDialog(null)}>{liveIndex + 1 < classroomQuestions.length ? 'Next question' : 'Finish quiz'}</button></Modal>}
  </StudyGlossary></LazyMotion></MotionConfig>
}

createRoot(document.getElementById('root')!).render(<App/>)
