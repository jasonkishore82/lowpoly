/**
 * Pumpkin: a squat ribbed pumpkin with a dimpled top, a short curled stem and an optional
 * leaf. The body is a lofted ring skin (`loftRings` + `skin`) whose ring points are pushed in
 * along the grooves between ribs; the top cap dips down into the dimple. The leaf is a Leafy
 * Plant with two leaves.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { loftRings, skin } from '@/lib/creature'
import { limb, trisGeometry } from '@/lib/rock'
import LeafyPlant from '@/models/nature/LeafyPlant'

export const meta = {
  name: 'Pumpkin',
  category: 'Props',
  tags: ['pumpkin', 'squash', 'vegetable', 'food', 'harvest', 'autumn', 'farm', 'asset-ideas'],
  description: 'Squat ribbed pumpkin with a dimpled top, curled stem and a leaf.',
  reference: null,
  params: {
    color: { type: 'color', default: '#f08a2a', label: 'Pumpkin' },
    stemColor: { type: 'color', default: '#7a7a3a', label: 'Stem' },
    size: { type: 'number', min: 0.15, max: 1.5, step: 0.01, default: 0.45, label: 'Width' },
    ribs: { type: 'int', min: 5, max: 12, default: 8, label: 'Ribs' },
    leaf: { type: 'boolean', default: true, label: 'Leaf' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

// [height, radius] fractions of the pumpkin's width, bottom to top.
const PROFILE = [[0, 0.22], [0.05, 0.36], [0.16, 0.48], [0.32, 0.5], [0.48, 0.44], [0.58, 0.3], [0.62, 0.14]]

export default function Pumpkin({
  color = '#f08a2a', stemColor = '#7a7a3a', size = 0.45, ribs = 8, leaf = true, seed = 4, ...props
}) {
  const S = size
  const n = Math.max(3, Math.round(ribs))
  const top = PROFILE[PROFILE.length - 1][0] * S
  const geo = useGeometry(() => {
    const segs = n * 2
    const rings = loftRings(PROFILE.map(([y, r]) => ({ z: 0, y: y * S, a: r * S, b: r * S })), segs)
    // Grooves: every other ring point sits in a groove, pulled towards the axis.
    rings.forEach((ring, i) => {
      if (i === 0) return
      ring.forEach((p, k) => {
        if (k % 2) return
        const c = ring.centre
        p.x = c.x + (p.x - c.x) * 0.86
        p.z = c.z + (p.z - c.z) * 0.86
      })
    })
    const tris = skin(rings, { tipStart: 0, tipEnd: -0.45 }) // the top cap dips into a dimple
    const body = trisGeometry(tris.flatMap((t) => t.v))
    // Stem: a short tapering prism that leans over and curls.
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    const st = []
    const r0 = S * 0.05
    const base = V(0, top - S * 0.06, 0), mid = V(S * 0.02, top + S * 0.1, 0), tip = V(S * 0.09, top + S * 0.14, S * 0.02)
    limb(st, base, mid, r0, r0 * 0.8, { sides: 5 })
    limb(st, mid, tip, r0 * 0.8, r0 * 0.45, { sides: 5 })
    return { body, stem: trisGeometry(st) }
  }, [S, n, seed])

  return (
    <group {...props}>
      <Part color={color} geometry={geo.body} />
      <Part color={stemColor} geometry={geo.stem} />
      {leaf && <LeafyPlant leaves={2} size={S * 0.45} color="#5aa04a" color2="#4a8a3e" seed={seed} position={[0, top - S * 0.03, 0]} />}
    </group>
  )
}
