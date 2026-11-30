import json from './generated.json'
import research from './research.generated.json'

type PartBLecture = typeof json.partBSlides[number]['partB']
type BaseSlide = Omit<typeof json.slides[number], 'sourceIds' | 'correctionIds'> & { sourceIds: string[]; correctionIds: number[] }
export type Slide = BaseSlide & { partB?: PartBLecture }
export const data = { ...json, ...research } as Omit<typeof json, 'slides'> & typeof research & { slides: Slide[] }
export type Case = typeof data.cases[number]
export type QuizItem = typeof data.quiz[number]
export type Source = typeof data.sources[number]
export const deckOptions = [
  {id: 'partB', label: 'Part B', title: 'Part B · Amendment and revision', slug: 'part-b'},
  {id: 'short', label: 'Short', title: 'Short deck', slug: 'short'},
  {id: 'full', label: 'Full', title: 'Full deck', slug: 'full'},
] as const
export type DeckKind = typeof deckOptions[number]['id']
export const slides = Object.fromEntries([...data.slides, ...data.partBSlides].map(slide => [slide.id, slide])) as Record<string, Slide>
export const syllabus = [
  ['a', 'Framework', 'T1'], ['a.i', 'Constituent power', 'X1'], ['a.ii', 'Electoral power', 'E1'],
  ['a.iii', 'Initiative & referendum', 'I1'], ['a.iv', 'Recall', 'R1'], ['b', 'Amendment procedure', 'X6'], ['b.i', 'Lambino', 'L1'],
] as const
export const partBTopics = [['b', 'Overview'], ['b.i', 'Generally'], ['b.ii', 'Proposal'], ['b.iii', 'Ratification']] as const
export const sectionLabel = (slide: Slide) => slide.partB?.group ?? syllabus.find(([code]) => code === slide.syllabus)?.[1] ?? (slide.id[0] === 'C' ? 'Closing' : 'Opening')
export const getDeck = (deck: DeckKind) => data[deck].map(id => slides[id])
export const deckOption = (kind: DeckKind) => deckOptions.find(option => option.id === kind) ?? deckOptions[0]
export const sourceFor = (slide: Slide) => data.sources.filter(source => slide.sourceIds.includes(source.id))
export const isQuote = (quote: string) => !/^(?:none|n\/a)(?:$|\s*\()/i.test(quote)
export const plain = (text: string) => text.replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g, '$1').replace(/\*\*([^*]+)\*\*|\*([^*]+)\*/g, (_, bold, italic) => bold ?? italic)
export function projectionLead(slide: Slide) {
  if (['E14', 'I18', 'L12'].includes(slide.id)) return slide.takeaway
  const key = plain(slide.key)
  if (key.split(/\s+/).length <= 26) return slide.key
  return slide.takeaway
}

export function featuredQuote(slide: Slide) {
  if (!isQuote(slide.quote)) return ''
  const matches = [...slide.quote.matchAll(/"[^"]*"/g)]
  return matches.find(match => match[0].length >= 28 && match[0].length <= 200 && match[0].split(/\s+/).length <= 25)?.[0] ?? ''
}

export type Seat = { name: string; vote: number; opinion: string; sufficient?: boolean }
export const lambinoSeats: Seat[] = [
  {name: 'Carpio', vote: 0, opinion: 'Ponente'}, {name: 'Panganiban', vote: 0, opinion: 'Separate concurrence', sufficient: true},
  {name: 'Ynares-Santiago', vote: 0, opinion: 'Separate concurrence in the result', sufficient: true},
  {name: 'Sandoval-Gutierrez', vote: 0, opinion: 'Concurring opinion'}, {name: 'Austria-Martinez', vote: 0, opinion: 'Joined the majority'},
  {name: 'Carpio-Morales', vote: 0, opinion: 'Joined the majority'}, {name: 'Callejo', vote: 0, opinion: 'Concurring opinion'},
  {name: 'Azcuna', vote: 0, opinion: 'Separate opinion', sufficient: true},
  ...['Puno', 'Quisumbing', 'Corona', 'Tinga', 'Chico-Nazario', 'Garcia', 'Velasco'].map(name => ({name, vote: 1, opinion: ['Garcia', 'Velasco'].includes(name) ? 'Joined Puno’s dissent' : 'Dissent', sufficient: true})),
]
export const santiagoSeats: Seat[] = [
  ...['Davide', 'Narvasa', 'Regalado', 'Romero', 'Bellosillo', 'Kapunan', 'Hermosisima', 'Torres'].map(name => ({name, vote: 0, opinion: name === 'Davide' ? 'Ponente' : 'Joined the majority'})),
  ...['Puno', 'Francisco', 'Panganiban', 'Melo', 'Mendoza'].map(name => ({name, vote: 1, opinion: ['Melo', 'Mendoza'].includes(name) ? 'Joined separate opinions' : 'Separate opinion'})),
  {name: 'Vitug', vote: 2, opinion: 'Would not rule on adequacy'}, {name: 'Padilla', vote: 3, opinion: 'Took no part'},
]
export const channels = [
  {id: 'X2', title: 'Constituent power', article: 'Art. XVII'},
  {id: 'E1', title: 'Electoral power', article: 'Art. V'},
  {id: 'I1', title: 'Initiative & referendum', article: 'Art. VI'},
  {id: 'R1', title: 'Recall', article: 'Art. X'},
]
export const procedure = [
  {title: 'Congress', article: '§1(1)', detail: '¾ of all members', target: 'X2'},
  {title: 'Constitutional convention', article: '§1(2), §3', detail: '⅔ to call, or majority to ask voters', target: 'X4'},
  {title: 'People’s initiative', article: '§2', detail: '12% nationwide · 3% per district', target: 'I8'},
]
export const games = {
  sort: [
    {text: 'Replace the bicameral Congress with a unicameral parliament.', answer: 1, ref: 'L9'},
    {text: 'Alter one specific, separable provision while keeping the basic governmental plan.', answer: 0, ref: 'X10'},
    {text: 'Shift from presidential to parliamentary government.', answer: 1, ref: 'L8'},
  ],
  ballot: [
    {text: 'Registered voters propose a new national statute.', answer: 0, ref: 'I5'},
    {text: 'Voters accept or reject an ordinance already passed by their local legislative body.', answer: 1, ref: 'I15'},
    {text: 'Voters decide whether to ratify a proposed constitutional amendment.', answer: 2, ref: 'X4'},
  ],
}
