import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const endpoint = process.env.TEST_URL ?? 'http://127.0.0.1:4173'
const results = process.env.TEST_OUTPUT ?? '/tmp/constituent-qa'
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH})
const data = Object.assign({}, ...await Promise.all(['generated.json','research.generated.json'].map(async name => JSON.parse(await readFile(new URL('../src/' + name, import.meta.url), 'utf8')))))
await mkdir(results, {recursive: true})

const errors = [], a11y = []
function observe(page) { page.on('pageerror', error => errors.push(error.message)) }
async function presentationLayout(page) {
  return page.locator('.deck-meta, .stage, .slide-foot, .present-tools, .deck-progress, .slide-controls > button').evaluateAll(elements =>
    elements.map(element => {
      const {x, y, width, height} = element.getBoundingClientRect()
      return {x, y, width, height}
    }),
  )
}
async function check(page, name) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(390)
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), name + ' overflows the viewport')
  await page.screenshot({ path: results + '/' + name + '.png' })
  const audit = await new AxeBuilder({page}).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  for (const violation of audit.violations) a11y.push({name, id: violation.id, targets: violation.nodes.map(node => node.target)})
}

try {
  const desktop = await browser.newContext({viewport: {width: 1440, height: 900}, acceptDownloads: true})
  const page = await desktop.newPage()
  observe(page)
  page.setDefaultTimeout(9000)
  await page.goto(endpoint)
  await page.getByRole('heading', {name: 'Constituent Power'}).waitFor()
  await check(page, 'desktop-presentation-light')
  await page.getByRole('button', {name: 'Use dark theme'}).click()
  await check(page, 'desktop-presentation-dark')

  await page.getByRole('button', {name: 'Slide overview'}).click()
  assert.equal(await page.locator('.overview-grid button').count(), 25)
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Slide overview')
  await page.keyboard.press('p')
  await page.getByRole('heading', {name: 'Presenter notes'}).waitFor()
  await page.getByRole('button', {name: 'Reset timer'}).click()
  assert.equal(await page.locator('output').textContent(), '0:00')
  await page.keyboard.press('p')
  await page.keyboard.press('l')
  assert(await page.locator('.stage.spotlight').isVisible())
  await page.keyboard.press('Escape')
  await page.keyboard.press('b')
  await page.getByRole('button', {name:'Resume presentation'}).click()
  await page.keyboard.press('ArrowRight')
  assert.match(await page.locator('.deck-meta .eyebrow').textContent(), /T3/)
  await page.keyboard.press('Home')

  const shortLayout = await presentationLayout(page)
  for (const [index, id] of data.short.entries()) {
    assert.match(await page.locator('.deck-meta .eyebrow').textContent(), new RegExp(' / ' + id + '$'))
    assert.deepEqual(await presentationLayout(page), shortLayout, 'Presentation controls moved on ' + id)
    assert.equal(await page.locator('.stage h1').count(), 1)
    if (id === 'L12') {
      await page.getByRole('button', {name:'R.A. 6735 tally'}).click()
      assert.match(await page.locator('.bench').innerText(), /Opinion tally/)
      await page.getByRole('button', {name:'Dismissal',exact:true}).click()
    }
    if (id === 'R8') {
      await page.getByRole('button', {name:'Before 2004'}).click()
      assert.match(await page.locator('.recall').innerText(), /Flat petition threshold/)
      await page.getByRole('button', {name:'After R.A. 9244'}).click()
      assert.match(await page.locator('.recall').innerText(), /45,000 minimum/)
    }
    if (['X2','X4','L12','C1'].includes(id)) { await page.waitForTimeout(450); await page.screenshot({path: results + '/deck-' + id + '.png'}) }
    if (index === data.short.length - 1) break
    const counter = await page.locator('.counter').textContent()
    await page.getByRole('button', {name: 'Next slide'}).click()
    if (await page.locator('.counter').textContent() === counter) await page.getByRole('button', {name:'Next slide'}).click()
  }
  await page.getByRole('button', {name:'Start class quiz'}).click()
  await page.getByRole('button', {name:'Santiago', exact:true}).click()
  await page.getByRole('button', {name:'Reveal answer'}).click()
  assert.match(await page.locator('.quiz-modal .answer').innerText(), /Correct\. Santiago/)
  await page.keyboard.press('Escape')
  await page.getByRole('button', {name:'Full 102'}).click()
  await page.getByRole('button', {name:'Slide overview'}).click()
  assert.equal(await page.locator('.overview-grid button').count(), 102)
  await page.keyboard.press('Escape')

  await page.getByRole('button', {name:'Study', exact:true}).click()
  assert.equal(await page.locator('.reading-card').count(), 102)
  await check(page, 'desktop-study-dark')
  await page.getByRole('button', {name:'Use light theme'}).click()
  await check(page, 'desktop-study-light')
  await page.getByLabel('Syllabus', {exact:true}).selectOption('b.i')
  assert.equal(await page.locator('.reading-card').count(), 16)
  await page.getByLabel('Verification').selectOption('SECONDARY')
  assert.equal(await page.locator('.reading-card').count(), 2)
  await page.getByLabel('Verification').selectOption('')
  await page.getByLabel('Syllabus', {exact:true}).selectOption('')
  const first = page.locator('#study-T1')
  await first.getByRole('button', {name:'Bookmark T1'}).click()
  await first.getByText('Personal notes', {exact:true}).click()
  await first.getByLabel('Note for T1').fill('Review the opening argument.')
  await first.getByLabel('Highlight exact text').fill('Sovereignty resides in the people')
  await first.getByRole('button', {name:'Save highlight'}).click()
  assert.equal(await first.locator('blockquote mark').innerText(), 'Sovereignty resides in the people')
  await first.getByRole('button', {name:'Sources'}).click()
  assert.match(await page.getByRole('dialog').innerText(), /1987 Constitution/)
  await page.keyboard.press('Escape')
  const quoteIds = ['T1','T3','X2','X3','X4','X13','L5','I9','I11','R8','E1','E5']
  for (const id of quoteIds) {
    const quote = data.slides.find(slide => slide.id === id).quote
    const block = page.locator('#study-' + id + ' .verbatim > div')
    assert.equal(await block.textContent(), quote, id + ' quote changed in rendering')
  }
  const checks = [['X2',/Sec\. 1 has two modes/], ['L1',/8-7 on dismissal/], ['I9',/Santiago.s non-delegation test/], ['E1',/Art\. V is Suffrage/], ['X13',/does not discuss Lambino, Santiago/]]
  for (const [id, expected] of checks) assert.match(await page.locator('#study-' + id + ' .correction').first().innerText(), expected)
  await page.getByRole('button', {name:'Saved', exact:true}).click()
  assert.match(await page.locator('.study-body').innerText(), /Review the opening argument/)
  await page.reload()
  assert.equal(await page.locator('.reading-card').count(), 102)
  assert.equal(await page.locator('#study-T1').getByRole('button', {name:'Bookmark T1'}).getAttribute('aria-pressed'), 'true')
  await page.getByRole('button', {name:'Search library', exact:true}).first().click()
  await page.getByRole('searchbox').fill('Lmbino')
  await page.locator('.search-results').getByText(/Lambino v. COMELEC/).first().waitFor()
  await page.keyboard.press('Escape')

  await page.getByRole('button', {name:'Cases', exact:true}).click()
  assert.equal(await page.locator('.case-card').count(), 31)
  await page.locator('#case-2').getByRole('button', {name:'Flip for case brief'}).click()
  assert.match(await page.locator('#case-2').innerText(), /dismissed/)
  await page.locator('#case-2').getByRole('button', {name:'Full digest'}).click()
  assert.match(await page.getByRole('dialog').innerText(), /Key separate opinions/)
  await page.keyboard.press('Escape')
  await page.getByRole('button', {name:'Timeline', exact:true}).click()
  assert.equal(await page.locator('.timeline-event').count(), 89)
  await page.getByLabel('Track').selectOption('RECALL')
  assert((await page.locator('.timeline-event').count()) < 89)
  await page.getByRole('button', {name:'Compare', exact:true}).click()
  assert.equal(await page.locator('.comparison-table').count(), 8)
  assert.equal(await page.locator('[id^=diagram-D]').count(), 10)
  await page.getByRole('button', {name:'Revision', exact:true}).click()
  assert.match(await page.locator('.exercise-answer').innerText(), /Revision/)
  await page.getByRole('button', {name:'Practice', exact:true}).click()
  assert.equal(await page.locator('.practice-list > details').count(), 35)
  await page.getByRole('button', {name:'Flashcards 38'}).click()
  await page.getByRole('button', {name:'Flip card'}).click()
  await page.getByRole('button', {name:'Got it'}).click()
  assert.match(await page.locator('.flashcards').innerText(), /37 due/i)
  await page.getByRole('button', {name:'Scenarios 10'}).click()
  assert.equal(await page.locator('.practice-list article').count(), 10)
  await page.getByRole('button', {name:'Mistakes', exact:true}).click()
  assert.equal(await page.locator('.correction').count(), 21)
  await page.getByRole('button', {name:'Sources', exact:true}).click()
  assert.equal(await page.locator('[id^=source-S]').count(), 106)
  assert.equal(await page.locator('a[href*="juris.ph/case/"], a[href*="inquirer.net"], a[href*="journals.sagepub.com"]').count(), 0)

  await page.getByRole('button', {name:'Export PowerPoint'}).click()
  const [download] = await Promise.all([page.waitForEvent('download', {timeout: 30000}), page.getByRole('button', {name:'Short deck 25 slides'}).click()])
  await download.saveAs(results + '/browser-short.pptx')
  await page.getByRole('button', {name:'Export PowerPoint'}).click()
  const [fullDownload] = await Promise.all([page.waitForEvent('download', {timeout: 30000}), page.getByRole('button', {name:'Full deck 102 slides'}).click()])
  await fullDownload.saveAs(results + '/browser-full.pptx')

  const mobile = await browser.newContext({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, deviceScaleFactor: 1, reducedMotion: 'reduce'})
  const phone = await mobile.newPage()
  observe(phone)
  await phone.goto(endpoint)
  await phone.getByRole('heading', {name:'Constituent Power'}).waitFor()
  await check(phone, 'phone-presentation-light')
  assert.equal(await phone.locator('.stream-lines path').first().evaluate(el => getComputedStyle(el).animationDuration), '1e-05s')
  await phone.getByRole('button', {name:'Use dark theme'}).click()
  await check(phone, 'phone-presentation-dark')
  const phoneLayout = await presentationLayout(phone)
  const slideContent = phone.getByRole('region', {name: 'Slide content'})
  await slideContent.evaluate(element => { element.scrollTop = element.scrollHeight })
  assert(await slideContent.evaluate(element => element.scrollTop > 0))
  await phone.getByRole('button', {name: 'Next slide'}).click()
  assert.equal(await phone.locator('.deck-slide-id').textContent(), 'T3')
  assert.equal(await slideContent.evaluate(element => element.scrollTop), 0)
  assert.deepEqual(await presentationLayout(phone), phoneLayout, 'Presentation controls moved on phone')
  await phone.getByRole('button', {name:'Study', exact:true}).click()
  await check(phone, 'phone-study-dark')
  await phone.getByRole('button', {name:'Use light theme'}).click()
  await check(phone, 'phone-study-light')
  await phone.setViewportSize({width:320,height:720})
  assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  assert.deepEqual(errors, [], 'Browser runtime errors')
  assert.equal(a11y.length, 0, JSON.stringify(a11y.map(item => ({name:item.name, id:item.id, count:item.targets.length, examples:item.targets.slice(0, 3)}))))
  console.log('Chromium passed all 25 short slides, eight viewport/mode/theme audits, keyboard and reduced-motion checks, 12 quote comparisons, all correction checks, study tools, and both downloads.')
} finally {
  await browser.close()
}
