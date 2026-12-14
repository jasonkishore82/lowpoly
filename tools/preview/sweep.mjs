// Param sweep: for each model file, render defaults, every number/int param at min and max,
// every boolean flipped and seed = 99; print the triangle count per case and flag NaN or
// anything below y = -0.005. Run from the repo root:
//   node tools/preview/sweep.mjs ./src/models/a/A.jsx ./src/models/b/B.jsx
import { createRequire } from 'node:module'
import React from 'react'
import { createServer } from 'vite'
const require = createRequire(import.meta.url)
const THREE = require('three')
const { createRoot, extend } = require('@react-three/fiber')
extend(THREE)
const files = process.argv.slice(2)
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const stubGl = { setPixelRatio() {}, setSize() {}, render() {}, dispose() {}, setClearColor() {}, getPixelRatio: () => 1,
  xr: { enabled: false, isPresenting: false, addEventListener() {}, removeEventListener() {}, setAnimationLoop() {} },
  shadowMap: {}, domElement: { style: {}, addEventListener() {}, removeEventListener() {} }, info: { render: {} },
  setAnimationLoop() {}, getSize: (v) => v.set(100, 100), capabilities: {}, properties: {} }
async function measure(Comp, props) {
  const canvas = { style: {}, width: 100, height: 100, addEventListener() {}, removeEventListener() {}, getContext: () => null }
  let g; const root = createRoot(canvas)
  await root.configure({ gl: stubGl, frameloop: 'never', size: { width: 100, height: 100, top: 0, left: 0 } })
  root.render(React.createElement('group', { ref: (r) => { if (r) g = r } }, React.createElement(Comp, props)))
  await new Promise((r) => setTimeout(r, 60))
  g.updateWorldMatrix(true, true)
  let tris = 0, nan = 0, minY = Infinity
  const v = new THREE.Vector3()
  g.traverse((o) => { if (!o.isMesh) return
    const p = o.geometry.attributes.position
    tris += (o.geometry.index ? o.geometry.index.count : p.count) / 3
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); if (!Number.isFinite(v.x + v.y + v.z)) nan++; minY = Math.min(minY, v.y) } })
  root.unmount()
  return { tris, nan, minY }
}
for (const f of files) {
  const mod = await server.ssrLoadModule(f)
  const defs = Object.fromEntries(Object.entries(mod.meta.params).map(([k, p]) => [k, p.default]))
  const cases = [['default', defs]]
  for (const [k, p] of Object.entries(mod.meta.params)) {
    if (p.type === 'number' || p.type === 'int') { cases.push([`${k}=min`, { ...defs, [k]: p.min }], [`${k}=max`, { ...defs, [k]: p.max }]) }
    if (p.type === 'boolean') cases.push([`${k}=${!p.default}`, { ...defs, [k]: !p.default }])
    if (p.type === 'seed') cases.push([`${k}=99`, { ...defs, [k]: 99 }])
  }
  const out = []
  for (const [name, props] of cases) {
    const r = await measure(mod.default, props)
    out.push(`${name}:${r.tris}${r.nan ? ` NaN${r.nan}` : ''}${r.minY < -0.005 ? ` minY${r.minY.toFixed(3)}` : ''}`)
  }
  console.log(`${mod.meta.name}  ${out.join('  ')}`)
}
await server.close(); process.exit(0)
