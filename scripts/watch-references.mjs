#!/usr/bin/env node
/**
 * Watchdog for the references/ drop folder.
 *
 *   npm run watch:refs
 *
 * When an image lands in references/, it waits until the file stops growing, guesses the
 * model from keywords in the file name (see KEYWORDS), moves it to
 * public/references/medieval-market/<model-id>.png, and updates REFERENCE_QUEUE.md
 * ("image received"). Files it cannot identify stay in place and are listed in
 * references/UNIDENTIFIED.md for Claude or you to sort out. No dependencies.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DROP = path.join(ROOT, 'references')
const DEST = path.join(ROOT, 'public', 'references', 'medieval-market')
const QUEUE = path.join(ROOT, 'REFERENCE_QUEUE.md')
const UNIDENTIFIED = path.join(DROP, 'UNIDENTIFIED.md')
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp'])

// Keyword groups are tested in order; the first group whose every word appears wins.
const KEYWORDS = [
  ['barrel-stack', ['barrels']], ['barrel-stack', ['barrel', 'stack']],
  ['barrel', ['barrel']],
  ['open-crate', ['crate', 'fish']], ['open-crate', ['open', 'crate']],
  ['crate', ['crate']],
  ['treasure-chest', ['chest']],
  ['bucket', ['bucket']],
  ['clay-pot', ['clay']], ['broken-pot', ['broken']], ['storage-pot', ['storage']],
  ['hide-rack', ['drying']], ['hide-rack', ['hide']], ['hide-rack', ['rack']],
  ['ladder', ['ladder']],
  ['wooden-stairs', ['stair']],
  ['fence', ['fence']],
  ['signpost', ['sign']],
  ['spit-roast', ['spit']], ['spit-roast', ['roast']],
  ['hay-bale', ['hay']], ['hay-bale', ['bale']],
  ['log-pile', ['log', 'pile']], ['log-pile', ['logs']],
  ['hollow-log', ['hollow']],
  ['campfire', ['campfire']], ['campfire', ['fire']],
  ['firewood', ['firewood']],
  ['chopping-stump', ['stump']],
  ['kindling', ['kindling']], ['kindling', ['stick']],
  ['plank-stall', ['plank']],
  ['market-stall', ['stall']], ['market-stall', ['awning']],
]

const log = (...a) => console.log(new Date().toLocaleTimeString(), ...a)

function identify(name) {
  const words = name.toLowerCase().replace(/[^a-z0-9]+/g, ' ')
  for (const [id, needles] of KEYWORDS) {
    if (needles.every((n) => words.includes(n))) return id
  }
  return null
}

function updateQueue(id, status) {
  if (!fs.existsSync(QUEUE)) return false
  const text = fs.readFileSync(QUEUE, 'utf8')
  const re = new RegExp(`^(\\|[^\\n]*\`${id}\\.png\`[^\\n]*\\| )([^|\\n]*)(\\|)$`, 'm')
  if (!re.test(text)) return false
  const next = text.replace(re, (m, a, old, c) => (old.includes('~~') ? m : `${a}${status} ${c}`))
  fs.writeFileSync(QUEUE, next)
  return true
}

async function settled(file) {
  // Wait until the size has been stable for 1.5 s (the image tool may still be writing).
  let last = -1
  for (let i = 0; i < 40; i++) {
    let size
    try { size = fs.statSync(file).size } catch { return false }
    if (size === last && size > 0) return true
    last = size
    await new Promise((r) => setTimeout(r, 1500))
  }
  return false
}

const busy = new Set()
async function handle(name) {
  const file = path.join(DROP, name)
  const ext = path.extname(name).toLowerCase()
  if (!IMAGE_EXT.has(ext) || busy.has(name)) return
  busy.add(name)
  try {
    if (!(await settled(file))) return
    const id = identify(name)
    if (!id) {
      log(`?  could not identify "${name}" (left in references/)`)
      fs.appendFileSync(UNIDENTIFIED, `- ${new Date().toISOString()} · \`${name}\` · needs a model id\n`)
      return
    }
    fs.mkdirSync(DEST, { recursive: true })
    // Never overwrite: a second sheet for the same model is kept as <id>-2.png, <id>-3.png …
    let dest = path.join(DEST, `${id}.png`), n = 2
    while (fs.existsSync(dest)) dest = path.join(DEST, `${id}-${n++}.png`)
    fs.renameSync(file, dest)
    const extra = n > 2
    const inQueue = extra ? false : updateQueue(id, 'image received')
    log(`✓  ${name} → ${path.relative(ROOT, dest)}${extra ? ' (extra sheet, check it)' : ''}${inQueue ? ' · queue updated' : ''}`)
    if (extra) fs.appendFileSync(UNIDENTIFIED, `- ${new Date().toISOString()} · \`${path.basename(dest)}\` · second sheet for ${id}; confirm which model it is\n`)
  } finally {
    busy.delete(name)
  }
}

fs.mkdirSync(DROP, { recursive: true })
log(`watching ${path.relative(ROOT, DROP)}/ → ${path.relative(ROOT, DEST)}/`)
for (const name of fs.readdirSync(DROP)) handle(name)
fs.watch(DROP, (_, name) => name && handle(name))
