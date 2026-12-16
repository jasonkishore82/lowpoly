/**
 * Leafy Plant: a low rosette of broad, flat, pointed leaves spreading out from the centre.
 * Each leaf rises from the centre, arches and dips towards its tip, and is folded a little
 * along its midrib (six triangles), in two alternating greens. Built from the Countryside
 * sheets (sheet 5, the small leafy plants).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Leafy Plant',
  category: 'Nature',
  tags: ['plant', 'leaves', 'rosette', 'ground cover', 'countryside'],
  description: 'Low rosette of broad flat pointed leaves spreading from the centre.',
  reference: '/references/countryside-5.png',
  params: {
    color: { type: 'color', default: '#4fc35a', label: 'Leaves' },
    color2: { type: 'color', default: '#3a9a48', label: 'Dark leaves' },
    leaves: { type: 'int', min: 3, max: 8, default: 5, label: 'Leaves' },
    size: { type: 'number', min: 0.1, max: 0.8, step: 0.01, default: 0.3, label: 'Size' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

export default function LeafyPlant({ color = '#4fc35a', color2 = '#3a9a48', leaves = 5, size = 0.3, seed = 4, ...props }) {
  const n = Math.max(1, Math.round(leaves))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const out = [[], []]
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.5
      const L = size * (0.75 + rand() * 0.3)
      const W = L * 0.42
      const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx
      const up = size * (0.25 + rand() * 0.15) // arch height
      const fold = W * 0.18 // edges sit below the midrib
      const pt = (r, y, s) => V(dx * r + px * s, y, dz * r + pz * s)
      const base = pt(0, size * 0.04, 0)
      const m1 = pt(L * 0.45, up, 0), l1 = pt(L * 0.4, up - fold, W / 2), r1 = pt(L * 0.4, up - fold, -W / 2)
      const tip = pt(L, up * 0.35, 0)
      const l2 = pt(L * 0.72, up * 0.75 - fold, W * 0.3), r2 = pt(L * 0.72, up * 0.75 - fold, -W * 0.3)
      out[i % 2].push(base, l1, m1, base, m1, r1, m1, l1, l2, m1, r2, r1, m1, l2, tip, m1, tip, r2)
    }
    return { a: trisGeometry(out[0]), b: trisGeometry(out[1]) }
  }, [n, size, seed])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={color} geometry={geo.a} material={ds} />
      <Part color={color2} geometry={geo.b} material={ds} />
    </group>
  )
}
