// Render a model's default export through an r3f root with a stub GL (no browser) and dump
// world-space triangles + colours to JSON for render8.py. Run from the repo root:
//   node tools/preview/export.mjs ./src/models/<cat>/<Model>.jsx out.json ['{"param":1}']
// Prints tris, NaN count, bounding size and minY.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import React from 'react'
import { createServer } from 'vite'
const require = createRequire(import.meta.url)
const THREE = require('three')
const { createRoot, extend } = require('@react-three/fiber')
extend(THREE)
const [, , modPath, out, propsJson = '{}'] = process.argv
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const mod = await server.ssrLoadModule(modPath)
const defaults = Object.fromEntries(Object.entries(mod.meta.params).map(([k, v]) => [k, v.default]))
const stubGl = { setPixelRatio() {}, setSize() {}, render() {}, dispose() {}, setClearColor() {}, getPixelRatio: () => 1,
  xr: { enabled: false, isPresenting: false, addEventListener() {}, removeEventListener() {}, setAnimationLoop() {} },
  shadowMap: {}, domElement: { style: {}, addEventListener() {}, removeEventListener() {} }, info: { render: {} },
  setAnimationLoop() {}, getSize: (v) => v.set(100, 100), capabilities: {}, properties: {} }
const canvas = { style: {}, width: 100, height: 100, addEventListener() {}, removeEventListener() {}, getContext: () => null }
let g
const root = createRoot(canvas)
await root.configure({ gl: stubGl, frameloop: 'never', size: { width: 100, height: 100, top: 0, left: 0 } })
root.render(React.createElement('group', { ref: (r) => { if (r) g = r } }, React.createElement(mod.default, { ...defaults, ...JSON.parse(propsJson) })))
await new Promise((r) => setTimeout(r, 120))
g.updateWorldMatrix(true, true)
const tris = []; let nan = 0
g.traverse((o) => {
  if (!o.isMesh) return
  const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
  const p = geo.attributes.position, c = geo.attributes.color
  // Multi-material meshes (cut ends vs bark): colour each triangle from its group's material.
  const mats = Array.isArray(o.material) ? o.material : [o.material]
  const matAt = (i) => {
    if (mats.length === 1) return mats[0]
    const gr = geo.groups.find((q) => i >= q.start && i < q.start + q.count)
    return mats[gr ? gr.materialIndex : 0] ?? mats[0]
  }
  const v = new THREE.Vector3()
  for (let i = 0; i < p.count; i += 3) {
    const t = []
    for (let j = 0; j < 3; j++) { v.fromBufferAttribute(p, i + j).applyMatrix4(o.matrixWorld); if (!Number.isFinite(v.x + v.y + v.z)) nan++; t.push([v.x, v.y, v.z]) }
    const m = matAt(i), mc = m.color
    const col = c && m.vertexColors ? [c.getX(i), c.getY(i), c.getZ(i)] : [mc.r, mc.g, mc.b]
    tris.push([t, col])
  }
})
fs.writeFileSync(out, JSON.stringify(tris))
const box = new THREE.Box3().setFromObject(g); const s = box.getSize(new THREE.Vector3())
console.log(`tris ${tris.length}  NaN ${nan}  size w ${s.x.toFixed(2)} h ${s.y.toFixed(2)} d ${s.z.toFixed(2)}  minY ${box.min.y.toFixed(3)}`)
root.unmount(); await server.close(); process.exit(0)
