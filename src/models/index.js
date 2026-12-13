/**
 * Model registry. Every .jsx file under src/models/** is picked up
 * automatically (files starting with "_" are skipped). Each file must:
 *   - export default  a React component (the model)
 *   - export const meta = { name, category, tags, description, params, reference? }
 */
const modules = import.meta.glob(['./**/*.jsx', '!./**/_*.jsx'], { eager: true })

const toKebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

/** Make '/references/x.png' work under a sub-path deploy (e.g. GitHub Pages). */
export const assetUrl = (p) =>
  p && p.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + p : p

export const models = Object.entries(modules)
  .filter(([, mod]) => mod.default && mod.meta)
  .map(([path, mod]) => {
    const file = path.split('/').pop().replace(/\.jsx$/, '')
    const m = {
      id: mod.meta.id ?? toKebab(file),
      componentName: file,
      importPath: `./models/${path.slice(2).replace(/\.jsx$/, '')}`,
      tags: [],
      params: {},
      description: '',
      category: 'Misc',
      ...mod.meta,
      Component: mod.default,
    }
    m.reference = assetUrl(m.reference)
    // Pre-joined lower-case text so search is a single includes() per model.
    m.searchText = [m.name, m.category, m.description, ...m.tags].join(' ').toLowerCase()
    return m
  })
  .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))

export const categories = [...new Set(models.map((m) => m.category))]

export const categoryCounts = models.reduce((acc, m) => {
  acc[m.category] = (acc[m.category] ?? 0) + 1
  return acc
}, {})

export const modelById = new Map(models.map((m) => [m.id, m]))

export function defaultParams(model) {
  return Object.fromEntries(
    Object.entries(model.params).map(([key, p]) => [key, p.default]),
  )
}
