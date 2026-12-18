/** Hash route for the library, optionally filtered to one category and a set of tags. */
export function libraryHref(category, tags = []) {
  let href = category && category !== 'All' ? `#/library/${encodeURIComponent(category)}` : '#/library'
  if (tags.length) href += `?tags=${tags.map(encodeURIComponent).join(',')}`
  return href
}

/** Parses '#/', '#/library[/<category>][?tags=a,b]' and '#/model/<id>'. */
export function parseRoute(hash) {
  const [path, qs = ''] = hash.split('?')
  if (path.startsWith('#/model/')) return { page: 'model', id: decodeURIComponent(path.slice(8)) }
  if (path === '#/library' || path.startsWith('#/library/')) {
    const c = path.slice(10)
    const tags = (new URLSearchParams(qs).get('tags') ?? '').split(',').map((t) => t.trim()).filter(Boolean)
    return { page: 'library', category: c ? decodeURIComponent(c) : 'All', tags: [...new Set(tags)] }
  }
  return { page: 'landing' }
}
