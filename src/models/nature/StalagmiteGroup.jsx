/**
 * Stalagmite Group: a cluster of pointed cave stalagmites of different heights rising from a
 * low lumpy rock base. Each stalagmite is a hull over jittered six-point rings that narrow to
 * a sharp tip; the base is a low rock mound like the Rock Scatter pebbles, only bigger.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Stalagmite Group',
  category: 'Nature',
  tags: ['stalagmite', 'cave', 'rock', 'spike', 'underground', 'asset-ideas'],
  description: 'Cluster of pointed cave stalagmites of different heights on a low lumpy rock base.',
  reference: null,
  params: {
    color: { type: 'color', default: '#b5a189', label: 'Stone' },
    baseColor: { type: 'color', default: '#968470', label: 'Base' },
    height: { type: 'number', min: 0.4, max: 4, step: 0.05, default: 1.4, label: 'Height' },
    count: { type: 'int', min: 1, max: 9, default: 6, label: 'Stalagmites' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

/** One stalagmite: jittered rings narrowing from radius r at the ground to a tip at h. */
function spike(rand, r, h, x, z, lean) {
  const pts = []
  const rings = 4
  for (let i = 0; i < rings; i++) {
    const t = i / rings
    const rr = r * Math.pow(1 - t, 0.85)
    const off = rand() * 6.3
    for (let k = 0; k < 6; k++) {
      const a = off + (k / 6) * Math.PI * 2
      const j = range(rand, 0.85, 1.15)
      pts.push(new THREE.Vector3(x + Math.cos(a) * rr * j + lean[0] * t * h, t * h, z + Math.sin(a) * rr * j + lean[1] * t * h))
    }
  }
  pts.push(new THREE.Vector3(x + lean[0] * h, h, z + lean[1] * h))
  return hull(pts)
}

export default function StalagmiteGroup({
  color = '#b5a189', baseColor = '#968470', height = 1.4, count = 6, seed = 6, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const lists = [[], []]
    const n = Math.max(1, Math.round(count))
    const placed = []
    for (let i = 0; i < n; i++) {
      const s = i === 0 ? 1 : range(rand, 0.3, 0.75)
      const r = H * 0.16 * (0.5 + s * 0.5)
      let x = 0, z = 0
      for (let t = 0; t < 30 && i > 0; t++) {
        const a = rand() * Math.PI * 2, d = H * range(rand, 0.18, 0.42)
        x = Math.cos(a) * d; z = Math.sin(a) * d
        if (placed.every(([px, pz, pr]) => Math.hypot(px - x, pz - z) > (pr + r) * 0.7)) break
      }
      placed.push([x, z, r])
      const lean = [range(rand, -0.06, 0.06), range(rand, -0.06, 0.06)]
      lists[i % 2].push(spike(rand, r, H * s, x, z, lean))
    }
    const R = H * 0.5
    const base = hull(blobPoints(rand, [0, 0, 0], [R, H * 0.1, R * 0.85], 18, 0.2))
    return { a: merge(lists[0]), b: merge(lists[1]), base }
  }, [H, count, seed])

  return (
    <group {...props}>
      <Part color={baseColor} geometry={geo.base} />
      <Part color={color} geometry={geo.a} />
      <Part color={tint(color, -0.05)} geometry={geo.b} />
    </group>
  )
}
