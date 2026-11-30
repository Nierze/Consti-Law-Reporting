import PptxGenJS from 'pptxgenjs'
import { channels, data, deckOption, featuredQuote, getDeck, isQuote, lambinoSeats, plain, procedure, projectionLead, santiagoSeats, sectionLabel, sourceFor, type DeckKind, type Slide } from './data'
import { lectureArt, lectureVisuals, ratificationDays } from './part-b-visuals'

const color = { navy: '101E32', blue: '192B43', line: '526077', white: 'FBF6E9', gold: 'E6C779', muted: 'BAC6D7', warning: 'FFC1C2' }
const serif = 'Georgia'
const sans = 'Arial'
const W = 13.3333

function footerCitation(slide: Slide) {
  if (slide.partB) return slide.partB.reference
  const sources = sourceFor(slide)
  if (sources.length) return sources.slice(0, 2).map(source => source.title).join(' · ') + (sources.length > 2 ? ' · More in notes' : '')
  const text = plain(slide.citation).replace(/https?:\/\/[^\s;]+/g, link => new URL(link).hostname.replace(/^www\./, ''))
  return text.length > 108 ? text.slice(0, 102).trimEnd() + '… · See notes' : text
}

export function makePptx(kind: DeckKind, imagePath = (url: string) => url) {
  const pptx = new PptxGenJS()
  pptx.layout = 'LAYOUT_WIDE'
  pptx.title = kind === 'partB' ? 'Procedure for Amendment and Revision of the Constitution' : 'Constituent Power under the 1987 Philippine Constitution'
  pptx.subject = `Constitutional Law · ${deckOption(kind).title}`
  pptx.company = 'Constitutional Law Study Library'
  pptx.theme = {headFontFace: serif, bodyFontFace: sans}

  const deck = getDeck(kind)
  deck.forEach((entry, index) => {
    const lecture = entry.partB
    if (lecture && lecture.group !== deck[index - 1]?.partB?.group) pptx.addSection({title: lecture.group})
    const slide = pptx.addSlide(lecture ? {sectionTitle: lecture.group} : undefined)
    slide.background = {color: color.navy}
    function text(value: string, x: number, y: number, w: number, h: number, fontSize: number, options: PptxGenJS.TextPropsOptions = {}) {
      slide.addText(value, {x, y, w, h, lang: 'en-PH', fontFace: sans, fontSize, margin: 0, color: color.white, valign: 'middle', isTextBox: true, breakLine: false, ...options})
    }
    function rule(x: number, y: number, w: number, h = 0, line = color.line) {
      slide.addShape(pptx.ShapeType.line, {x, y, w: Math.abs(w), h: Math.abs(h), flipH: w < 0, flipV: h < 0, line: {color: line, width: 0.8}})
    }
    function block(value: string, x: number, y: number, w: number, h: number, accent = false, fontSize = 15) {
      slide.addShape(pptx.ShapeType.rect, {x, y, w, h, fill: {color: color.blue}, line: {color: accent ? color.gold : color.line, width: 0.8}})
      text(value, x + .12, y + .03, w - .24, h - .06, fontSize, {bold: accent, align: 'center', color: accent ? color.gold : color.white})
    }

    const opening = entry.id === 'T1' || entry.id === 'O1'
    const correction = data.corrections.find(item => entry.correctionIds.includes(item.id))
    const caution = correction?.brief ?? ''
    const quiz = entry.id === 'C5' ? data.quiz[7] : null
    const bench = ['L1','L12','L14','I8','I11','I12'].includes(entry.id)
    const proposing = ['X1','X2','X3','X4','X17'].includes(entry.id)
    const gates = ['L5','L8','L9','L15'].includes(entry.id)
    const recall = ['R5','R6','R8'].includes(entry.id)
    const article = entry.id === 'E1'
    const branches = ['T13','C1','E4'].includes(entry.id)
    const split = opening || bench || proposing || gates || recall || article || branches || Boolean(quiz)
    const quote = !split ? featuredQuote(entry) : ''
    const key = plain(projectionLead(entry))
    const cite = footerCitation(entry)
    const sources = sourceFor(entry)
    const section = sectionLabel(entry)
    const keyWidth = split ? 6.18 : 11.8
    const keyHeight = split ? 3.92 : quote ? 2.62 : 3.22
    const keySize = split ? (key.length > 140 ? 30 : key.length > 112 ? 34 : key.length > 80 ? 38 : 45)
      : quote ? (key.length > 125 ? 36 : key.length > 85 ? 40 : 44)
      : (key.length > 130 ? 42 : key.length > 90 ? 47 : 52)
    const graphicX = 7.27
    const graphicW = 5.24

    if (lecture) {
      text(lecture.group.toUpperCase(), .73, .49, 11.8, .32, 13, {bold: true, charSpacing: 1.1, color: color.gold})
      if (lecture.issue) {
        text(entry.key, .69, 1.6, 5.98, 1.83, entry.key.length > 36 ? 37 : 43, {fontFace: serif, valign: 'middle'})
        text(lecture.issue, .73, 3.57, 5.85, .58, 17, {bold: true, color: color.gold, valign: 'top'})
        text(lecture.lead, .73, 4.35, 5.63, 1.45, 18, {color: color.muted, valign: 'top'})
      } else {
        if (entry.title.toLowerCase() !== entry.key.toLowerCase()) text(entry.title, .73, 1.32, 5.85, .76, 17, {bold: true, color: color.muted, valign: 'bottom'})
        text(entry.key, .69, 2.28, 5.98, 2.18, entry.key.length > 48 ? 37 : 42, {fontFace: serif, valign: 'top'})
        text(lecture.lead, .73, 4.63, 5.63, 1.22, 19, {color: color.muted, valign: 'top'})
      }
    } else {
      rule(.72, .52, .43, 0, color.gold)
      text(`${section.toUpperCase()}   /   ${entry.id}`, 1.25, .37, 10.85, .3, 12, {bold: true, charSpacing: 1.4, color: color.gold})
      text(opening ? 'THE 1987 PHILIPPINE CONSTITUTION' : plain(entry.title), .73, 1.03, 11.8, .48, 15, {bold: true, color: color.muted})
      if (opening) {
        text('Constituent\nPower', .69, 1.59, 6.2, 2.46, 70, {fontFace: serif, color: color.gold, bold: false, valign: 'top'})
        text('Sovereignty resides in the people.', .74, 4.17, 6.1, .66, 25, {fontFace: serif, italic: true})
        text(key, .74, 4.92, 6.1, .86, 16, {color: color.muted})
      } else {
        text(key, .72, 1.82, keyWidth, keyHeight, keySize, {fontFace: serif, valign: 'top'})
      }
    }

    if (lecture) {
      const visual = lectureVisuals[entry.id]
      const x = 7.04
      const width = 5.52
      let top = lecture.panels.length === 2 ? 2 : 1.62
      if (visual?.art) {
        slide.addImage({path: imagePath(lectureArt[visual.art]), x, y: 1.14, w: width, h: width * 2 / 3, sizing: {type: 'cover', w: width, h: 1.9}, altText: 'Editorial illustration'})
        top = 3.18
      }
      if (visual?.vote) {
        text(visual.vote.caption, x, 1.22, width, .27, 12, {color: color.muted, bold: true})
        const total = visual.vote.groups.reduce((sum, group) => sum + group.count, 0)
        const seat = (width - .16) / total
        let start = x
        visual.vote.groups.forEach(({count, label}, index) => {
          text(`${count}  ${label}`, start, 1.56, seat * count, .32, label.length > 14 ? 14 : 15, {bold: true, color: index === 0 ? color.gold : color.white})
          for (let i = 0; i < count; i++) slide.addShape(pptx.ShapeType.rect, {x: start + i * seat, y: 2.04, w: seat - .045, h: .17, fill: {color: index === 0 ? color.gold : color.line}, line: {transparency: 100}})
          start += seat * count + .16
        })
        top = 2.48
      }
      if (visual?.window) {
        const [trigger, opens, closes] = ratificationDays
        const start = width * opens / closes
        slide.addShape(pptx.ShapeType.rect, {x, y: top, w: start, h: .07, fill: {color: color.line}, line: {transparency: 100}})
        slide.addShape(pptx.ShapeType.rect, {x: x + start, y: top, w: width - start, h: .07, fill: {color: color.gold}, line: {transparency: 100}})
        text(`Day ${trigger}`, x, top + .13, 1, .25, 11, {color: color.muted})
        text(`Day ${opens}`, x + start - .5, top + .13, 1, .25, 11, {color: color.gold, align: 'center'})
        text(`Day ${closes}`, x + width - 1, top + .13, 1, .25, 11, {color: color.gold, align: 'right'})
        top += .55
      }
      const splitColumns = visual?.layout === 'comparison' || visual?.layout === 'metrics'
      const sequence = visual?.layout === 'sequence'
      const rowCount = lecture.panels.length - (splitColumns ? 1 : 0)
      const step = Math.min(1.38, (6.14 - top) / rowCount)
      const hasFollowUp = splitColumns && lecture.panels.length === 3
      const pairStep = Math.min(hasFollowUp ? 2.18 : 1.85, 6.14 - top - (hasFollowUp ? 1.17 : 0))
      if (sequence) rule(x + .12, top + .21, 0, (rowCount - 1) * step, color.gold)
      lecture.panels.forEach(({label, detail}, i) => {
        const column = splitColumns && i < 2
        const panelWidth = column ? (width - .15) / 2 : width
        const left = x + (column && i === 1 ? panelWidth + .15 : 0)
        const y = top + (splitColumns ? (column ? 0 : pairStep) : i * step)
        const height = (column ? pairStep : Math.min(step, 6.14 - y)) - .1
        const metric = visual?.layout === 'metrics' && column
        if (sequence) slide.addShape(pptx.ShapeType.ellipse, {x: left, y: y + .09, w: .24, h: .24, fill: {color: color.navy}, line: {color: color.gold, width: 1.4}})
        else slide.addShape(pptx.ShapeType.rect, {x: left, y, w: panelWidth, h: height, fill: {color: color.blue}, line: {color: color.line, width: .8}})
        const inset = sequence ? .38 : .15
        text(label, left + inset, y + .08, panelWidth - inset - .12, column ? .42 : .26, metric ? 23 : 14, {bold: true, color: color.gold, valign: 'top'})
        const detailTop = column ? .52 : .35
        text(detail, left + inset, y + detailTop, panelWidth - inset - .12, height - detailTop - .03, 14, {valign: 'top'})
      })
    } else if (opening || branches) {
      block('The sovereign people', graphicX + 1.12, 1.83, 3, .66, true)
      const labels = channels.map(channel => [channel.title, channel.article])
      for (let i = 0; i < labels.length; i++) {
        const dx = graphicX + (i % 2) * 2.66
        const dy = 2.79 + Math.floor(i / 2) * .73
        block(labels[i].join(' · '), dx, dy, 2.55, .62, false, 14)
      }
      rule(graphicX + graphicW / 2, 2.49, 0, .27, color.gold)
      rule(graphicX + graphicW / 2, 4.18, 0, .33, color.gold)
      block('COMELEC administers · Art. IX-C, §2(1)', graphicX, 4.56, graphicW, .65, true)
    } else if (proposing) {
      procedure.forEach((route, i) => block(`${route.title} · ${route.article}\n${i === 2 ? route.detail + ' · Enabling law needed' : route.detail}`, graphicX, 1.77 + i * .9, graphicW, .77, i === 2, 14))
      rule(graphicX + graphicW / 2, 4.31, 0, .31, color.gold)
      block('Plebiscite · 60–90 days\nApproval (§1) or COMELEC certification (§2)', graphicX, 4.65, graphicW, .78, true, 14)
    } else if (gates) {
      block('1 · Full text on or attached to the signed petition', graphicX, 1.93, graphicW, .85, true)
      rule(graphicX + graphicW / 2, 2.78, 0, .26, color.gold)
      block('2 · Amendment or revision?', graphicX, 3.04, graphicW, .8, true)
      block('Quantitative\nNumber of provisions', graphicX, 4.12, 2.53, .9)
      block('Qualitative\nBasic governmental plan', graphicX + 2.67, 4.12, 2.57, .9)
    } else if (bench) {
      const santiago = entry.id.startsWith('I')
      const opinionTally = entry.id === 'L14'
      const seats = santiago ? santiagoSeats : lambinoSeats
      text(entry.id === 'I12' ? '8–5–1 initial decision' : santiago ? '8–5–1' : opinionTally ? '10 stated sufficient' : '8–7 on dismissal', graphicX, 1.65, graphicW, .77, 30, {fontFace: serif, color: color.gold})
      seats.forEach((seat, i) => {
        const vote = opinionTally ? (seat.sufficient ? 0 : 1) : seat.vote
        const fills = [color.gold, '375982', 'BDC9D9', color.blue]
        const x = graphicX + (i % 5) * 1.06
        const y = 2.56 + Math.floor(i / 5) * .45
        slide.addShape(pptx.ShapeType.rect, {x, y, w: .96, h: .36, fill: {color: fills[vote]}, line: {color: color.line, width: .6}})
        text(String(i + 1).padStart(2, '0'), x, y, .96, .36, 11, {bold: true, align: 'center', color: vote === 0 || vote === 2 ? color.navy : color.white})
      })
      text(santiago ? '8 inadequate · 5 sufficient · 1 would not rule · 1 took no part' : opinionTally ? 'Nov. 21, 2006 release · Secondary opinion tally' : '8 in the majority · 7 dissented', graphicX, 4.12, graphicW, .73, 15, {color: color.muted})
    } else if (recall) {
      const columns: PptxGenJS.TableCell[][] = [
        [{text:'Before R.A. 9244', options:{bold:true}}, {text:'After R.A. 9244', options:{bold:true}}],
        [{text:'PRA or petition'}, {text:'Voter petition'}],
        [{text:'Flat 25%'}, {text:'Sliding scale\n25% / 20% / 15% / 10%'}],
        [{text:'Angobung applied the earlier code.'}, {text:'Floors: 5,000 / 15,000 / 45,000'}],
      ]
      slide.addTable(columns, {x: graphicX, y: 1.9, w: graphicW, h: 2.95, colW:[2.55, 2.69], fontFace:sans, fontSize:15, margin:8, color:color.white, fill:{color:color.blue}, border:{type:'solid', color:color.line, pt:.7}, autoPage:false})
    } else if (article) {
      block('ART. IV\nCitizenship', graphicX, 1.91, graphicW, 1.12, false, 22)
      block('ART. V\nSuffrage', graphicX, 3.3, graphicW, 1.12, true, 22)
    } else if (quiz) {
      text(quiz.question, graphicX, 1.72, graphicW, 1, 22, {fontFace:serif})
      quiz.options.forEach((option, i) => block(option.text, graphicX, 2.8 + i * .55, graphicW, .48, false))
    } else if (quote) {
      rule(.74, 4.63, 11.81)
      text(quote, .76, 4.77, 11.75, .94, 21, {fontFace:serif, italic:true, color:color.gold})
    } else if (entry.takeaway !== key && entry.takeaway.split(/\s+/).length <= 25) {
      text(plain(entry.takeaway), .75, 5.12, 11.8, .65, 18, {color:color.muted})
    }

    if (caution && !opening) text('WATCH OUT · ' + caution, .75, 5.85, 11.82, .44, 12, {bold:true, color:color.warning})
    if (entry.recent) text(`As of ${data.asOf} · ${data.caveat}`, .75, 6.27, 11.82, .36, 11, {color:color.muted})
    rule(.72, 6.72, W - 1.44)
    text(cite, .73, 6.81, 9.35, .22, 10, {color:color.muted})
    text(entry.badges.join(' · '), .73, 7.05, 10.7, .2, 10, {bold:true, color:color.gold})
    text(`${index + 1} / ${deck.length}`, 11.06, 6.82, 1.55, .33, 13, {align:'right', color:color.gold})

    const notes = [
      `${entry.id} · ${entry.title}`, plain(entry.key),
      ...(lecture ? [lecture.issue, lecture.lead, lecture.panels.map(({label, detail}) => `${label}\n${detail}`).join('\n\n')].filter(Boolean) : []),
      plain(entry.explanation),
      isQuote(entry.quote) ? `Quote / provision\n${entry.quote}` : `Quote / provision: ${entry.quote}`,
      `Citation\n${plain(entry.citation)}`,
      ...sources.map(source => `${source.title} · ${source.status}${source.urls.length ? '\n' + source.urls.join('\n') : ''}`),
      `Verification\n${entry.status}`,
      ...data.corrections.filter(item => entry.correctionIds.includes(item.id)).map(item => `Watch out · ${plain(item.text)}`),
      ...(entry.recent ? [`As of ${data.asOf}\n${data.caveat}`] : []),
      ...(quiz || (kind === 'short' && entry.id === 'C1') ? [quiz ?? data.quiz[7]].map(item => `Class quiz\n${item.question}\n${item.options.map(option => option.text).join('\n')}\nAnswer: ${item.options.find(option => option.key === item.answer)?.text}\n${item.explanation}`) : []),
    ]
    slide.addNotes(notes.join('\n\n'))
  })
  return pptx
}
