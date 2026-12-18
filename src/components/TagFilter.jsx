import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { TagIcon } from './icons'

/**
 * "Tags" button with a popover: a filter box and a checkbox list of tags.
 * `counts` holds, per tag, how many of the current results carry it; tags with no
 * results are left out so a selection can never lead to an empty page.
 */
export default function TagFilter({ counts, selected, onToggle, onClear }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const wrapRef = useRef()
  const inputRef = useRef()
  const panelId = useId()

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onDown = (e) => { if (!wrapRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const items = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const chosen = new Set(selected)
    return Object.entries(counts)
      .filter(([t, n]) => (n > 0 || chosen.has(t)) && (!needle || t.includes(needle)))
      .sort(([a, x], [b, y]) => (chosen.has(b) - chosen.has(a)) || y - x || a.localeCompare(b))
  }, [counts, selected, q])

  const close = () => { setOpen(false); setQ('') }

  return (
    <div className="tagfilter" ref={wrapRef}
      onKeyDown={(e) => { if (e.key === 'Escape' && open) { e.stopPropagation(); close(); wrapRef.current?.querySelector('button')?.focus() } }}>
      <button type="button" className={`tagfilter-btn ${open ? 'open' : ''}`} aria-expanded={open} aria-controls={panelId}
        onClick={() => (open ? close() : setOpen(true))}>
        <TagIcon />Tags
        {selected.length > 0 && <span className="tagfilter-count">{selected.length}</span>}
      </button>
      {open && (
        <div className="tagfilter-panel" id={panelId} role="dialog" aria-label="Filter by tag">
          <input ref={inputRef} className="input tagfilter-search" type="search" placeholder="Find a tag"
            value={q} onChange={(e) => setQ(e.target.value)} aria-label="Find a tag" />
          <ul className="tagfilter-list">
            {items.length === 0 && <li className="tagfilter-empty">No tags match “{q.trim()}”.</li>}
            {items.map(([t, n]) => {
              const on = selected.includes(t)
              return (
                <li key={t}>
                  <label className={`tagfilter-item ${on ? 'on' : ''}`}>
                    <input type="checkbox" checked={on} onChange={() => onToggle(t)} />
                    <span className="tagfilter-name">{t}</span>
                    <span className="tagfilter-n">{n}</span>
                  </label>
                </li>
              )
            })}
          </ul>
          {selected.length > 0 && (
            <div className="tagfilter-foot">
              <span>{selected.length} selected</span>
              <button type="button" className="text-btn" onClick={onClear}>Clear</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
