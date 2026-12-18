/**
 * Pre-renders gallery thumbnails into src/assets/thumbs/<model-id>.webp.
 *
 *   npm run thumbs            render models whose source (or anything it imports) changed
 *   npm run thumbs -- --all   render every model
 *
 * Runs automatically before `npm run build`. It starts a Vite dev server, opens
 * tools/thumbs/capture.html in headless Chrome and renders with the gallery's own
 * offscreen renderer, so a pre-rendered picture matches a live one. Each model's hash
 * (its file plus every local file it imports, recursively) is stored in manifest.json;
 * only models whose hash changed are rendered again.
 *
 * Without Chrome it prints a warning and exits 0: the site still works, rendering any
 * missing thumbnail in the browser. Set CHROME_PATH to point at a specific browser.
 */
import { spawn, execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

// Bump when the thumbnail camera, lighting or size changes, to re-render everything.
const RENDERER_VERSION = 1

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const SRC = join(ROOT, 'src')
const OUT = join(SRC, 'assets/thumbs')
const MANIFEST = join(OUT, 'manifest.json')
const PORT = 9300 + Math.floor(Math.random() * 500)
const all = process.argv.includes('--all')
const log = (...a) => console.log('[thumbs]', ...a)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
  ]
  for (const c of candidates) if (c && existsSync(c)) return c
  for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    try { return execSync(`command -v ${name}`, { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim() } catch {}
  }
  return null
}

// ---------- Source hashing ----------
function resolveImport(spec, fromFile) {
  let base
  if (spec.startsWith('@/')) base = join(SRC, spec.slice(2))
  else if (spec.startsWith('.')) base = resolve(dirname(fromFile), spec)
  else return null // package import
  for (const ext of ['', '.js', '.jsx', '/index.js', '/index.jsx']) {
    const f = base + ext
    if (existsSync(f) && readdirSafe(f) === null) return f // a file, not a folder
  }
  return null
}
function readdirSafe(p) { try { return readdirSync(p) } catch { return null } }

/** Hash of a file plus, recursively, every local file it imports. */
function deepHash(file, seen = new Set()) {
  if (seen.has(file)) return ''
  seen.add(file)
  // LF-normalised so a Windows (CRLF) checkout and the Linux deploy agree on the hash.
  const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n')
  const h = createHash('sha1').update(text)
  for (const [, spec] of text.matchAll(/(?:import|export)[^'"]*?from\s*['"]([^'"]+)['"]/g)) {
    const dep = resolveImport(spec, file)
    if (dep) h.update(deepHash(dep, seen))
  }
  return h.digest('hex').slice(0, 16)
}

// ---------- Chrome DevTools ----------
async function openPage(chrome, port) {
  for (let i = 0; i < 80; i++) {
    await sleep(250)
    if (chrome.exitCode !== null) throw new Error('Chrome exited early')
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
      const page = list.find((t) => t.type === 'page')
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl)
        await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j) })
        let id = 0
        const pending = new Map()
        ws.addEventListener('message', (e) => {
          const m = JSON.parse(e.data)
          if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
          if (m.method === 'Runtime.exceptionThrown') log('page error:', m.params.exceptionDetails?.exception?.description?.split('\n')[0])
        })
        const send = (method, params = {}) => new Promise((r) => {
          const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params }))
        })
        const evaluate = async (expression) =>
          (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value
        await send('Runtime.enable')
        return { ws, send, evaluate }
      }
    } catch {}
  }
  throw new Error('Could not connect to Chrome')
}

/** Navigates, then waits until the capture page at that URL reports it has finished. */
async function capture(page, url, timeoutMs, onTick) {
  await page.send('Page.navigate', { url })
  // Checking the URL ignores the previous page's results while the new one loads.
  return waitFor(page, `location.href === ${JSON.stringify(url)} && window.__thumbs?.finished`, timeoutMs, onTick)
}

async function waitFor(page, expr, timeoutMs, onTick) {
  const end = Date.now() + timeoutMs
  while (Date.now() < end) {
    const v = await page.evaluate(expr)
    if (v) return v
    onTick?.()
    await sleep(300)
  }
  throw new Error(`Timed out waiting for ${expr}`)
}

// ---------- Main ----------
async function main() {
  const chromePath = findChrome()
  if (!chromePath) {
    log('No Chrome found (set CHROME_PATH). Skipping; missing thumbnails will render in the browser.')
    return
  }
  mkdirSync(OUT, { recursive: true })
  const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {}
  const known = manifest.renderer === RENDERER_VERSION && !all ? (manifest.models ?? {}) : {}

  // No file watcher: an edit elsewhere must not reload the capture page mid-run.
  const server = await createServer({
    root: ROOT, logLevel: 'error',
    server: { port: PORT, strictPort: false, watch: null },
  })
  await server.listen()
  const base = server.resolvedUrls.local[0].replace(/\/$/, '')
  const profile = join(ROOT, 'node_modules/.cache/thumbs-chrome')
  const debugPort = PORT + 1000
  const chrome = spawn(chromePath, [
    '--headless=new', `--user-data-dir=${profile}`, `--remote-debugging-port=${debugPort}`,
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    ...(process.platform === 'linux' ? ['--no-sandbox'] : []),
    'about:blank',
  ], { stdio: 'ignore' })

  try {
    const page = await openPage(chrome, debugPort)

    // 1. List models and work out which are stale.
    await capture(page, `${base}/tools/thumbs/capture.html?list`, 180000)
    const list = await page.evaluate('window.__thumbs.models')
    const hashes = Object.fromEntries(list.map((m) => [m.id, deepHash(join(SRC, m.importPath.slice(2) + '.jsx'))]))
    const stale = list.filter((m) => known[m.id] !== hashes[m.id] || !existsSync(join(OUT, `${m.id}.webp`)))

    // Remove pictures of models that no longer exist.
    const ids = new Set(list.map((m) => m.id))
    for (const f of readdirSync(OUT)) {
      if (f.endsWith('.webp') && !ids.has(f.slice(0, -5))) { rmSync(join(OUT, f)); log('removed', f) }
    }

    const next = { renderer: RENDERER_VERSION, models: {} }
    for (const m of list) if (known[m.id] === hashes[m.id]) next.models[m.id] = hashes[m.id]

    if (stale.length === 0) {
      log(`All ${list.length} thumbnails are up to date.`)
    } else {
      // 2. Render the stale ones.
      log(`Rendering ${stale.length} of ${list.length} thumbnails...`)
      const t0 = Date.now()
      const url = `${base}/tools/thumbs/capture.html?ids=${stale.map((m) => encodeURIComponent(m.id)).join(',')}`
      let last = -1
      await capture(page, url, 15 * 60000, async () => {
        const done = await page.evaluate('window.__thumbs?.done ?? 0')
        if (done !== last && done % 20 === 0) { last = done; log(`${done}/${stale.length}`) }
      })
      const errors = await page.evaluate('window.__thumbs.errors')
      let written = 0
      for (const m of stale) {
        const dataUrl = await page.evaluate(`window.__thumbs.images[${JSON.stringify(m.id)}] ?? null`)
        if (!dataUrl?.startsWith('data:image/webp;base64,')) continue
        writeFileSync(join(OUT, `${m.id}.webp`), Buffer.from(dataUrl.split(',')[1], 'base64'))
        next.models[m.id] = hashes[m.id]
        written++
      }
      for (const [id, msg] of Object.entries(errors)) log(`failed: ${id}: ${msg}`)
      log(`Wrote ${written} thumbnails in ${((Date.now() - t0) / 1000).toFixed(1)}s.`)
    }
    next.models = Object.fromEntries(Object.entries(next.models).sort(([a], [b]) => a.localeCompare(b)))
    writeFileSync(MANIFEST, JSON.stringify(next, null, 2) + '\n')
    page.ws.close()
  } finally {
    chrome.kill()
    await server.close()
  }
}

main().catch((err) => {
  // Never block a build: the site falls back to rendering thumbnails in the browser.
  log('Skipped:', err.message)
})
