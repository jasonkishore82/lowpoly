import { memo, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bounds, Center, PerspectiveCamera, View } from '@react-three/drei'
import { categories, categoryCounts, defaultParams, models } from '../models'
import { useInView } from '../lib/hooks'
import ErrorBoundary from '../lib/ErrorBoundary'

function Spin({ active, children }) {
  const ref = useRef()
  useFrame((_, dt) => { if (active && ref.current) ref.current.rotation.y += dt * 0.9 })
  return <group ref={ref}>{children}</group>
}

/** Thumbnail scene. Mounted only while the card is near the viewport. */
function CardScene({ model, hovered }) {
  const params = useMemo(() => defaultParams(model), [model])
  const { Component } = model
  return (
    <>
      <PerspectiveCamera makeDefault position={[3.2, 2.4, 3.2]} fov={35} />
      <hemisphereLight args={['#ffffff', '#5a5a70', 1.1]} />
      <directionalLight position={[5, 8, 4]} intensity={1.8} />
      <Bounds fit clip margin={1.25}>
        <Spin active={hovered}>
          <Center><Component {...params} /></Center>
        </Spin>
      </Bounds>
    </>
  )
}

const ModelCard = memo(function ModelCard({ model, onSelect }) {
  const [hovered, setHovered] = useState(false)
  const ref = useRef()
  const inView = useInView(ref)
  return (
    <button
      ref={ref}
      className="card"
      onClick={() => onSelect(model.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="card-view">
        {inView && (
          <ErrorBoundary name={model.name} fallback={<div className="card-error">Render error</div>}>
            <View className="card-view-port">
              <CardScene model={model} hovered={hovered} />
            </View>
          </ErrorBoundary>
        )}
      </div>
      <div className="card-meta">
        <div className="card-title">
          <strong>{model.name}</strong>
          <span className="chip">{model.category}</span>
        </div>
        <p className="muted small">{model.description}</p>
      </div>
    </button>
  )
})

export default function Gallery({ onSelect }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return models.filter((m) =>
      (category === 'All' || m.category === category) && (!q || m.searchText.includes(q)))
  }, [query, category])

  return (
    <main className="gallery">
      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Search models, tags…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips">
          {['All', ...categories].map((c) => (
            <button key={c} className={`chip-btn ${c === category ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
              <span className="count">{c === 'All' ? models.length : categoryCounts[c]}</span>
            </button>
          ))}
        </div>
      </div>

      {models.length === 0
        ? <p className="empty">The library is empty. Upload a reference image to start building models.</p>
        : filtered.length === 0
        ? <p className="empty">No models match “{query}”.</p>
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
