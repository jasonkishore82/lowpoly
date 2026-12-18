import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { categories, categoryCounts, models } from '../models'
import { useInView } from '../lib/hooks'
import { cachedThumbnail, cancelThumbnail, downloadModel, requestThumbnail } from '../lib/snapshots'
import { DownloadIcon, SearchIcon } from './icons'

function Thumbnail({ model, inView }) {
  const [url, setUrl] = useState(() => cachedThumbnail(model.id))
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (url || failed || !inView) return
    let alive = true
    requestThumbnail(model).then((u) => alive && setUrl(u), () => alive && setFailed(true))
    return () => { alive = false; cancelThumbnail(model.id) }
  }, [model, inView, url, failed])
  if (failed) return <div className="card-error">Could not render</div>
  return url
    ? <img className="card-img" src={url} alt="" width="512" height="384" decoding="async" draggable="false" />
    : <div className="card-placeholder" aria-hidden />
}

const ModelCard = memo(function ModelCard({ model, onSelect }) {
  const [busy, setBusy] = useState(false)
  const ref = useRef()
  const inView = useInView(ref)

  const download = async () => {
    if (busy) return
    setBusy(true)
    try { await downloadModel(model) } catch (err) { console.error(err) } finally { setBusy(false) }
  }

  return (
    <div ref={ref} className="card">
      <div className="card-view">
        <Thumbnail model={model} inView={inView} />
      </div>
      <div className="card-meta">
        <div className="card-text">
          <a
            className="card-link"
            href={`#/model/${encodeURIComponent(model.id)}`}
            onClick={(e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); onSelect(model.id) } }}
          >{model.name}</a>
          <span className="card-sub">{model.category}</span>
        </div>
        <button type="button" className="card-dl" onClick={download} disabled={busy} aria-busy={busy}
          title="Download .glb" aria-label={`Download ${model.name} as .glb`}>
          <DownloadIcon />
        </button>
      </div>
    </div>
  )
})

const SORTS = { name: 'Name', category: 'Category' }

export default function Gallery({ category = 'All', onCategory, onSelect }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('name')
  const searchRef = useRef()
  const known = category === 'All' || categories.includes(category)
  const active = known ? category : 'All'

  // "/" focuses search, as on most asset libraries.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName)) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = models.filter((m) =>
      (active === 'All' || m.category === active) && (!q || m.searchText.includes(q)))
    const byName = (a, b) => a.name.localeCompare(b.name)
    return list.sort(sort === 'category' ? (a, b) => a.category.localeCompare(b.category) || byName(a, b) : byName)
  }, [query, active, sort])

  const count = filtered.length

  return (
    <main className="library">
      <aside className="lib-nav" aria-label="Categories">
        <h2 className="lib-nav-title">Categories</h2>
        <ul>
          {['All', ...categories].map((c) => (
            <li key={c}>
              <button className={`lib-nav-item ${c === active ? 'active' : ''}`} aria-pressed={c === active}
                onClick={() => onCategory(c)}>
                <span>{c === 'All' ? 'All models' : c}</span>
                <span className="lib-nav-count">{c === 'All' ? models.length : categoryCounts[c]}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="lib-main">
        <header className="lib-head">
          <div className="lib-title">
            <h1>{active === 'All' ? 'All models' : active}</h1>
            <p className="subtle" aria-live="polite">
              {count} {count === 1 ? 'model' : 'models'}{query.trim() && <> matching “{query.trim()}”</>}
            </p>
          </div>
          <div className="lib-tools">
            <label className="search">
              <SearchIcon />
              <input
                ref={searchRef}
                type="search"
                placeholder="Search models and tags"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Escape') { setQuery(''); e.currentTarget.blur() } }}
                aria-label="Search models"
              />
              <kbd aria-hidden>/</kbd>
            </label>
            <div className="segmented" role="radiogroup" aria-label="Sort by">
              {Object.entries(SORTS).map(([k, v]) => (
                <button key={k} role="radio" aria-checked={sort === k}
                  className={sort === k ? 'active' : ''} onClick={() => setSort(k)}>{v}</button>
              ))}
            </div>
          </div>
        </header>

        {/* Category chips replace the rail on narrow screens. */}
        <div className="chips" role="group" aria-label="Categories">
          {['All', ...categories].map((c) => (
            <button key={c} className={`chip ${c === active ? 'active' : ''}`} aria-pressed={c === active}
              onClick={() => onCategory(c)}>{c}</button>
          ))}
        </div>

        {models.length === 0
          ? <div className="empty"><p className="empty-title">The library is empty</p></div>
          : count === 0
          ? (
            <div className="empty">
              <p className="empty-title">No models found</p>
              <p>Nothing matches “{query.trim()}”{active !== 'All' && <> in {active}</>}.</p>
              <button className="btn" onClick={() => { setQuery(''); onCategory('All') }}>Clear filters</button>
            </div>
          ) : (
            <div className="grid">
              {filtered.map((m) => <ModelCard key={m.id} model={m} onSelect={onSelect} />)}
            </div>
          )}
      </section>

    </main>
  )
}
