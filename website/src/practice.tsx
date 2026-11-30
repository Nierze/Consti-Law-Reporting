import { useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, Check, Layers, RotateCcw } from 'lucide-react'
import { data, type QuizItem } from './data'
import { Badges, References, Text, useStored, type Jump, type OpenCase } from './shared'

export function Quiz({ item, jump, onCase, live = false }: { item: QuizItem; jump: Jump; onCase?: OpenCase; live?: boolean }) {
  const [chosen, setChosen] = useState('')
  const [response, setResponse] = useState('')
  const [revealed, setRevealed] = useState(false)
  const solution = item.options.find(option => option.key === item.answer)
  const submit = (event: FormEvent) => { event.preventDefault(); setRevealed(true) }
  return <div className="quiz-item">
    <div className="eyebrow">{live ? 'Class quiz' : item.id} · {item.kind === 'MC' ? 'Multiple choice' : item.kind === 'TF' ? 'True / false' : 'Short answer'} {item.reported && <Badges values={['SECONDARY']}/>}</div>
    <h3><Text text={item.question} onCase={onCase}/></h3>
    <form onSubmit={submit}>
      {item.options.length > 0 ? <div className="quiz-options">{item.options.map(option => <button type="button" className={revealed && option.key === item.answer ? 'correct-option' : ''} aria-pressed={chosen === option.key} key={option.key} onClick={() => { setChosen(option.key); setRevealed(false) }}><Text text={option.text} glossary={false}/></button>)}</div>
        : <label className="short-answer">Your answer<textarea value={response} onChange={event => setResponse(event.target.value)} rows={2}/></label>}
      <button className="primary" type="submit">{live || !item.options.length ? 'Reveal answer' : 'Check answer'}<ArrowRight size={16}/></button>
    </form>
    {revealed && <div className="answer" aria-live="polite">{solution && <strong>{chosen ? (chosen === item.answer ? 'Correct. ' : 'Correct answer: ') : ''}{solution.text}</strong>}<p><Text text={item.explanation} onCase={onCase}/></p><References ids={item.refs} jump={jump}/></div>}
  </div>
}

type CardProgress = Record<string, {due: number; streak: number}>
export function Flashcards({ initial, onCase }: { initial?: string; onCase: OpenCase }) {
  const [progress, setProgress] = useStored<CardProgress>('flashcards', {})
  const [index, setIndex] = useState(() => Math.max(0, data.cards.findIndex(card => card.id === initial)))
  const [flipped, setFlipped] = useState(false)
  const card = data.cards[index]
  const due = useMemo(() => data.cards.filter(entry => (progress[entry.id]?.due ?? 0) <= Date.now()).length, [progress])
  function grade(got: boolean) {
    const streak = got ? (progress[card.id]?.streak ?? 0) + 1 : 0
    const dueDate = Date.now() + (got ? 86400000 * Math.min(30, 2 ** (streak - 1)) : 60_000)
    const updated = { ...progress, [card.id]: {due: dueDate, streak} }
    setProgress(updated)
    const upcoming = data.cards.slice(index + 1).concat(data.cards.slice(0, index))
    const next = upcoming.find(entry => (updated[entry.id]?.due ?? 0) <= Date.now())
    setIndex(next ? data.cards.indexOf(next) : (index + 1) % data.cards.length)
    setFlipped(false)
  }
  return <div className="flashcards practice-card">
    <div className="row-wrap between"><span className="eyebrow"><Layers size={16}/> {due} due · {data.cards.length} total</span><label>Choose a card <select value={index} onChange={event => { setIndex(Number(event.target.value)); setFlipped(false) }}>{data.cards.map((entry, position) => <option value={position} key={entry.id}>{entry.id} · {entry.front}</option>)}</select></label></div>
    <div className="flip-face" key={card.id + String(flipped)}><span className="eyebrow">{card.id} · {flipped ? 'Answer' : 'Prompt'}</span><p><Text text={flipped ? card.back : card.front} onCase={onCase}/></p></div>
    <div className="row-wrap"><button className="primary" onClick={() => setFlipped(!flipped)}>Flip card<RotateCcw size={16}/></button>
    <button disabled={!flipped} onClick={() => grade(false)} className="small-button">Again</button><button disabled={!flipped} onClick={() => grade(true)} className="small-button">Got it<Check size={16}/></button></div>
  </div>
}

export function Practice({ jump, onCase, initial = '' }: { jump: Jump; onCase: OpenCase; initial?: string }) {
  const [tab, setTab] = useState(initial.startsWith('F') ? 'Flashcards' : /^S\d/.test(initial) ? 'Scenarios' : 'Quiz')
  return <><div className="segmented practice-tabs">{['Quiz', 'Flashcards', 'Scenarios'].map((name, index) => <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name} <span>{[data.quiz.length, data.cards.length, data.scenarios.length][index]}</span></button>)}</div>
    {tab === 'Quiz' && <div className="practice-list">{data.quiz.map(item => <details key={item.id} id={'practice-' + item.id} open={initial === item.id || undefined}><summary><span className="eyebrow">{item.id}</span>{item.question}</summary><Quiz item={item} jump={jump} onCase={onCase}/></details>)}</div>}
    {tab === 'Flashcards' && <Flashcards initial={initial} onCase={onCase}/>}
    {tab === 'Scenarios' && <div className="practice-list">{data.scenarios.map(item => <article key={item.id} id={'practice-' + item.id} className="practice-card"><span className="eyebrow">{item.id} · Teaching scenario</span><h3><Text text={item.title} onCase={onCase}/></h3><p><Text text={item.prompt} onCase={onCase}/></p><details open={initial === item.id || undefined}><summary>Reveal analysis</summary><p><Text text={item.analysis} onCase={onCase}/></p><References ids={item.refs} jump={jump}/></details></article>)}</div>}
  </>
}
