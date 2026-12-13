/**
 * Kindling: thin seven-sided sticks with a slight bend. "pile" lays seven sticks across each
 * other as in the turnaround (two long ones crossing high in an X over a flat layer);
 * "teepee" leans five sticks together. Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Kindling',
  category: 'Props',
  tags: ['sticks', 'kindling', 'wood', 'fire', 'medieval-market'],
  description: 'Thin straight sticks lying across each other, or leaned together in a teepee.',
  reference: '/references/medieval-market/kindling.png',
  params: {
    woodColor: { type: 'color', default: '#8a5838', label: 'Wood' },
    layout: { type: 'select', options: ['pile', 'teepee'], default: 'pile', label: 'Layout' },
    thickness: { type: 'number', min: 0.012, max: 0.04, step: 0.002, default: 0.022, label: 'Thickness' },
    seed: { type: 'seed', default: 9, label: 'Seed' },
  },
}

// Stick ends read off the top-down view (pixels, centre 1610,1085, 1 px = 1.78 mm), lower
// layer first. Heights are not typed: settle() drops each stick onto the ones before it.
const PX = 0.00178
const PILE = [
  [[1385, 1075], [1860, 1130]],
  [[1430, 1200], [1830, 1040]],
  [[1450, 1255], [1745, 1060]],
  [[1470, 1005], [1850, 985]],
  [[1360, 1150], [1690, 990]],
  [[1395, 925], [1800, 1265]],
  [[1785, 915], [1425, 1210]],
].map((s) => s.map(([x, z]) => [(x - 1610) * PX, (z - 1085) * PX]))

/** Where 2D segments a-b and c-d cross: [s along a-b, u along c-d], or null. */
function cross2d(a, b, c, d) {
  const rx = b[0] - a[0], rz = b[1] - a[1], qx = d[0] - c[0], qz = d[1] - c[1]
  const den = rx * qz - rz * qx
  if (Math.abs(den) < 1e-9) return null
  const s = ((c[0] - a[0]) * qz - (c[1] - a[1]) * qx) / den
  const u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / den
  return [s, u]
}

/**
 * Drop sticks one by one (radius r, given as top-view ends) onto the ground and the sticks
 * already placed. Each comes to rest on the two supports that give the lowest centre with
 * the middle between them, so every stick touches what holds it up: no floating sticks.
 * Returns 3D centre-line ends [x, y, z].
 */
function settle(sticks, r) {
  const placed = []
  const contact = 2 * r * 0.88 // a hair less than touching, so the bent sticks never show a gap
  return sticks.map(([a, b]) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1])
    const e = r / len // the stick body runs a radius past each end point
    const cons = [[-e, r], [1 + e, r]] // [position along the stick, lowest centre height there]
    for (const p of placed) {
      const hit = cross2d(a, b, p.a, p.b)
      if (!hit) continue
      const [s, u] = hit
      const ep = r / p.len
      if (s < -e || s > 1 + e || u < -ep || u > 1 + ep) continue
      cons.push([s, p.ya + u * (p.yb - p.ya) + contact])
    }
    let best = null
    for (const [si, hi] of cons) {
      for (const [sj, hj] of cons) {
        if (!(si < sj && si <= 0.5 && sj >= 0.5)) continue
        const k = (hj - hi) / (sj - si)
        const y = (s) => hi + k * (s - si)
        if (cons.some(([sc, hc]) => y(sc) < hc - 1e-6)) continue
        if (!best || y(0.5) < best.mid) best = { mid: y(0.5), ya: y(0), yb: y(1) }
      }
    }
    placed.push({ a, b, len, ya: best.ya, yb: best.yb })
    return [[a[0], best.ya, a[1]], [b[0], best.yb, b[1]]]
  })
}

const TEEPEE = Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * Math.PI * 2
  return [[Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28], [Math.cos(a + 2.4) * 0.05, 0.55, Math.sin(a + 2.4) * 0.05]]
})

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0)

export default function Kindling({ woodColor = '#8a5838', layout = 'pile', thickness = 0.022, seed = 9, ...props }) {
  const geo = useGeometry(() => {
    const r = thickness * 1.05 // mean radius of the slightly tapered stick
    const sticks = layout === 'teepee'
      ? TEEPEE.map(([a, b]) => [[a[0], a[1] + thickness, a[2]], b])
      : settle(PILE, r)
    return sticks.map(([a, b], i) => {
    _a.set(...a); _b.set(...b)
    const dir = _b.clone().sub(_a)
    const len = dir.length() + thickness * 2
    // Two length segments; the middle ring is nudged sideways for a slight bend.
    const g = new THREE.CylinderGeometry(thickness, thickness * 1.1, len, 7, 2)
    jitter(g, thickness * 0.5, seed * 11 + i, [1, 0, 1])
    // Bake the placement into the geometry, then flatten anything below the ground so a
    // stick resting on the ground meets it with a flat patch instead of poking through.
    g.applyMatrix4(new THREE.Matrix4().compose(
      _a.clone().add(_b).multiplyScalar(0.5),
      new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()),
      new THREE.Vector3(1, 1, 1)))
    const p = g.attributes.position
    for (let v = 0; v < p.count; v++) if (p.getY(v) < 0) p.setY(v, 0)
    p.needsUpdate = true
    g.computeVertexNormals()
    return g
    })
  }, [layout, thickness, seed])

  return (
    <group {...props}>
      {geo.map((g, i) => <Part key={i} color={woodColor} geometry={g} />)}
    </group>
  )
}
