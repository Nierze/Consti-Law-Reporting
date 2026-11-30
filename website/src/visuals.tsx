import { useState } from 'react'
import { CircleCheck, ChevronRight, CircleAlert, LockKeyhole, RotateCcw, Gavel, Vote, Landmark, ScrollText } from 'lucide-react'
import { m } from 'motion/react'
import { channels, data, games, lambinoSeats, procedure, santiagoSeats, slides } from './data'
import { Badges, References, Text, type Jump } from './shared'

const channelIcons = [Landmark, Vote, ScrollText, Gavel]
export function Streams({ jump }: { jump: Jump }) {
  return <figure className="streams diagram">
    <div className="diagram-top"><span>CONSTITUTIONAL MAP</span><span>ART. II, §1</span></div>
    <div className="stream-origin">The sovereign people</div>
    <svg className="stream-lines" viewBox="0 0 400 75" preserveAspectRatio="none" aria-hidden="true">
      {[50, 150, 250, 350].map((x, i) => <path key={x} style={{ animationDelay: i * 100 + 'ms' }} pathLength="1" d={`M200 0 C200 42 ${x} 24 ${x} 75`}/>)}
    </svg>
    <div className="stream-channels">{channels.map((entry, index) => {
      const Icon = channelIcons[index]
      return <button key={entry.id} onClick={() => jump(entry.id)}><Icon aria-hidden="true" size={20}/><strong>{entry.title}</strong><small>{entry.article}</small></button>
    })}</div>
    <svg className="stream-lines return-lines" viewBox="0 0 400 75" preserveAspectRatio="none" aria-hidden="true">
      {[50, 150, 250, 350].map((x, i) => <path key={x} style={{ animationDelay: 460 + i * 100 + 'ms' }} pathLength="1" d={`M${x} 0 C${x} 48 200 32 200 75`}/>)}
    </svg>
    <button className="stream-origin" onClick={() => jump('E12')}>COMELEC <small>ADMINISTERS</small></button>
    <figcaption>Article IX-C, §2(1)</figcaption>
  </figure>
}

export function Procedure({ jump }: { jump: Jump }) {
  const [route, setRoute] = useState(0)
  return <figure className="diagram procedure">
    <div className="diagram-top"><span>PROPOSAL TO RATIFICATION</span><span>ART. XVII</span></div>
    <div className="branch-grid">{procedure.map((entry, index) => <button className="branch" aria-pressed={route === index} key={entry.title} onClick={() => setRoute(index)}><small>{entry.article}</small><strong>{entry.title}</strong><span>{entry.detail}</span>{index === 2 && <span className="blocked"><LockKeyhole size={13}/> Enabling law needed</span>}</button>)}</div>
    <svg className="branch-lines" viewBox="0 0 300 56" preserveAspectRatio="none" aria-hidden="true">
      {[50, 150, 250].map((x, index) => <path className={route === index ? (index === 2 ? 'selected stalled' : 'selected') : ''} key={x} pathLength="1" d={`M${x} 0 Q${x} 27 150 42 L150 56`}/>)}
    </svg>
    <div className="flow-foot" key={route}><strong>{route === 2 ? '60–90 days after certification' : '60–90 days after approval'}</strong><span>{route === 2 ? 'The clock starts only if COMELEC can certify the petition under a valid enabling law.' : 'Ratification by majority of votes cast in a plebiscite'}</span></div>
    <figcaption><button className="inline-link" onClick={() => jump(procedure[route].target)}>Read the selected route</button></figcaption>
  </figure>
}

export function Gates({ jump }: { jump: Jump }) {
  const [stage, setStage] = useState(0)
  const gateText = ['Petition filed', 'Full text on or attached to the signed petition', 'Amendment or revision?']
  const explanations = ['Run the two tests independently.', 'The signature sheet lacked the full text.', 'Quantitative: 105 provisions. Qualitative: a new governmental plan.']
  return <figure className="diagram gates">
    <div className="diagram-top"><span>LAMBINO’S TWO GATES</span><span>G.R. NO. 174153</span></div>
    <div className="gate-steps">{gateText.map((text, index) => <button key={text} className="gate" aria-pressed={stage === index} onClick={() => setStage(index)}>
      <span className="gate-number">{index + 1}{stage === index && <m.span layoutId="petition" className="petition-token" aria-hidden="true"/>}</span>
      <strong>{text}</strong></button>)}</div>
    <p className="gate-result" aria-live="polite">{stage > 0 ? <CircleAlert size={18}/> : <ScrollText size={18}/>} {explanations[stage]}</p>
    <div className="row-wrap"><button className="small-button" onClick={() => setStage((stage + 1) % 3)}>{stage === 2 ? 'Restart' : stage === 0 ? 'Run the petition' : 'Test the second gate'}{stage === 2 ? <RotateCcw size={14}/> : <ChevronRight size={14}/>}</button><button className="inline-link" onClick={() => jump(stage === 1 ? 'L5' : 'L9')}>Read the holding</button></div>
  </figure>
}

export function Bench({ santiago = false }: { santiago?: boolean }) {
  const [variant, setVariant] = useState(0)
  const [selected, setSelected] = useState('')
  const seats = santiago ? santiagoSeats : lambinoSeats
  const opinionTally = !santiago && variant === 1
  const categories = santiago ? ['Inadequate', 'Sufficient', 'Would not rule', 'Took no part'] : opinionTally ? ['Stated sufficient', 'Outside the ten'] : ['Dismissal', 'Dissent']
  const voteFor = (seat: typeof seats[number]) => opinionTally ? (seat.sufficient ? 0 : 1) : seat.vote
  const active = seats.find(seat => seat.name === selected)
  return <figure className="diagram bench">
    <div className="diagram-top"><span>{santiago ? 'SANTIAGO' : 'LAMBINO'} · EN BANC</span><span>15 SEATS</span></div>
    <div className="bench-head"><div className="vote-number">{santiago ? (variant ? '6–6' : '8–5–1') : opinionTally ? '10' : '8–7'}</div>
      <div className="segmented"><button type="button" aria-pressed={!variant} onClick={() => setVariant(0)}>{santiago ? 'Decision' : 'Dismissal'}</button><button type="button" aria-pressed={!!variant} onClick={() => setVariant(1)}>{santiago ? 'Reconsideration' : 'R.A. 6735 tally'}</button></div></div>
    {santiago && variant ? <div className="santiago-mr"><p>June 10, 1997 · 6–6. Vitug held the issue unripe. Torres inhibited. Hermosisima switched. The motions were denied for lack of sufficient votes.</p><Badges values={['SECONDARY-VIA-OPINION']}/></div> :
      <div className="seats" aria-label="Justices and their votes">{seats.map((seat, index) => <button key={seat.name} className={`seat vote-${voteFor(seat)}`} aria-label={`${String(index + 1).padStart(2, '0')} · ${seat.name}: ${categories[voteFor(seat)]}`} aria-pressed={seat.name === selected} onMouseEnter={() => setSelected(seat.name)} onFocus={() => setSelected(seat.name)} onClick={() => setSelected(seat.name)}>{String(index + 1).padStart(2, '0')}</button>)}</div>}
    {!(santiago && variant) && <><div className="seat-legend">{categories.map((category, index) => <span key={category}><i className={`vote-${index}`}/>{seats.filter(seat => voteFor(seat) === index).length} {category}</span>)}</div>
      <p className="seat-detail">{active ? `${active.name} · ${categories[voteFor(active)]}${opinionTally ? '' : ' · ' + active.opinion}` : 'Select a seat to read the Justice’s position.'}</p></>}
    <figcaption>{opinionTally ? <span className="blocked"><CircleAlert size={15}/> Opinion tally from the Nov. 21, 2006 release. The ponencia did not decide sufficiency. <Badges values={['SECONDARY']}/></span> : santiago ? 'The March 1997 tally concerns adequacy. Padilla took no part.' : 'Use the opinions for the vote. The LawPhil concurrence line is a misprint.'}</figcaption>
  </figure>
}

export function Recall({ jump, historical = false }: { jump: Jump; historical?: boolean }) {
  const [after, setAfter] = useState(!historical)
  const [showProcess, setShowProcess] = useState(false)
  const grid = data.tables.find(table => table.id === 4)!.grids[0]
  const thresholds = [['25%', 'Up to 20,000', ''], ['20%', '20,000–75,000', '5,000 minimum'], ['15%', '75,000–300,000', '15,000 minimum'], ['10%', 'Over 300,000', '45,000 minimum']]
  return <figure className="diagram recall">
    <div className="diagram-top"><span>HOW A RECALL BEGINS</span><span>R.A. 9244</span></div>
    <div className="segmented"><button aria-pressed={!after} onClick={() => setAfter(false)}>Before 2004</button><button aria-pressed={after} onClick={() => setAfter(true)}>After R.A. 9244</button></div>
    <p>{grid.rows[0][after ? 2 : 1]}</p>
    <div className="thresholds" key={String(after)}>{(after ? thresholds : [['25%', 'Flat petition threshold', 'PRA also available']]).map(([num, label, minimum]) => <div key={num}><strong>{num}</strong><span>{label}</span><small>{minimum}</small></div>)}</div>
    <figcaption>{after ? 'The bands overlap at exactly 20,000 and 75,000.' : 'Angobung applied the original Local Government Code.'} <button className="inline-link" onClick={() => jump(after ? 'R6' : 'R8')}>Read the rule</button></figcaption>
    {after && <><button className="small-button process-button" aria-expanded={showProcess} onClick={() => setShowProcess(!showProcess)}>{showProcess ? 'Hide process' : 'Trace the process'}</button>
      {showProcess && <ol className="swimlanes">
        <li><strong>Petitioners</strong><span>File a voter petition supported by the applicable threshold.</span></li>
        <li><strong>COMELEC</strong><span>Certify signatures within 15 days, notify the official, publish for three weeks, and post for 10–20 days.</span></li>
        <li><strong>COMELEC</strong><span>Verify and resolve challenges within 15 days.</span></li>
        <li><strong>Official</strong><span>Automatically becomes a candidate and may not resign during recall.</span></li>
        <li><strong>Voters</strong><span>Vote in 30 days for barangay, city or municipality, or 45 days for province, after completion of the procedure.</span></li>
        <li><strong>COMELEC</strong><span>Proclaim the highest vote-getter. Recall takes effect on election and proclamation of a successor.</span></li>
      </ol>}</>}
  </figure>
}

export function Hierarchy({ jump }: { jump: Jump }) {
  return <figure className="diagram hierarchy">
    <div className="diagram-top"><span>POPULAR SOVEREIGNTY</span><Badges values={['SYNTHESIS']}/></div>
    <div className="hierarchy-layers"><strong>The sovereign people</strong><button onClick={() => jump('X2')}>Constituent power · Art. XVII</button>
      <div><button onClick={() => jump('I1')}>Initiative & referendum · Art. VI</button><button onClick={() => jump('R1')}>Recall · Art. X</button></div>
      <button onClick={() => jump('E1')}>Electoral power · Art. V</button></div>
    <figcaption>Art. XVII, §2 bridges constituent and reserved powers. <button className="inline-link" onClick={() => jump('E12')}>COMELEC administers all.</button></figcaption>
  </figure>
}

export function Exercise({ kind, jump }: { kind: 'sort' | 'ballot'; jump: Jump }) {
  const items = games[kind]
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState<number | null>(null)
  const item = items[index]
  const options = kind === 'sort' ? ['Amendment', 'Revision'] : ['Initiative', 'Referendum', 'Plebiscite']
  return <figure className="diagram exercise">
    <div className="diagram-top"><span>{kind === 'sort' ? 'AMENDMENT OR REVISION?' : 'WHICH VOTE IS THIS?'}</span><span>{index + 1} / {items.length}</span></div>
    <p draggable={kind === 'sort'} className="exercise-prompt" onDragStart={event => event.dataTransfer.setData('text/plain', item.text)}>{item.text}</p>
    <div className="row-wrap">{options.map((label, position) => <button className="branch" key={label} aria-pressed={answer === position} onDragOver={event => { if (kind === 'sort') event.preventDefault() }} onDrop={event => { event.preventDefault(); if (kind === 'sort' && event.dataTransfer.getData('text/plain') === item.text) setAnswer(position) }} onClick={() => setAnswer(position)}>{label}</button>)}</div>
    {answer !== null && <div className="exercise-answer" aria-live="polite"><p>{answer === item.answer ? <CircleCheck size={17}/> : <CircleAlert size={17}/>} <strong>{options[item.answer]}.</strong> <Text text={slides[item.ref].takeaway}/></p><References ids={[item.ref]} jump={jump}/><button className="small-button" onClick={() => { setIndex((index + 1) % items.length); setAnswer(null) }}>Next example</button></div>}
  </figure>
}

export function DoctrineSequence({ jump }: { jump: Jump }) {
  const [index, setIndex] = useState(0)
  const milestones = [
    ['19 Mar. 1997', '8–5–1 on adequacy; one Justice took no part.', 'I11'],
    ['10 Jun. 1997', '6–6 on reconsideration; denied for lack of votes.', 'I12'],
    ['23 Sept. 1997', 'PIRMA found no grave abuse. Seven favored no re-examination and five favored re-examination.', 'I12'],
    ['25 Oct. 2006', 'Lambino declined to revisit Santiago.', 'L11'],
    ['21 Nov. 2006', 'Ten Justices said R.A. 6735 sufficed, according to the release.', 'L14'],
    ['18 Mar. 2026', 'COMELEC still excluded constitutional initiatives from the lifting of the suspension, as reported.', 'I17'],
  ]
  const [date, summary, ref] = milestones[index]
  return <figure className="diagram doctrine">
    <div className="diagram-top"><span>SANTIAGO’S SUBSEQUENT HISTORY</span><span>D4</span></div>
    <div className="row-wrap">{milestones.map(([value], position) => <button key={value} className="branch" aria-pressed={index === position} onClick={() => setIndex(position)}>{value}</button>)}</div>
    <p aria-live="polite" key={date}>{summary}</p>
    <Badges values={slides[ref].badges}/><References ids={[ref]} jump={jump}/>
  </figure>
}
