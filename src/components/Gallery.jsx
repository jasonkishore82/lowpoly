import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Bounds, Center, PerspectiveCamera, View } from '@react-three/drei'
import { categories, defaultParams, models } from '../models'

function Spin({ active, children }) {
  const ref = useRef()
  useFrame((_, dt) => { if (active) ref.current.rotation.y += dt * 0.9 })
  return <group ref={ref}>{children}</group>
}

function ModelCard({ model, onSelect }) {
  const [hovered, setHovered] = useState(false)
  const params = useMemo(() => defaultParams(model), [model])
  const { Component } = model
  return (
    <button
      className="card"
      onClick={() => onSelect(model.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <View className="card-view">
        <PerspectiveCamera makeDefault position={[3.2, 2.4, 3.2]} fov={35} />
        <hemisphereLight args={['#ffffff', '#5a5a70', 1.1]} />
        <directionalLight position={[5, 8, 4]} intensity={1.8} />
        <Bounds fit clip margin={1.25}>
          <Spin active={hovered}>
            <Center><Component {...params} /></Center>
          </Spin>
        </Bounds>
      </View>
      <div className="card-meta">
        <div className="card-title">
          <strong>{model.name}</strong>
          <span className="chip">{model.category}</span>
        </div>
        <p className="muted small">{model.description}</p>
      </div>
    </button>
  )
}

export default function Gallery({ onSelect }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const filtered = models.filter((m) => {
    if (category !== 'All' && m.category !== category) return false
    const q = query.trim().toLowerCase()
    if (!q) return true
    return [m.name, m.category, m.description, ...m.tags].join(' ').toLowerCase().includes(q)
  })

  return (
    <main className="gallery">
      <div className="toolbar">
        <input
          className="search"
          placeholder="Search models, tags…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chips">
          {['All', ...categories].map((c) => (
            <button key={c} className={`chip-btn ${c === category ? 'active' : ''}`} onClick={() => setCategory(c)}>
              {c}
              <span className="count">{c === 'All' ? models.length : models.filter((m) => m.category === c).length}</span>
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

      {/* One shared WebGL canvas renders every card thumbnail through <View>. */}
      <Canvas className="view-canvas" style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }} dpr={[1, 2]}>
        <View.Port />
      </Canvas>
    </main>
  )
}
