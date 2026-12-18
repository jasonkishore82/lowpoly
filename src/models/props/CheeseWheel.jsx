/**
 * Cheese Wheel: a round cheese with a slightly bulging rind, a wedge cut out to show the pale
 * inside with a few holes, and the cut wedge lying beside it, optionally on a round wooden
 * board. The wheel and wedge are prisms over a sector outline, painted per facet: rind on the
 * top, bottom and round side, cheese on the cut faces.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, useGeometry } from '@/lib/geometry'
import { paintedGeometry } from '@/lib/creature'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Cheese Wheel',
  category: 'Props',
  tags: ['cheese', 'food', 'dairy', 'market', 'kitchen', 'asset-ideas'],
  description: 'Round cheese with a wedge cut out showing the holey inside, the wedge beside it, on a board.',
  reference: null,
  params: {
    rindColor: { type: 'color', default: '#e8b443', label: 'Rind' },
    cheeseColor: { type: 'color', default: '#f6d97a', label: 'Cheese' },
    radius: { type: 'number', min: 0.1, max: 0.6, step: 0.01, default: 0.25, label: 'Radius' },
    cut: { type: 'boolean', default: true, label: 'Wedge cut' },
    board: { type: 'boolean', default: true, label: 'Board' },
  },
}

const SEG = 14
const CUT = Math.PI / 4 // the missing wedge

/**
 * Prism over a sector (angles a0..a1, radius r, height h) with a rind that bulges out by
 * `bulge` at mid height. Returns triangle records tagged `cut: true` on the radial faces.
 */
function sector(r, h, a0, a1, bulge, full) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const k = Math.max(2, Math.round((SEG * (a1 - a0)) / (Math.PI * 2)))
  const at = (i, y, rr) => {
    const a = a0 + (i / k) * (a1 - a0)
    return V(Math.cos(a) * rr, y, -Math.sin(a) * rr)
  }
  const ys = [0, h / 2, h], rs = [r, r * (1 + bulge), r]
  const tris = []
  const c0 = V(0, 0, 0), c1 = V(0, h, 0)
  for (let i = 0; i < k; i++) {
    tris.push({ v: [c1, at(i, h, r), at(i + 1, h, r)] }, { v: [c0, at(i + 1, 0, r), at(i, 0, r)] })
    for (let j = 0; j < 2; j++) {
      const a = at(i, ys[j], rs[j]), b = at(i + 1, ys[j], rs[j]), c = at(i + 1, ys[j + 1], rs[j + 1]), d = at(i, ys[j + 1], rs[j + 1])
      tris.push({ v: [a, b, c] }, { v: [a, c, d] })
    }
  }
  if (!full) {
    for (const [i, flip] of [[0, false], [k, true]]) {
      const p = [0, 1, 2].map((j) => at(i, ys[j], rs[j]))
      const q = [c0, V(0, h / 2, 0), c1]
      for (let j = 0; j < 2; j++) {
        const t1 = [q[j], p[j], p[j + 1]], t2 = [q[j], p[j + 1], q[j + 1]]
        tris.push({ v: flip ? t1 : [t1[0], t1[2], t1[1]], cut: true }, { v: flip ? t2 : [t2[0], t2[2], t2[1]], cut: true })
      }
    }
  }
  return tris
}

export default function CheeseWheel({
  rindColor = '#e8b443', cheeseColor = '#f6d97a', radius = 0.25, cut = true, board = true, ...props
}) {
  const R = radius, H = R * 0.55
  const lift = board ? R * 0.1 : 0
  const geo = useGeometry(() => {
    const paint = (t) => (t.cut ? cheeseColor : rindColor)
    const wheel = paintedGeometry(cut ? sector(R, H, CUT / 2, Math.PI * 2 - CUT / 2, 0.06, false) : sector(R, H, 0, Math.PI * 2, 0.06, true), paint, { tone: 0.02 })
    // The wedge: pulled out of the gap and turned a little.
    const wedge = cut ? paintedGeometry(sector(R, H, -CUT / 2, CUT / 2, 0.06, false), paint, { tone: 0.02 }) : null
    // Holes: small darker discs on the two cut faces of the wheel.
    const holes = []
    if (cut) {
      for (const [a, f, y] of [[CUT / 2, 0.45, 0.35], [CUT / 2, 0.75, 0.62], [-CUT / 2, 0.6, 0.4], [-CUT / 2, 0.3, 0.68]]) {
        const n = new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(a > 0 ? 1 : -1) // out of each cut face, into the gap
        const p = new THREE.Vector3(Math.cos(a) * R * f, H * y, -Math.sin(a) * R * f).addScaledVector(n, 0.002)
        holes.push(new THREE.CircleGeometry(R * 0.07, 6).lookAt(n).translate(p.x, p.y, p.z))
      }
    }
    const plate = new THREE.CylinderGeometry(R * 1.9, R * 1.95, lift, 14).translate(0, lift / 2, 0)
    return { wheel, wedge, holes: merge(holes), plate }
  }, [R, H, cut, lift, rindColor, cheeseColor])

  return (
    <group {...props}>
      {board && <Part color="#a8784e" geometry={geo.plate} />}
      {/* The wheel sits left of centre with its gap facing +X; the wedge lies in front of the gap. */}
      <group position={[cut ? -R * 0.4 : 0, lift, 0]}>
        <Part color="#ffffff" geometry={geo.wheel} material={{ vertexColors: true }} />
        {geo.wedge && (
          <group position={[R * 1.2, 0, R * 0.1]} rotation={[0, 0.3, 0]}>
            <Part color="#ffffff" geometry={geo.wedge} material={{ vertexColors: true }} />
          </group>
        )}
        <Part color={tint(cheeseColor, -0.1)} geometry={geo.holes} material={{ side: THREE.DoubleSide }} />
      </group>
    </group>
  )
}
