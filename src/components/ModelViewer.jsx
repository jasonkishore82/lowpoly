import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Center, ContactShadows, Grid, OrbitControls, useBounds } from '@react-three/drei'
import { defaultParams } from '../models'
import { RenderContext } from '../lib/materials'
import { countStats, exportGLB, exportPNG } from '../lib/exporters'
import ErrorBoundary from '../lib/ErrorBoundary'
import Inspector from './Inspector'

const BACKGROUNDS = { Studio: '#1b1e26', Light: '#e9ecf2', Sky: '#9cc7e8', Night: '#0c0f1a' }

function Refit({ fitKey }) {
  const bounds = useBounds()
  useEffect(() => { if (fitKey) bounds.refresh().clip().fit() }, [fitKey, bounds])
  return null
}

/** Recounts triangles after every param change (the group is rebuilt by then). */
function Stats({ target, deps, onStats }) {
  useEffect(() => { if (target.current) onStats(countStats(target.current)) }, [target, deps, onStats])
  return null
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="control row">
      <span>{label}</span>
      <input type="checkbox" className="toggle" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export default function ModelViewer({ model, onBack }) {
  const [params, setParams] = useState(() => defaultParams(model))
  const [view, setView] = useState({ wireframe: false, autoRotate: true, grid: true, background: 'Studio' })
  const [overlay, setOverlay] = useState({ show: false, opacity: 0.5 })
  const [stats, setStats] = useState({ triangles: 0, meshes: 0 })
  const [fitKey, setFitKey] = useState(0)
  const groupRef = useRef()
  const r3f = useRef() // { gl, scene, camera } from onCreated

  const setParam = useCallback((k, v) => setParams((p) => ({ ...p, [k]: v })), [])
  const setViewKey = (k) => (v) => setView((s) => ({ ...s, [k]: v }))
  const { Component } = model
  const bg = BACKGROUNDS[view.background]
  const light = view.background === 'Light' || view.background === 'Sky'

  // Render one fresh frame right before reading the canvas, so the drawing
  // buffer never has to be preserved (which costs performance every frame).
  const screenshot = () => {
    const { gl, scene, camera } = r3f.current
    gl.render(scene, camera)
    exportPNG(gl.domElement, `${model.id}.png`)
  }

  return (
    <main className="viewer">
      <div className="stage" style={{ background: bg }}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [4, 3, 4], fov: 40 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={(state) => { r3f.current = state }}
        >
          <color attach="background" args={[bg]} />
          <hemisphereLight args={['#ffffff', '#4a4a5e', 1.0]} />
          <directionalLight
            castShadow position={[5, 9, 4]} intensity={2}
            shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} shadow-normalBias={0.02}
            shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6}
          />
          <directionalLight position={[-4, 3, -5]} intensity={0.5} color="#b8c8ff" />

          <RenderContext.Provider value={{ wireframe: view.wireframe }}>
            <Bounds fit clip observe margin={1.35}>
              <Refit fitKey={fitKey} />
              <group ref={groupRef}>
                <ErrorBoundary name={model.name} resetKey={params}>
                  <Center top cacheKey={params}>
                    <Component {...params} />
                  </Center>
                </ErrorBoundary>
              </group>
            </Bounds>
          </RenderContext.Provider>
          <Stats target={groupRef} deps={params} onStats={setStats} />

          <ContactShadows position={[0, 0.001, 0]} opacity={light ? 0.35 : 0.6} scale={12} blur={2.2} far={5} />
          {view.grid && (
            <Grid
              infiniteGrid fadeDistance={22} fadeStrength={4}
              cellSize={0.5} sectionSize={2}
              cellColor={light ? '#b9bfcc' : '#2c3140'} sectionColor={light ? '#8f97a8' : '#3d4459'}
            />
          )}
          <OrbitControls makeDefault autoRotate={view.autoRotate} autoRotateSpeed={1.2} minDistance={0.5} maxPolarAngle={Math.PI / 2.05} />
        </Canvas>

        {overlay.show && model.reference && (
          <img className="ref-overlay" src={model.reference} alt="" style={{ opacity: overlay.opacity }} />
        )}

        <div className="stage-hud">
          <button className="btn ghost" onClick={onBack}>← Library</button>
          <div className="hud-stats">
            <span><b>{stats.triangles.toLocaleString()}</b> tris</span>
            <span><b>{stats.meshes}</b> meshes</span>
          </div>
        </div>
      </div>

      <aside className="sidebar">
        <section className="panel">
          <div className="model-head">
            <span className="chip">{model.category}</span>
            <h2>{model.name}</h2>
            <p className="muted small">{model.description}</p>
            <div className="tags">{model.tags.map((t) => <span key={t} className="tag">#{t}</span>)}</div>
          </div>
        </section>

        {model.reference && (
          <section className="panel">
            <div className="panel-head"><h3>Reference</h3></div>
            <img className="ref-thumb" src={model.reference} alt={`${model.name} reference`} loading="lazy" />
            <Toggle label="Overlay on view" checked={overlay.show} onChange={(show) => setOverlay((o) => ({ ...o, show }))} />
            {overlay.show && (
              <label className="control">
                <span className="row"><span>Opacity</span><code>{overlay.opacity}</code></span>
                <input type="range" min={0.1} max={1} step={0.05} value={overlay.opacity}
                  onChange={(e) => setOverlay((o) => ({ ...o, opacity: parseFloat(e.target.value) }))} />
              </label>
            )}
          </section>
        )}

        <Inspector model={model} params={params} setParam={setParam} resetParams={() => setParams(defaultParams(model))} />

        <section className="panel">
          <div className="panel-head"><h3>View</h3></div>
          <Toggle label="Wireframe" checked={view.wireframe} onChange={setViewKey('wireframe')} />
          <Toggle label="Auto-rotate" checked={view.autoRotate} onChange={setViewKey('autoRotate')} />
          <Toggle label="Grid" checked={view.grid} onChange={setViewKey('grid')} />
          <div className="control row">
            <span>Background</span>
            <div className="swatches">
              {Object.entries(BACKGROUNDS).map(([name, c]) => (
                <button key={name} title={name} className={`swatch ${view.background === name ? 'active' : ''}`}
                  style={{ background: c }} onClick={() => setViewKey('background')(name)} />
              ))}
            </div>
          </div>
          <button className="btn wide ghost" onClick={() => setFitKey((k) => k + 1)}>Frame model</button>
        </section>

        <section className="panel">
          <div className="panel-head"><h3>Export</h3></div>
          <div className="btn-row">
            <button className="btn" onClick={() => exportGLB(groupRef.current, `${model.id}.glb`)}>Download .glb</button>
            <button className="btn" onClick={screenshot}>Screenshot</button>
          </div>
        </section>
      </aside>
    </main>
  )
}
