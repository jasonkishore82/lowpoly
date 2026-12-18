import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Bounds, Center, ContactShadows, Grid, OrbitControls, useBounds } from '@react-three/drei'
import { defaultParams } from '../models'
import { RenderContext } from '../lib/materials'
import { countStats, exportGLB, exportPNG } from '../lib/exporters'
import ErrorBoundary from '../lib/ErrorBoundary'
import Inspector, { jsxSnippet } from './Inspector'
import { libraryHref } from '../lib/routes'
import {
  CameraIcon, CheckIcon, CopyIcon, DownloadIcon, ExpandIcon, FrameIcon, GridIcon, RotateIcon, WireframeIcon,
} from './icons'

// Studio matches the page's inset surface so the stage reads as part of the UI.
const backgrounds = (theme) => ({
  Studio: theme === 'light' ? '#dfe3ea' : '#1d2025',
  Light: '#eef0f3',
  Sky: '#a9c8e2',
  Night: '#0b0c10',
})
const isLightColor = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140
}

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

function ToolButton({ label, active, onClick, children }) {
  return (
    <button type="button" className={`tool ${active ? 'on' : ''}`} onClick={onClick} title={label} aria-label={label}
      aria-pressed={active === undefined ? undefined : active}>
      {children}
    </button>
  )
}

export default function ModelViewer({ model, theme = 'dark' }) {
  const [params, setParams] = useState(() => defaultParams(model))
  const [view, setView] = useState({ wireframe: false, autoRotate: true, grid: true, background: 'Studio' })
  const [stats, setStats] = useState({ triangles: 0, vertices: 0, meshes: 0 })
  const [fitKey, setFitKey] = useState(0)
  const [copied, setCopied] = useState(false)
  const groupRef = useRef()
  const stageRef = useRef()
  const r3f = useRef() // { gl, scene, camera } from onCreated

  const setParam = useCallback((k, v) => setParams((p) => ({ ...p, [k]: v })), [])
  const flip = (k) => () => setView((s) => ({ ...s, [k]: !s[k] }))
  const { Component } = model
  const BACKGROUNDS = backgrounds(theme)
  const bg = BACKGROUNDS[view.background]
  const light = isLightColor(bg)

  // Render one fresh frame right before reading the canvas, so the drawing
  // buffer never has to be preserved (which costs performance every frame).
  const screenshot = () => {
    const { gl, scene, camera } = r3f.current
    gl.render(scene, camera)
    exportPNG(gl.domElement, `${model.id}.png`)
  }
  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else stageRef.current?.requestFullscreen?.()
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(jsxSnippet(model, params)) } catch { return }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const specs = [
    ['Triangles', stats.triangles],
    ['Vertices', stats.vertices],
    ['Meshes', stats.meshes],
    ['Parameters', Object.keys(model.params).length],
  ]

  return (
    <main className="viewer">
      <section className="viewer-main">
        <div className="stage" ref={stageRef} style={{ background: bg }}>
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
                cellColor={light ? '#b9bcc4' : '#2b2d33'} sectionColor={light ? '#8e929c' : '#3b3e46'}
              />
            )}
            <OrbitControls makeDefault autoRotate={view.autoRotate} autoRotateSpeed={1.2} minDistance={0.5} maxPolarAngle={Math.PI / 2.05} />
          </Canvas>
        </div>

        <div className="toolbar" role="toolbar" aria-label="Viewer">
          <div className="tool-group">
            <ToolButton label="Frame model" onClick={() => setFitKey((k) => k + 1)}><FrameIcon /></ToolButton>
            <ToolButton label="Auto-rotate" active={view.autoRotate} onClick={flip('autoRotate')}><RotateIcon /></ToolButton>
            <ToolButton label="Wireframe" active={view.wireframe} onClick={flip('wireframe')}><WireframeIcon /></ToolButton>
            <ToolButton label="Grid" active={view.grid} onClick={flip('grid')}><GridIcon /></ToolButton>
          </div>
          <div className="tool-group" role="radiogroup" aria-label="Background">
            {Object.entries(BACKGROUNDS).map(([name, c]) => (
              <button key={name} type="button" role="radio" className={`bg-swatch ${view.background === name ? 'on' : ''}`}
                title={`${name} background`} aria-label={`${name} background`} aria-checked={view.background === name}
                onClick={() => setView((s) => ({ ...s, background: name }))}>
                <span style={{ background: c }} />
              </button>
            ))}
          </div>
          <div className="tool-group">
            <ToolButton label="Save screenshot" onClick={screenshot}><CameraIcon /></ToolButton>
            <ToolButton label="Fullscreen" onClick={fullscreen}><ExpandIcon /></ToolButton>
          </div>
        </div>
      </section>

      <aside className="panel" aria-label="Model details">
        <section className="section info">
          <a className="eyebrow" href={libraryHref(model.category)}>{model.category}</a>
          <h1>{model.name}</h1>
          {model.description && <p className="subtle">{model.description}</p>}
          <dl className="specs">
            {specs.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v.toLocaleString()}</dd></div>
            ))}
          </dl>
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => exportGLB(groupRef.current, `${model.id}.glb`)}>
              <DownloadIcon />Download .glb
            </button>
            <button type="button" className="btn" onClick={copy} aria-live="polite">
              {copied ? <CheckIcon /> : <CopyIcon />}{copied ? 'Copied' : 'Copy JSX'}
            </button>
          </div>
        </section>

        <Inspector model={model} params={params} setParam={setParam} resetParams={() => setParams(defaultParams(model))} />

        {model.tags.length > 0 && (
          <section className="section">
            <div className="section-head"><h2>Tags</h2></div>
            <div className="tags">
              {model.tags.map((t) => (
                <a key={t} className="tag" href={libraryHref('All', [t])} title={`All models tagged ${t}`}>{t}</a>
              ))}
            </div>
          </section>
        )}
      </aside>
    </main>
  )
}
