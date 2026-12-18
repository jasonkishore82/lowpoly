import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { categories, categoryCounts, models } from '../models'
import { useInView } from '../lib/hooks'
import { cachedThumbnail, cancelThumbnail, downloadModel, requestThumbnail } from '../lib/snapshots'
import { CloseIcon, DownloadIcon, SearchIcon } from './icons'
import TagFilter from './TagFilter'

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

export default function Gallery({ category = 'All', tags = [], onFilter, onSelect }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('name')
  const searchRef = useRef()
  const known = category === 'All' || categories.includes(category)
  const active = known ? category : 'All'
  const onCategory = (c) => onFilter(c, tags)
  const setTags = (next) => onFilter(active, next)
  const toggleTag = (t) => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])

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

  const tagKey = tags.join(',')
  const { filtered, tagCounts } = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = models.filter((m) =>
      (active === 'All' || m.category === active) && (!q || m.searchText.includes(q)) &&
      tags.every((t) => m.tags.includes(t)))
    // How many current results carry each tag: picking one always narrows, never empties.
    const counts = {}
    for (const m of list) for (const t of m.tags) counts[t] = (counts[t] ?? 0) + 1
    for (const t of tags) counts[t] ??= 0
    const byName = (a, b) => a.name.localeCompare(b.name)
    list.sort(sort === 'category' ? (a, b) => a.category.localeCompare(b.category) || byName(a, b) : byName)
    return { filtered: list, tagCounts: counts }
  }, [query, active, sort, tagKey]) // eslint-disable-line react-hooks/exhaustive-deps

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
              {tags.length > 0 && <> tagged {tags.join(' + ')}</>}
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
            <TagFilter counts={tagCounts} selected={tags} onToggle={toggleTag} onClear={() => setTags([])} />
            <div className="segmented" role="radiogroup" aria-label="Sort by">
              {Object.entries(SORTS).map(([k, v]) => (
                <button key={k} role="radio" aria-checked={sort === k}
                  className={sort === k ? 'active' : ''} onClick={() => setSort(k)}>{v}</button>
              ))}
            </div>
          </div>
        </header>

        {tags.length > 0 && (
          <div className="active-tags" role="group" aria-label="Active tag filters">
            {tags.map((t) => (
              <button key={t} type="button" className="tag-pill" onClick={() => toggleTag(t)} aria-label={`Remove tag ${t}`}>
                {t}<CloseIcon width={12} height={12} />
              </button>
            ))}
            <button type="button" className="text-btn" onClick={() => setTags([])}>Clear all</button>
          </div>
        )}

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
              <p>
                Nothing matches{query.trim() && <> “{query.trim()}”</>}
                {tags.length > 0 && <> tagged {tags.join(' + ')}</>}
                {active !== 'All' && <> in {active}</>}.
              </p>
              <button className="btn" onClick={() => { setQuery(''); onFilter('All', []) }}>Clear filters</button>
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
