import { data } from './data'

const aliases: Record<string, string[]> = {
  'Constituted (legislative) power': ['constituted power', 'derivative legislative power'],
  'Constituent assembly (Con-Ass)': ['constituent assembly', 'Con-Ass'],
  'ConCon (constitutional convention)': ['ConCon', 'Con-Con', 'constitutional convention', 'constitutional conventions'],
  Amendment: ['amendments'],
  Revision: ['revisions'],
  "People's initiative (on the Constitution)": ["people's initiative", 'constitutional initiative', 'constitutional initiatives'],
  'Initiative (statutory or local)': ['local initiative', 'local initiatives', 'statutory initiative', 'statutory initiatives'],
  Initiative: ['initiatives', 'legislative initiative'],
  Referendum: ['referenda', 'referendums'],
  Plebiscite: ['plebiscites'],
  Recall: ['recalls'],
  'Preparatory Recall Assembly (PRA)': ['preparatory recall assembly', 'preparatory recall assemblies', 'PRA', 'PRAs'],
  'Registered voter': ['registered voters'],
  'Legislative district': ['legislative districts'],
  'Enabling (implementing) law': ['enabling law', 'enabling legislation', 'implementing law', 'implementing legislation'],
  'Non-delegation': ['nondelegation'],
  'Full-text rule': ['full text rule', 'full-text requirement', 'full text requirement'],
  'Political question': ['political questions', 'political question doctrine'],
  Justiciable: ['justiciability'],
  'Con-Com': ['ConCom', '1986 Constitutional Commission'],
  RBH: ['R.B.H.', 'Resolution of Both Houses', 'Resolutions of Both Houses'],
  GAA: ['General Appropriations Act'],
  Sanggunian: ['sanggunians'],
  'Temporary restraining order (TRO)': ['temporary restraining order', 'temporary restraining orders', 'TRO', 'TROs'],
  'Obiter dictum': ['obiter dicta'],
  Fallo: ['dispositive portion', 'dispositive part'],
  'Concurring opinion': ['concurring opinions'],
  Dissent: ['dissents', 'dissenting opinion', 'dissenting opinions'],
  'Fair submission': ['fair and proper submission', 'proper submission'],
  'Single plebiscite': ['single plebiscite rule'],
}

export function lookupKey(text: string) {
  return text.toLowerCase().replace(/’/g, "'").replace(/[‐‑–]/g, '-')
}

export const glossaryTerms = new Map(data.glossary.flatMap(entry =>
  [entry.term, ...(aliases[entry.term] ?? [])].map(label => [lookupKey(label), entry] as const),
))
