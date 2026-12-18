import { useMemo } from 'react'
import * as THREE from 'three'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { categories, defaultParams, modelById, models } from '../models'
import { Flat } from '../lib/materials'
import { jitter } from '../lib/geometry'
import ErrorBoundary from '../lib/ErrorBoundary'

/**
 * A market corner composed from library models, at their real scale (1 unit = 1 m).
 * Positions come from each model's measured footprint so nothing overlaps.
 * [model id, x, z, rotation y, y offset, param overrides]
 */
const SCENE = [
  ['market-stall', 0, -1.3, 0],
  ['fence', -0.3, -2.4, 0],
  ['barrel-stack', -2.15, -0.25, 0.7],
  ['barrel', -0.8, 0.8, 0.3],
  ['bucket', -0.1, 1.3, -0.4],
  ['crate', 0.9, -0.2, 0.2],
  ['crate', 0.92, -0.2, -0.25, 0.5],
  ['hay-bale', 2.2, -0.9, 0.4],
  ['campfire', 1.2, 1.15, 0.3],
  ['firewood', 2.35, 0.6, 0.6],
  ['signpost', -1.95, 1.9, 0.5],
]
const ISLAND_R = 3.6
const ISLAND_H = 0.35

function Island() {
  const geo = useMemo(() => {
    const top = new THREE.CylinderGeometry(ISLAND_R, ISLAND_R * 0.92, ISLAND_H, 14, 1)
    top.translate(0, -ISLAND_H / 2, 0)
    jitter(top, 0.06, 4, [1, 0, 1])
    const under = new THREE.ConeGeometry(ISLAND_R * 0.9, 1.6, 14, 2)
    under.rotateX(Math.PI)
    under.translate(0, -ISLAND_H - 0.8, 0)
    jitter(under, 0.12, 9)
    return { top, under }
  }, [])
  return (
    <group>
      <mesh geometry={geo.top} receiveShadow>
        <Flat attach="material-0" color="#7a5a3c" />
        <Flat attach="material-1" color="#8db35a" />
        <Flat attach="material-2" color="#7a5a3c" />
      </mesh>
      <mesh geometry={geo.under}><Flat color="#6b4e34" /></mesh>
    </group>
  )
}

function Scene() {
  return (
    <group position={[0, -0.6, 0]}>
      <Island />
      {SCENE.map(([id, x, z, ry, y = 0, overrides], i) => {
        const model = modelById.get(id)
        if (!model) return null
        const { Component } = model
        return (
          <ErrorBoundary key={i} name={model.name}>
            <group position={[x, y, z]} rotation={[0, ry, 0]}>
              <Component {...defaultParams(model)} {...overrides} />
            </group>
          </ErrorBoundary>
        )
      })}
    </group>
  )
}

export default function Landing() {
  const facts = [
    [models.length, 'Models'],
    [categories.length, 'Categories'],
    ['.glb', 'Export'],
  ]
  return (
    <main className="landing">
      <section className="landing-copy">
        <h1>Low-poly models you can tune, then drop into your scene.</h1>
        <p className="landing-lead">Adjust colours, sizes and seeds, then download a .glb or copy the JSX.</p>
        <div className="landing-actions">
          <a className="btn primary lg" href="#/library">Browse the library</a>
          <a className="btn lg" href="#/model/market-stall">Open an example</a>
        </div>
        <dl className="facts">
          {facts.map(([v, k]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </section>

      <section className="landing-stage">
        <div className="landing-well">
          <Canvas shadows dpr={[1, 2]} camera={{ position: [8, 6.2, 9], fov: 30 }}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            aria-label="Market scene built from library models">
            <hemisphereLight args={['#ffffff', '#5a5a70', 1.05]} />
            <directionalLight
              castShadow position={[6, 10, 5]} intensity={2}
              shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}
              shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}
            />
            <directionalLight position={[-5, 4, -6]} intensity={0.45} color="#b8c8ff" />
            <Scene />
            <OrbitControls target={[0, 0.2, 0]} enableZoom={false} enablePan={false}
              minPolarAngle={0.6} maxPolarAngle={1.25} />
          </Canvas>
        </div>
      </section>
    </main>
  )
}
