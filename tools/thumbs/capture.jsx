/**
 * Driven by tools/thumbs/render.mjs; results go on window.__thumbs.
 *   ?list          lists every model's id and source file (to decide which are stale)
 *   ?ids=a,b,c     renders those models with the gallery's own offscreen renderer
 */
import { models } from '@/models'
import { renderThumbnail } from '@/lib/snapshots'

const query = new URLSearchParams(location.search)

async function run() {
  if (query.has('list')) {
    window.__thumbs = { finished: true, models: models.map((m) => ({ id: m.id, importPath: m.importPath })) }
    return
  }
  const ids = new Set((query.get('ids') ?? '').split(',').filter(Boolean))
  const list = models.filter((m) => ids.has(m.id))
  const out = { total: list.length, done: 0, images: {}, errors: {}, finished: false }
  window.__thumbs = out
  for (const model of list) {
    try {
      out.images[model.id] = await renderThumbnail(model)
    } catch (err) {
      out.errors[model.id] = String(err?.message ?? err)
    }
    out.done++
  }
  out.finished = true
}

run()
