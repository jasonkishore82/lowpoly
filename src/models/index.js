/**
 * Model registry. Every .jsx file under src/models/** is picked up
 * automatically (files starting with "_" are skipped). Each file must:
 *   - export default  a React component (the model)
 *   - export const meta = { name, category, tags, description, params, reference? }
 */
const modules = import.meta.glob(['./**/*.jsx', '!./**/_*.jsx'], { eager: true })

const toKebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

export const models = Object.entries(modules)
  .filter(([, mod]) => mod.default && mod.meta)
  .map(([path, mod]) => {
    const file = path.split('/').pop().replace(/\.jsx$/, '')
    return {
      id: mod.meta.id ?? toKebab(file),
      componentName: file,
      importPath: `./models/${path.slice(2).replace(/\.jsx$/, '')}`,
      tags: [],
      params: {},
      ...mod.meta,
      Component: mod.default,
    }
  })
  .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))

export const categories = [...new Set(models.map((m) => m.category))]

export function defaultParams(model) {
  return Object.fromEntries(
    Object.entries(model.params).map(([key, p]) => [key, p.default]),
  )
}
