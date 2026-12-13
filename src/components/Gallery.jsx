import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import { Center, PerspectiveCamera, View } from '@react-three/drei'
import { categories, categoryCounts, defaultParams, models } from '../models'
import { useInView } from '../lib/hooks'
import ErrorBoundary from '../lib/ErrorBoundary'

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
 * <View> knows its size, which zoomed the thumbnails in).
 */
function FitToSize({ size = 1.6, children }) {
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
  })
  return <group ref={ref}>{children}</group>
}

/** Thumbnail scene. Mounted only while the card is near the viewport. */
function CardScene({ model, hovered }) {
  const params = useMemo(() => defaultParams(model), [model])
  const { Component } = model
  return (
    <>
      <PerspectiveCamera makeDefault position={[2.6, 2.0, 2.6]} fov={35} near={0.1} far={50}
        onUpdate={(c) => c.lookAt(0, 0.7, 0)} />
      <hemisphereLight args={['#ffffff', '#5a5a70', 1.1]} />
      <directionalLight position={[5, 8, 4]} intensity={1.8} />
      <Spin active={hovered}>
        <FitToSize>
          <Center top><Component {...params} /></Center>
        </FitToSize>
      </Spin>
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
