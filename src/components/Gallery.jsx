import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Center, PerspectiveCamera, View } from '@react-three/drei'
import { categories, categoryCounts, defaultParams, models } from '../models'
import { useInView } from '../lib/hooks'
import { countStats } from '../lib/exporters'
import ErrorBoundary from '../lib/ErrorBoundary'
import { SearchIcon } from './icons'

function Spin({ active, children }) {
  const ref = useRef()
  useFrame((_, dt) => { if (active && ref.current) ref.current.rotation.y += dt * 0.9 })
  return <group ref={ref}>{children}</group>
}

const _box = new THREE.Box3()
const _size = new THREE.Vector3()

/**
 * Scales its children so their largest dimension is `size` units and lifts
 * them so the group sits on y = 0. Deterministic, so a fixed camera frames
 * every model the same way (drei's <Bounds> fits before a lazily mounted
 * <View> knows its size, which zoomed the thumbnails in). Also reports the
 * triangle count once the model is built.
 */
function FitToSize({ size = 1.6, onStats, children }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const g = ref.current
    g.scale.setScalar(1)
    g.position.set(0, 0, 0)
    g.updateWorldMatrix(true, true)
    _box.setFromObject(g)
    if (_box.isEmpty()) return
    _box.getSize(_size)
    const s = size / Math.max(_size.x, _size.y, _size.z, 1e-6)
    g.scale.setScalar(s)
    g.position.y = -_box.min.y * s
    onStats?.(countStats(g))
  })
  return <group ref={ref}>{children}</group>
}

/** Thumbnail scene. Mounted only while the card is near the viewport. */
function CardScene({ model, hovered, onStats }) {
  const params = useMemo(() => defaultParams(model), [model])
  const { Component } = model
  return (
    <>
      <PerspectiveCamera makeDefault position={[2.6, 2.0, 2.6]} fov={35} near={0.1} far={50}
        onUpdate={(c) => c.lookAt(0, 0.7, 0)} />
      <hemisphereLight args={['#ffffff', '#5a5a70', 1.1]} />
      <directionalLight position={[5, 8, 4]} intensity={1.8} />
      <Spin active={hovered}>
        <FitToSize onStats={onStats}>
          <Center top><Component {...params} /></Center>
        </FitToSize>
      </Spin>
    </>
  )
}

const statCache = new Map() // model id -> triangle count, kept when cards scroll out

const ModelCard = memo(function ModelCard({ model, onSelect }) {
  const [hovered, setHovered] = useState(false)
  const [tris, setTris] = useState(() => statCache.get(model.id))
  const ref = useRef()
  const inView = useInView(ref)
  const onStats = (s) => {
    if (statCache.get(model.id) === s.triangles) return
    statCache.set(model.id, s.triangles)
    setTris(s.triangles)
  }
  return (
    <a
      ref={ref}
      className="card"
      href={`#/model/${encodeURIComponent(model.id)}`}
      onClick={(e) => { if (!e.metaKey && !e.ctrlKey) { e.preventDefault(); onSelect(model.id) } }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="card-view">
        {inView && (
          <ErrorBoundary name={model.name} fallback={<div className="card-error">Could not render</div>}>
            <View className="card-view-port">
              <CardScene model={model} hovered={hovered} onStats={onStats} />
            </View>
          </ErrorBoundary>
        )}
        <span className="card-badge">{model.category}</span>
      </div>
      <div className="card-meta">
        <span className="card-name">{model.name}</span>
        <span className="card-stat">{tris != null ? `${tris.toLocaleString()} tris` : ''}</span>
      </div>
    </a>
  )
})

const SORTS = { name: 'Name', category: 'Category' }

export default function Gallery({ onSelect }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('name')
  const searchRef = useRef()

  // "/" focuses search, as on most asset libraries.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === '/' && document.activeElement !== searchRef.current) {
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
      (category === 'All' || m.category === category) && (!q || m.searchText.includes(q)))
    const byName = (a, b) => a.name.localeCompare(b.name)
    return list.sort(sort === 'category' ? (a, b) => a.category.localeCompare(b.category) || byName(a, b) : byName)
  }, [query, category, sort])

  return (
    <main className="gallery">
      <div className="gallery-head">
        <div>
          <h1>Models</h1>
          <p className="subtle">Procedural low-poly assets. Open one to tweak it and download a .glb.</p>
        </div>
        <label className="search">
          <SearchIcon />
          <input
            ref={searchRef}
            type="search"
            placeholder="Search models and tags"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search models"
          />
          <kbd>/</kbd>
        </label>
      </div>

      <div className="filterbar">
        <div className="tabs" role="tablist">
          {['All', ...categories].map((c) => (
            <button key={c} role="tab" aria-selected={c === category}
              className={`tab ${c === category ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
              <span className="tab-count">{c === 'All' ? models.length : categoryCounts[c]}</span>
            </button>
          ))}
        </div>
        <label className="sort">
          <span className="subtle">Sort</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
      </div>

      {models.length === 0
        ? <div className="empty"><p>The library is empty.</p></div>
        : filtered.length === 0
        ? <div className="empty"><p>No models match “{query}”.</p><button className="link" onClick={() => { setQuery(''); setCategory('All') }}>Clear filters</button></div>
        : (
          <div className="grid">
            {filtered.map((m) => <ModelCard key={m.id} model={m} onSelect={onSelect} />)}
          </div>
        )}

      {/* One shared WebGL context draws every visible thumbnail through <View>. */}
      {models.length > 0 && (
        <Canvas
          className="view-canvas"
          style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          eventSource={undefined}
        >
          <View.Port />
        </Canvas>
      )}
    </main>
  )
}
