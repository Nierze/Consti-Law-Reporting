import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { makePptx } from '../src/pptx'
import { deckOptions } from '../src/data'

const choice = process.argv[2] ?? 'all'
const options = deckOptions.filter(option => choice === 'all' || choice === option.slug || (choice === 'both' && option.id !== 'partB'))
if (!options.length) throw new Error('Use npm run export -- part-b, short, full, both, or all.')
const output = resolve(process.argv[3] ?? 'exports')
await mkdir(output, {recursive: true})
for (const {id, slug} of options) {
  const name = resolve(output, `constituent-power-${slug}.pptx`)
  await makePptx(id, fileURLToPath).writeFile({fileName: name, compression: true})
  console.log(name)
}
