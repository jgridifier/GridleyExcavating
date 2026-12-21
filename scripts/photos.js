// Makes the web-sized copies of the site's photos.
//
// Originals live in photos/. Every original whose filename appears somewhere
// in src/ gets WebP copies in public/photos/ at each width below, plus an
// entry in src/data/photos.json that <Photo> reads. Both outputs are
// generated and gitignored. Photos that haven't changed are skipped.
//
// Runs automatically before `bun run dev` and `bun run build`.
import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import { availableParallelism } from 'node:os'
import path from 'node:path'
import sharp from 'sharp'

const WIDTHS = [480, 960, 1320, 1800, 2400]
const QUALITY = 65

const root = path.join(import.meta.dirname, '..')
const sourceDir = path.join(root, 'photos')
const outDir = path.join(root, 'public/photos')
const manifestPath = path.join(root, 'src/data/photos.json')

const modified = file => stat(file).then(s => s.mtimeMs, () => 0)

async function readSource() {
  const files = await readdir(path.join(root, 'src'), { recursive: true })
  const code = files.filter(f => /\.jsx?$/.test(f))
  const texts = await Promise.all(code.map(f => readFile(path.join(root, 'src', f), 'utf8')))
  return texts.join('\n')
}

// The filenames src/ mentions in quotes, e.g. 'IMG_1382.jpg'.
const used = [...new Set((await readSource()).match(/(?<=['"`])[\w-]+\.jpe?g(?=['"`])/gi))].sort()
const available = new Set(await readdir(sourceDir))
const missing = used.filter(f => !available.has(f))
if (missing.length) {
  throw new Error(`Not found in photos/ (names are case-sensitive): ${missing.join(', ')}`)
}

await mkdir(outDir, { recursive: true })
const settingsChanged = await modified(import.meta.filename)
const manifest = {}
const outputs = new Set()
let made = 0

async function resize(file) {
  const source = path.join(sourceDir, file)
  // autoOrient applies the phone's rotation flag; metadata, including GPS
  // position, is dropped from the copies.
  const { autoOrient: { width, height } } = await sharp(source).metadata()
  const widths = [...WIDTHS.filter(w => w < width), Math.min(width, WIDTHS.at(-1))]
    .filter((w, i, all) => all.indexOf(w) === i)
  const name = path.parse(file).name
  manifest[file] = { name, width, height, widths }

  const newest = Math.max(await modified(source), settingsChanged)
  for (const w of widths) {
    const out = `${name}-${w}.webp`
    outputs.add(out)
    if (await modified(path.join(outDir, out)) > newest) continue
    await sharp(source).autoOrient().resize({ width: w }).webp({ quality: QUALITY }).toFile(path.join(outDir, out))
    made++
  }
}

const queue = [...used]
await Promise.all(Array.from({ length: availableParallelism() }, async () => {
  while (queue.length) await resize(queue.shift())
}))

for (const f of await readdir(outDir)) {
  if (!outputs.has(f)) await rm(path.join(outDir, f))
}

const sorted = Object.fromEntries(used.map(f => [f, manifest[f]]))
await writeFile(manifestPath, JSON.stringify(sorted, null, 2) + '\n')
console.log(`photos: ${used.length} in use, ${made} files made, ${outputs.size - made} already up to date`)
