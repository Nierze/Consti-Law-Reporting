import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const input = new URL('../../output/', import.meta.url)
const read = name => readFileSync(new URL(name, input), 'utf8').replace(/\r\n/g, '\n')
const body = text => text.replace(/^---\n[\s\S]*?\n---\n/, '').trim()
const readme = read('00_README_for_next_agent.md')
const outline = read('01_outline.md')
const caseFile = read('03_case_digests.md')
const timelineFile = read('04_timeline.md')
const tableFile = read('05_comparison_tables.md')
const practiceFile = read('06_interactive_ideas.md')
const bibliography = read('07_sources_and_citations.md')
const report = readFileSync(new URL('../../reports/Constituent power Philippine Constitution.md', import.meta.url), 'utf8').trim()
const asOf = readme.match(/^as_of: (\S+)/m)[1]
const caveat = 'No verified Cha-cha action was found from June 1 to November 25, 2026. Absence of results is not proof of absence.'

function split(inputText, heading) {
  const matches = [...inputText.matchAll(heading)]
  return matches.map((match, index) => ({
    groups: match.slice(1),
    body: inputText.slice(match.index + match[0].length, matches[index + 1]?.index).trim(),
  }))
}
function tabs(inputText) {
  return [...inputText.matchAll(/^(\|[^\n]+\|\n)(\|[\s|:-]+\|\n)((?:^\|[^\n]*\|[ \t]*(?:\n|$))+)/gm)].map(match => {
    const cells = line => line.trim().slice(1, -1).split(/(?<!\\)\|/).map(value => value.trim())
    const head = cells(match[1])
    const rows = match[3].trimEnd().split('\n').map(cells)
    rows.forEach(row => assert.equal(row.length, head.length, row.join(' | ')))
    return { head, rows }
  })
}
function fields(inputText) {
  return split(inputText, /^- \*\*(.+?):\*\*[ \t]*/gm)
    .map(({ groups: [label], body }) => ({ label, text: body.replace(/\n+---\s*$/, '').trim() }))
}
const links = text => [...new Set([...text.matchAll(/https?:\/\/[^\s<>"|\]]+/g)].map(match => match[0].replace(/[).,;]+$/, '')))]
const forbidden = url => /juris\.ph\/case\/|officialgazette\.gov\.ph|journals\.sagepub\.com|scribd\.com|yolasite\.com|senate\.gov\.ph|inquirer\.net|manilastandard\.|malaya\.|rappler\.com/i.test(url)
const safeText = text => {
  for (const url of links(text).filter(forbidden)) text = text.replaceAll(url, '[link withheld by source policy]')
  return text
}
const labels = text => [...new Set(text.match(/VERIFIED-QUOTED-IN-DECISION|VERIFIED-PRIMARY|SECONDARY(?:-VIA-OPINION)?|UNVERIFIED|SYNTHESIS|\bVERIFIED-QUOTED\b|\bVERIFIED\b/g) ?? [])]
const sourceParts = split(bibliography, /^## Part (\d+): (.+)$/gm)
const sources = sourceParts.flatMap(({ groups: [part, group], body }) => {
  const [table] = tabs(body + '\n')
  assert(table, group)
  return table.rows.map((raw, index) => {
    const cells = raw.map(safeText)
    const at = table.head.indexOf('Status')
    const status = at === -1 ? '' : cells[at]
    const urls = part === '8' ? [] : links(raw.join(' ')).filter(url => !forbidden(url))
    return { id: `S${part}-${index + 1}`, part: Number(part), group, title: cells[0], head: table.head, cells, status, badges: labels(status), urls }
  })
})
const sections = split(outline, /^## Section (\d+): (.+)$/gm).map(({ groups: [id, title], body }) => ({ id: Number(id), title, rows: tabs(body + '\n')[0].rows }))
const sectionsByPrefix = { O: 'all', T: 'a', I: 'a.iii', R: 'a.iv', L: 'b.i', E: 'a.ii', C: 'all' }
const correctionsText = readme.split('Six headline corrections')[1].split('Rule for conflicts')[0]
const corrections = [...correctionsText.matchAll(/^(?:\d+\. |\- )(.+)$/gm)].map((match, index) => {
  const text = safeText(match[1])
  const mapped = [
    'X2 X3', 'L1 L5 L11 L12 L14 I9', 'E1 E2', 'I11 I18', 'X13 X14', 'X18 R14 E13',
    'X9', 'I6 I10', 'I16', 'I14 R11', 'T3', 'R8 R14', 'L12 L13', 'L2 L16',
    'I17', 'X16 X18', 'L13', 'L1', 'R12 R14', 'E14 I18', 'I18 E11',
  ]
  const brief = [
    'Article XVII, §1 lists Congress and a convention. People’s initiative is under §2.',
    'Lambino dismissed 8–7 and requires full text. “Complete in itself” is Santiago’s test.',
    'The syllabus cites Art. IV. The 1987 Constitution places suffrage in Art. V and citizenship in Art. IV.',
    'Santiago ordered dismissal of the Delfin petition. The digest in the research log reverses the majority holding.',
    'Mendoza’s 96 Phil. L.J. 467–474 lecture essay argues for a joint sitting with separate voting. It does not discuss Lambino or Santiago.',
    'Consult the verification notes for gaps in the record of recent developments.',
  ][index] ?? text.split(/[.;] /)[0]
  return { id: index + 1, text, brief, slideIds: (mapped[index] ?? 'C2').split(' ') }
})
const recent = new Set(['X16', 'X18', 'L16', 'I16', 'I17', 'R14', 'E13', 'C3'])
const caseFiles = split(caseFile, /^### (\d+)\. (.+)$/gm)
const cases = caseFiles.map(({ groups: [id, title], body }) => {
  const entries = split(body.split('\n---')[0], /^- \*\*(.+?)\*\*(?:,)?[ \t]*/gm)
    .map(({ groups: [label], body }) => ({ label: label.replace(/:$/, ''), text: safeText(body) }))
  const status = entries.find(field => /Verification/i.test(field.label))?.text ?? (id === '25' ? 'VERIFIED-QUOTED-IN-DECISION for Sanchez; UNVERIFIED for Marquez' : '')
  assert(status, title)
  return { id: Number(id), title, fields: entries, status, badges: labels(status), urls: links(entries.filter(field => field.label === 'Source').map(field => field.text).join(' ')) }
})
const reading = readdirSync(input).filter(file => /^02_content_.*\.md$/.test(file))
const parsedSlides = reading.flatMap(file => split(read(file), /^### Slide ([A-Z]\d+): (.+)$/gm).map(({ groups: [id, title], body }) => {
  const entries = Object.fromEntries(fields(body).map(({ label, text }) => [label, text]))
  for (const field of ['Key point', 'Plain-language explanation', 'Quote / provision', 'Citation', 'Status']) assert(entries[field], `${id} missing ${field}`)
  return { id, title, key: entries['Key point'], explanation: entries['Plain-language explanation'], quote: entries['Quote / provision'], citation: safeText(entries.Citation), status: entries.Status, file }
}))
const outlineSlides = sections.flatMap(section => section.rows.map(([id, title, takeaway]) => ({ id, title, takeaway, section: section.id })))
const compiled = new Map(parsedSlides.map(slide => [slide.id, slide]))
assert.equal(compiled.size, parsedSlides.length)
const derived = {
  O1: { explanation: report.split('\n\n')[1].match(/^\*\*(.+?)\*\*/)[1], quote: compiled.get('T1').quote, citation: compiled.get('T1').citation, status: 'SYNTHESIS for framing; VERIFIED-PRIMARY for the provision' },
  O2: { explanation: sections.slice(1, 7).map(section => section.title).join(' → '), citation: 'Master outline and syllabus map' },
  O3: { explanation: report.split('\n\n')[1].match(/^\*\*(.+?)\*\*/)[1], citation: compiled.get('T3').citation },
  C1: { explanation: compiled.get('T13').explanation, citation: compiled.get('T13').citation },
  C2: { explanation: corrections.slice(0, 6).map(item => item.text).join('\n\n'), citation: 'Research handoff, Section 4; consult each correction’s source slide' },
  C3: { explanation: bibliography.split('\n\n')[2], citation: 'Sources and citations, Parts 1–8' },
  C4: { explanation: [compiled.get('L5').key, compiled.get('I9').key, compiled.get('R8').key].join('\n\n'), citation: [compiled.get('L5'), compiled.get('I9'), compiled.get('R8')].flatMap(slide => slide.citation).join(' ; ') },
  C5: { key: 'Class quiz', explanation: 'Answer the classroom question, then reveal the explanation and its source slide.', citation: 'Interactive ideas, Part 1' },
}
const slides = outlineSlides.map(row => {
  const entry = compiled.get(row.id) ?? { key: row.takeaway, quote: 'none', status: 'SYNTHESIS', ...derived[row.id] }
  assert(entry.explanation && entry.citation, row.id)
  const syllabus = row.id.startsWith('X') ? (Number(row.id.slice(1)) <= 5 ? 'a.i' : 'b') : sectionsByPrefix[row.id[0]]
  const badges = labels(entry.status)
  if (!badges.length) badges.push(...(row.id === 'I17' ? ['SECONDARY', 'UNVERIFIED'] : ['UNVERIFIED']))
  return { ...row, ...entry, syllabus, badges, recent: recent.has(row.id), correctionIds: corrections.filter(correction => row.id === 'C2' || correction.slideIds.includes(row.id)).map(correction => correction.id) }
})
const byId = new Map(slides.map(slide => [slide.id, slide]))
const partBFile = readFileSync(new URL('../content/part-b-presentation.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const partBSlides = split(partBFile, /^## ([\w.]+) \| (.+)$/gm).flatMap(({groups: [code, group], body}) =>
  split(body, /^### (B\d+) \| (.+)$/gm).map(({groups: [id, title], body}) => {
    const entry = Object.fromEntries(fields(body).map(({label, text}) => [label, text]))
    for (const field of ['Headline', 'Lead', 'Panels', 'Notes', 'Citation']) assert(entry[field], `${id} missing ${field}`)
    const panels = entry.Panels.split('\n').map(line => {
      const [label, detail] = line.trim().replace(/^- /, '').split(' | ')
      assert(label && detail, `${id} invalid panel`)
      return {label, detail}
    })
    assert(panels.length >= 2 && panels.length <= 3, `${id} needs two or three panels`)
    const caseId = entry.Case ? Number(entry.Case) : null
    const caseItem = cases.find(item => item.id === caseId)
    if (caseId !== null) assert(caseItem?.urls.length, `${id} missing case source`)
    const urls = caseItem ? caseItem.urls.slice(0, 1) : links(entry.Source ?? '')
    assert(urls.length, `${id} missing sources`)
    const syllabus = code.split('.').slice(0, 2).join('.')
    const status = title.startsWith('Assigned reading') ? 'SCHOLARSHIP · Assigned journal reading' : 'VERIFIED-PRIMARY · See cited authority'
    const heading = caseItem ? title : entry.Headline
    return {
      id, title, syllabus, section: 0, key: heading, takeaway: heading, explanation: entry.Notes,
      quote: 'none', citation: safeText([entry.Citation, ...urls].join('\n')), status, badges: [status.split(' · ')[0]], recent: false, correctionIds: [],
      partB: {group, lead: entry.Lead, panels, reference: entry.Citation, caseId, issue: caseItem ? entry.Headline : ''},
    }
  }),
)
const partB = partBSlides.map(slide => slide.id)
const guideFile = readFileSync(new URL('../content/study-guides.md', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
const reportSections = split(report, /^## (.+)$/gm)
const guideResearch = {
  a: reportSections[0].body,
  'a.i': reportSections[1].body.split('\n\n').slice(0, 2).join('\n\n'),
  'a.ii': reportSections[5].body,
  'a.iii': reportSections[3].body,
  'a.iv': reportSections[4].body,
  b: reportSections[1].body.split('\n\n').slice(2).join('\n\n'),
  'b.i': reportSections[2].body,
  'b.ii': reportSections[1].body,
  'b.iii': reportSections[1].body,
}
const guides = split(guideFile, /^## ([\w.]+) \| (.+)$/gm).map(({groups: [code, title], body}) => {
  const readings = body.match(/^Readings: (.+)$/m)[1].split(' ')
  const caseIds = body.match(/^Cases: (.+)$/m)[1].split(' ').map(Number)
  const parts = split(body, /^### (.+)$/gm)
  const recall = parts.pop()
  assert.equal(recall.groups[0], 'Test yourself', title)
  const questions = recall.body.split('\n').map(line => {
    const [prompt, answer] = line.replace(/^- /, '').split(' || ')
    assert(prompt && answer, title)
    return {prompt, answer}
  })
  assert(readings.every(id => byId.has(id)), title)
  assert(caseIds.every(id => cases.some(item => item.id === id)), title)
  assert(parts.length && questions.length >= 2 && guideResearch[code], title)
  const id = 'guide-' + code.replace('.', '-')
  const sections = parts.map(({groups: [heading], body}, index) => {
    const caseSection = heading.match(/^Case (\d+) \| (.+)$/)
    const caseId = caseSection ? Number(caseSection[1]) : null
    if (caseId !== null) assert(caseIds.includes(caseId), `${title}: case ${caseId} missing from Cases`)
    return {id: caseId === null ? id + '-' + (index + 1) : `${id}-case-${caseId}`, heading: caseSection?.[2] ?? heading, body: safeText(body), caseId}
  })
  const firstCase = sections.findIndex(section => section.caseId !== null)
  assert(firstCase === -1 || (firstCase > 0 && sections.slice(firstCase).every(section => section.caseId !== null)), `${title}: explain concepts before cases`)
  return {id, code, title, readings, caseIds, research: safeText(guideResearch[code]), sections, questions}
})
const short = readme.match(/Short path \(about 25 slides\): (.+)\./)[1].split(', ')
const full = [
  ...slides.filter(slide => /^[OT]/.test(slide.id)).map(slide => slide.id),
  ...Array.from({ length: 5 }, (_, index) => `X${index + 1}`),
  ...['E', 'I', 'R'].flatMap(prefix => slides.filter(slide => slide.id.startsWith(prefix)).map(slide => slide.id)),
  ...Array.from({ length: 13 }, (_, index) => `X${index + 6}`),
  ...slides.filter(slide => /^[LC]/.test(slide.id)).map(slide => slide.id),
]
const timeline = split(timelineFile, /^## Era (\d+): (.+)$/gm).map(({ groups: [id, title], body }) => ({
  id: Number(id), title, events: tabs(body + '\n')[0].rows.map(([date, track, event, meaning, status, source]) => ({
    date, track, event, meaning, status, source: safeText(source), badges: labels(status),
  })),
}))
const tables = split(tableFile, /^## Table (\d+): (.+)$/gm).map(({ groups: [id, title], body }) => ({
  id: Number(id), title, body: safeText(body.replace(/\n+---\s*$/, '')), grids: tabs(body + '\n').map(table => ({
    head: table.head, rows: table.rows.map(row => row.map(safeText)),
  })),
}))
const parts = split(practiceFile, /^## Part (\d+): (.+)$/gm)
function refs(text) {
  return [...new Set([...text.matchAll(/\b(?:[OTXLIREC][1-9]\d*)\b/g)].map(match => match[0]).filter(id => byId.has(id)))]
}
const quiz = [...parts[0].body.matchAll(/^\*\*(Q\d+) \((MC|TF|SA)\)\.\*\* (.+)$/gm)].map(([, id, kind, line]) => {
  const match = line.match(/^(.+?) \*\*Answer:(?: (.+?)\.?)?\*\*\s*(.*)$/)
  assert(match, id)
  const [, rawQuestion, correct, explanation] = match
  const options = kind === 'MC' ? [...rawQuestion.matchAll(/\(([a-d])\) (.*?)(?= \([a-d]\) |$)/g)].map(([, key, text]) => ({ key, text })) : kind === 'TF' ? [{key: 'True', text: 'True'}, {key: 'False', text: 'False'}] : []
  const question = kind === 'MC' ? rawQuestion.split(' (a) ')[0] : rawQuestion
  const answer = correct?.replace(/[().]/g, '') ?? ''
  if (options.length) assert(options.some(option => option.key === answer), id)
  return { id, kind, question, options, answer, explanation, refs: refs(line), reported: /\(Reported\.?\)/i.test(line) }
})
const cards = tabs(parts[1].body + '\n')[0].rows.map(([id, front, back]) => ({ id, front, back }))
const scenarios = [...parts[2].body.matchAll(/^\*\*(S\d+): (.+?)\*\* (.+?) \*\*Analysis:\*\* (.+)$/gm)].map(([, id, title, prompt, analysis]) => ({ id, title: title.replace(/\.$/, ''), prompt, analysis, refs: refs(analysis) }))
const diagrams = split(parts[3].body, /^### (D\d+): (.+)$/gm).map(({ groups: [id, title], body }) => ({ id, title, body }))
const glossary = [...readme.split('## 6. Glossary')[1].matchAll(/^- \*\*(.+?):\*\* (.+)$/gm)].map(([, term, definition]) => ({ term, definition }))
const documents = [
  { id: 'report', title: 'Narrative report', text: safeText(report) },
  { id: 'reading-guide', title: 'Research guide and verification notes', text: safeText(body(readme)) },
  { id: 'outline', title: 'Master outline', text: safeText(body(outline)) },
  { id: 'practice-supplement', title: 'Additional teaching activities', text: safeText(parts[4].body) },
]
const expected = { slides: 102, partBSlides: 32, cases: 32, quiz: 35, cards: 38, scenarios: 10, diagrams: 10, tables: 8, timeline: 5, short: 25, full: 102, sources: 106, corrections: 21, glossary: 52, guides: 9 }
const data = { asOf, caveat, slides, partBSlides, sections, partB, short, full, cases, timeline, tables, quiz, cards, scenarios, diagrams, sources, corrections, glossary, documents, guides }
assert.equal(timeline.flatMap(era => era.events).length, 89, 'timeline events count')
assert.equal(tables.flatMap(table => table.grids).length, 9, 'comparison grids count')
for (const [key, count] of Object.entries(expected)) {
  const ids = data[key].map((item, index) => typeof item === 'string' ? item : item.id ?? index)
  assert.equal(ids.length, count, `${key} count`)
  assert.equal(new Set(ids).size, count, `${key} IDs must be unique`)
}
for (const id of [...short, ...full, ...corrections.flatMap(item => item.slideIds)]) assert(byId.has(id), id)
for (const entry of [...slides, ...cases, ...timeline.flatMap(era => era.events)]) assert(entry.badges.length, JSON.stringify(entry))
assert.equal(Object.keys(derived).length + parsedSlides.length, slides.length)
for (const source of sources.filter(source => source.part !== 8)) assert(source.status && source.badges.length, source.title)
for (const slide of [...slides, ...partBSlides]) {
  const direct = links(slide.citation)
  const inherited = refs(slide.citation).flatMap(id => links(byId.get(id).citation))
  const citedNames = [...slide.citation.matchAll(/\b(Lambino|Santiago|Angobung|Gonzales|Sanidad|Kabataan|Macalintal|R\.A\. 9244)(?= text| \(link| v\. |;|$)/g)].map(match => match[1])
  slide.sourceIds = sources.filter(source => source.part !== 8 && (source.urls.some(url => [...direct, ...inherited].includes(url)) ||
    (source.part <= 3 && citedNames.some(name => source.title.startsWith(name) && (name !== 'Macalintal' || slide.citation.includes(source.title.slice(-5, -1))))) ||
    (source.part === 1 && source.title.startsWith('Juris PH constitution') && [...direct, ...inherited].some(url => url.includes('juris.ph/constitution/'))))).map(source => source.id)
}
assert.equal(Object.values(data).flatMap(value => links(JSON.stringify(value))).filter(forbidden).length, 0, 'Excluded URL escaped into the site data')
const { cases: caseDigests, timeline: chronology, diagrams: diagramSpecs, documents: libraryDocuments, guides: studyGuides, ...core } = data
writeFileSync(new URL('../src/generated.json', import.meta.url), JSON.stringify(core))
writeFileSync(new URL('../src/research.generated.json', import.meta.url), JSON.stringify({
  cases: caseDigests, timeline: chronology, diagrams: diagramSpecs, documents: libraryDocuments, guides: studyGuides,
}))
console.log('Content validated', Object.fromEntries(Object.keys(expected).map(key => [key, data[key].length])))
