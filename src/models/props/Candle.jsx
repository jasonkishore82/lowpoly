/**
 * Candle / Candelabra: a wax candle with drips in a brass dish with a ring handle, or a brass
 * candelabra (domed foot, stem, S-curved arms with cups) holding three to five candles. The
 * flames are the shared faceted `Fire`, with one warm light for the whole piece.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { Fire, flameGeometry } from '@/lib/fire'
import { limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Candle / Candelabra',
  category: 'Props',
  tags: ['candle', 'candelabra', 'light', 'wax', 'brass', 'flame', 'asset-ideas'],
  description: 'Dripping wax candle in a brass dish, or a brass candelabra of three to five candles.',
  reference: null,
  params: {
    waxColor: { type: 'color', default: '#f2e6c8', label: 'Wax' },
    metalColor: { type: 'color', default: '#b8913a', label: 'Brass' },
    style: { type: 'select', options: ['candle', 'candelabra'], default: 'candle', label: 'Style' },
    height: { type: 'number', min: 0.06, max: 0.3, step: 0.01, default: 0.14, label: 'Candle height' },
    branches: { type: 'int', min: 3, max: 5, default: 3, label: 'Candles (candelabra)' },
    lit: { type: 'boolean', default: true, label: 'Lit' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const SEG = 10
const lathe = (pts, segs = SEG) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), segs)

/** Candle of radius r and height h standing on y = 0, with wax drips down the side. */
function candle(r, h, seed, drips = 3, sides = 8) {
  const rand = seeded(seed)
  const d = []
  for (let i = 0; i < drips; i++) {
    const a = rand() * Math.PI * 2, len = h * range(rand, 0.15, 0.45)
    const at = (y) => new THREE.Vector3(Math.cos(a) * r * 0.97, y, Math.sin(a) * r * 0.97)
    limb(d, at(h - r * 0.1), at(h - len), r * 0.2, r * 0.14, { sides: 4 })
  }
  return merge([new THREE.CylinderGeometry(r, r * 1.02, h, sides).translate(0, h / 2, 0), trisGeometry(d)])
}

export default function Candle({
  waxColor = '#f2e6c8', metalColor = '#b8913a', style = 'candle', height = 0.14, branches = 3, lit = true, seed = 2, ...props
}) {
  const h = height
  const multi = style === 'candelabra'
  const n = multi ? Math.round(branches) : 1

  const geo = useGeometry(() => {
    const spots = [] // candle bases [x, y, z] and radius
    const metal = []
    if (!multi) {
      metal.push(lathe([[0, 0], [0.075, 0], [0.085, 0.012], [0.08, 0.018], [0.032, 0.018], [0.032, 0.04], [0.036, 0.045], [0, 0.045]]))
      metal.push(new THREE.TorusGeometry(0.022, 0.006, 3, 8).translate(0.1, 0.028, 0))
      spots.push({ at: [0, 0.045, 0], r: 0.026 })
    } else {
      const top = 0.34
      metal.push(lathe([[0, 0], [0.11, 0], [0.12, 0.015], [0.085, 0.03], [0.04, 0.05], [0.022, 0.08], [0, 0.08]], 8))
      const t = []
      const V = (x, y, z) => new THREE.Vector3(x, y, z)
      limb(t, V(0, 0.07, 0), V(0, top, 0), 0.016, 0.013, { sides: 6 })
      const knot = new THREE.SphereGeometry(0.026, 6, 4).translate(0, 0.2, 0)
      const cup = (x, y, z) => lathe([[0, 0], [0.026, 0.016], [0.028, 0.026], [0, 0.026]], 6).translate(x, y, z)
      metal.push(knot, cup(0, top, 0))
      spots.push({ at: [0, top + 0.024, 0], r: 0.018 })
      // S-curved arms from the knot out and up to a cup each.
      for (let i = 0; i < n - 1; i++) {
        const a = (i / (n - 1)) * Math.PI * 2 + (n === 3 ? 0 : Math.PI / 4)
        const P = (rad, y) => V(Math.cos(a) * rad, y, Math.sin(a) * rad)
        const path = [P(0, 0.2), P(0.07, 0.18), P(0.13, 0.21), P(0.14, top - 0.06)]
        for (let k = 0; k < path.length - 1; k++) limb(t, path[k], path[k + 1], 0.011, 0.01, { sides: 4 })
        const c = P(0.14, top - 0.06)
        metal.push(cup(c.x, c.y, c.z))
        spots.push({ at: [c.x, c.y + 0.024, c.z], r: 0.018 })
      }
      metal.push(trisGeometry(t))
    }
    const candles = spots.map((s, i) => {
      const ch = multi && i > 0 ? h * 0.8 : h
      return { g: candle(s.r, ch, seed * 5 + i, multi ? 2 : 3, multi ? 6 : 8).translate(...s.at), top: [s.at[0], s.at[1] + ch, s.at[2]], r: s.r }
    })
    const flames = candles.map((c, i) => ({ g: flameGeometry(c.r * 0.6, c.r * 2.6, seed + i, multi ? 4 : 5), pos: [c.top[0], c.top[1] + 0.008, c.top[2]] }))
    const wicks = merge(candles.map((c) => new THREE.BoxGeometry(0.004, 0.014, 0.004).translate(c.top[0], c.top[1] + 0.005, c.top[2])))
    return { metal: merge(metal), wax: merge(candles.map((c) => c.g)), wicks, flames, lightY: Math.max(...candles.map((c) => c.top[1])) + 0.08 }
  }, [h, multi, n, seed])

  return (
    <group {...props}>
      <Part color={metalColor} geometry={geo.metal} material={{ metalness: 0.4, roughness: 0.45 }} />
      <Part color={waxColor} geometry={geo.wax} />
      <Part color="#2b2522" geometry={geo.wicks} />
      {lit && <Fire flames={geo.flames} lightY={geo.lightY} lightIntensity={multi ? 1.6 : 0.8} />}
    </group>
  )
}
