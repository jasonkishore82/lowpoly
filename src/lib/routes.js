/** Hash route for the library, optionally filtered to one category. */
export const libraryHref = (category) =>
  category && category !== 'All' ? `#/library/${encodeURIComponent(category)}` : '#/library'
