/**
 * Stone Slabs: thick, flat, chamfered stone slabs stacked with an offset, each smaller than
 * the one below and resting on its top. A long bottom slab may be cracked into two pieces.
 * Every slab is a convex hull over a chamfered box. Built from the Countryside sheets
 * (sheet 2, top right).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { boxPoints, hull } from '@/lib/rock'

export const meta = {
  name: 'Stone Slabs',
  category: 'Nature',
  tags: ['rock', 'slab', 'stone', 'flat', 'ledge', 'countryside'],
  description: 'Thick flat chamfered stone slabs stacked with an offset.',
  reference: '/references/countryside-2.png',
  params: {
    color: { type: 'color', default: '#9d9ca2', label: 'Stone' },
    layers: { type: 'int', min: 1, max: 3, default: 2, label: 'Layers' },
    length: { type: 'number', min: 0.8, max: 4, step: 0.05, default: 2.2, label: 'Length' },
    cracked: { type: 'boolean', default: true, label: 'Cracked base' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function StoneSlabs({ color = '#9d9ca2', layers = 2, length = 2.2, cracked = true, seed = 3, ...props }) {
  const n = Math.max(1, Math.round(layers))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const out = []
    let y = 0, L = length, D = length * 0.48, x = 0, z = 0
    for (let i = 0; i < n; i++) {
      const T = length * (0.14 + rand() * 0.03)
      const slab = (x0, x1) => {
        const pts = boxPoints(rand, [x0, y, z - D / 2], [x1, y + T, z + D / 2], { cut: 0.22, jit: 0.025 })
        if (y > 0) pts.forEach((p) => { if (p.y < y + 1e-6) p.y = y - T * 0.06 }) // sink into the slab below
        out.push(hull(pts, { ground: y === 0 }))
      }
      if (i === 0 && cracked && n > 0) {
        const cut = x - L / 2 + L * (0.55 + rand() * 0.1)
        slab(x - L / 2, cut - L * 0.006)
        slab(cut + L * 0.006, x + L / 2)
      } else slab(x - L / 2, x + L / 2)
      // Next slab: smaller, shifted towards the back-left, on this one's top.
      y += T * 0.97
      const nl = L * (0.72 + rand() * 0.12), nd = D * (0.8 + rand() * 0.1)
      x += (rand() - 0.5) * (L - nl) * 0.9
      z -= (D - nd) * 0.5
      L = nl; D = nd
    }
    return out
  }, [n, length, cracked, seed])

  return (
    <group {...props}>
      {geo.map((g, i) => <Part key={i} color={i % 2 ? tint(color, 0.03) : color} geometry={g} />)}
    </group>
  )
}
