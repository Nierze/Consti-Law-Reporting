import { Clock3, FileText, Gavel, Landmark, ListChecks, Radio, Split, Users, Vote } from 'lucide-react'
import type { Slide } from './data'
import { lectureArt, lectureVisuals, ratificationDays } from './part-b-visuals'
import { Text, type OpenCase } from './shared'

const symbols = {text: FileText, vote: Vote, court: Gavel, people: Users, assembly: Landmark, clock: Clock3, split: Split, radio: Radio, check: ListChecks}

export function LectureVisual({ id, panels, onCase }: { id: string; panels: NonNullable<Slide['partB']>['panels']; onCase: OpenCase }) {
  const visual = lectureVisuals[id]
  const {art, vote, window: timing} = visual ?? {}
  return <div className={`lecture-visual lecture-${visual?.layout ?? 'brief'}`}>
    {art && <img className="lecture-art" src={lectureArt[art]} width={1200} height={800} alt=""/>}
    {vote && <figure className="lecture-vote">
      <figcaption>{vote.caption}</figcaption>
      <div className="lecture-vote-groups">{vote.groups.map(({count, label}) => <div className="lecture-vote-group" key={label} style={{flexGrow: count}}>
        <p><strong>{count}</strong> <span>{label}</span></p>
        <div aria-hidden="true" className="lecture-seats">{Array.from({length: count}, (_, index) => <i key={index}/>)}</div>
      </div>)}</div>
    </figure>}
    {timing && <div className="lecture-calendar" role="group" aria-label="Plebiscite timing">
      <div className="lecture-window" aria-hidden="true"/>
      {ratificationDays.map(day => <span key={day}>Day {day}</span>)}
    </div>}
    <dl className="lecture-panels">{panels.map((panel, index) => {
      const Icon = symbols[visual?.symbols[index] ?? 'text']
      return <div className="lecture-panel" key={panel.label}>
        <dt><span className="lecture-symbol" aria-hidden="true"><Icon/></span>{panel.label}</dt><dd><Text text={panel.detail} onCase={onCase}/></dd>
      </div>
    })}</dl>
  </div>
}
