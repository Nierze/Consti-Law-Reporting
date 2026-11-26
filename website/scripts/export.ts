import { mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { makePptx } from '../src/pptx'
import type { DeckKind } from '../src/data'

const choice = process.argv[2] ?? 'both'
if (!['short', 'full', 'both'].includes(choice)) throw new Error('Use npm run export -- short, full, or both.')
const output = resolve(process.argv[3] ?? 'exports')
await mkdir(output, {recursive: true})
const kinds: DeckKind[] = choice === 'both' ? ['short', 'full'] : [choice as DeckKind]
for (const kind of kinds) {
  const name = resolve(output, `constituent-power-${kind}.pptx`)
  await makePptx(kind).writeFile({fileName: name, compression: true})
  console.log(name)
}
