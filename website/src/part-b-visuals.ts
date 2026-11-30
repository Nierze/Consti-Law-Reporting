export const lectureArt = {
  constitution: new URL('./assets/part-b/constitution.jpg', import.meta.url).href,
  reading: new URL('./assets/part-b/reading.jpg', import.meta.url).href,
  assembly: new URL('./assets/part-b/assembly.jpg', import.meta.url).href,
  ballot: new URL('./assets/part-b/ballot.jpg', import.meta.url).href,
  broadcast: new URL('./assets/part-b/broadcast.jpg', import.meta.url).href,
}

type Symbol = 'text' | 'vote' | 'court' | 'people' | 'assembly' | 'clock' | 'split' | 'radio' | 'check'
type Visual = {
  layout: 'sequence' | 'comparison' | 'brief' | 'metrics'
  symbols: Symbol[]
  art?: keyof typeof lectureArt
  vote?: {caption: string; groups: [{count: number; label: string}, {count: number; label: string}]}
  window?: true
}

export const lectureVisuals: Partial<Record<string, Visual>> = {
  B1: {layout: 'sequence', art: 'constitution', symbols: ['text', 'assembly', 'vote']},
  B2: {layout: 'brief', art: 'reading', symbols: ['text', 'split']},
  B3: {layout: 'sequence', symbols: ['assembly', 'people', 'vote']},
  B4: {layout: 'comparison', symbols: ['text', 'split', 'assembly']},
  B5: {layout: 'brief', symbols: ['text', 'split', 'court'], vote: {caption: 'Lambino · vote on dismissal', groups: [{count: 8, label: 'Dismiss'}, {count: 7, label: 'Dissent'}]}},
  B6: {layout: 'brief', art: 'assembly', symbols: ['assembly', 'split']},
  B7: {layout: 'brief', symbols: ['vote', 'court', 'check']},
  B8: {layout: 'sequence', symbols: ['assembly', 'court', 'text']},
  B9: {layout: 'comparison', art: 'reading', symbols: ['people', 'split', 'assembly']},
  B10: {layout: 'comparison', symbols: ['assembly', 'people', 'vote']},
  B11: {layout: 'metrics', symbols: ['people', 'people', 'check']},
  B12: {layout: 'brief', symbols: ['text', 'court', 'check']},
  B13: {layout: 'sequence', symbols: ['text', 'check', 'split']},
  B14: {layout: 'brief', symbols: ['text', 'court', 'assembly'], vote: {caption: 'Sanidad · vote on dismissal', groups: [{count: 8, label: 'Dismiss'}, {count: 2, label: 'Dissent'}]}},
  B15: {layout: 'sequence', art: 'assembly', symbols: ['people', 'text', 'vote']},
  B16: {layout: 'brief', symbols: ['vote', 'court', 'radio']},
  B17: {layout: 'sequence', symbols: ['text', 'court', 'vote']},
  B18: {layout: 'sequence', symbols: ['court', 'clock', 'check']},
  B19: {layout: 'brief', art: 'broadcast', symbols: ['radio', 'check', 'court']},
  B20: {layout: 'comparison', art: 'ballot', window: true, symbols: ['assembly', 'people']},
  B21: {layout: 'brief', symbols: ['text', 'court', 'check'], vote: {caption: 'Javellana · vote on dismissal', groups: [{count: 6, label: 'Dismiss'}, {count: 4, label: 'Against dismissal'}]}},
  B22: {layout: 'sequence', symbols: ['split', 'assembly', 'vote']},
  B23: {layout: 'sequence', symbols: ['text', 'split', 'court']},
  B24: {layout: 'comparison', symbols: ['text', 'split', 'assembly']},
  B25: {layout: 'comparison', symbols: ['assembly', 'people', 'vote']},
  B26: {layout: 'comparison', symbols: ['text', 'check', 'court']},
  B27: {layout: 'comparison', symbols: ['assembly', 'text', 'court']},
  B28: {layout: 'sequence', symbols: ['people', 'assembly', 'vote']},
  B29: {layout: 'sequence', symbols: ['radio', 'text', 'court']},
  B30: {layout: 'sequence', symbols: ['court', 'vote', 'check']},
  B31: {layout: 'comparison', window: true, symbols: ['clock', 'check', 'vote']},
  B32: {layout: 'comparison', symbols: ['people', 'split', 'court']},
}

export const ratificationDays = [0, 60, 90] as const
