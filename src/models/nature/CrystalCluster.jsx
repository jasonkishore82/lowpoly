/**
 * Crystal Cluster: a spray of six-sided pointed crystals growing out of a low rock, the
 * tallest in the middle and the rest leaning outward. Each crystal is a hull over a hexagonal
 * prism with a pointed tip; its base sinks below the rock so every crystal grows out of it.
 * The crystals glow a little (emissive), adjustable.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Crystal Cluster',
  category: 'Nature',
  tags: ['crystal', 'gem', 'mineral', 'magic', 'cave', 'fantasy', 'asset-ideas'],
  description: 'Spray of glowing six-sided pointed crystals growing out of a low rock.',
  reference: null,
  params: {
    color: { type: 'color', default: '#7fd8f2', label: 'Crystal' },
    rockColor: { type: 'color', default: '#7d7a86', label: 'Rock' },
    height: { type: 'number', min: 0.3, max: 3, step: 0.05, default: 1, label: 'Height' },
    count: { type: 'int', min: 1, max: 12, default: 7, label: 'Crystals' },
    glow: { type: 'number', min: 0, max: 2, step: 0.05, default: 0.5, label: 'Glow' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

/** Crystal points: hexagonal prism of radius r from y = -r to y = h, tip on top, tilted by q. */
function crystal(rand, r, h, q, at) {
  const pts = []
  const off = rand() * Math.PI
  for (const y of [-r * 0.7, h]) {
    for (let k = 0; k < 6; k++) {
      const a = off + (k / 6) * Math.PI * 2
      pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r))
    }
  }
  pts.push(new THREE.Vector3(0, h + r * range(rand, 1.3, 1.9), 0))
  return hull(pts.map((p) => p.applyQuaternion(q).add(at)))
}

export default function CrystalCluster({
  color = '#7fd8f2', rockColor = '#7d7a86', height = 1, count = 7, glow = 0.5, seed = 3, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const lists = [[], []]
    const n = Math.max(1, Math.round(count))
    const off = rand() * 6.3
    for (let i = 0; i < n; i++) {
      const main = i === 0
      const s = main ? 1 : range(rand, 0.35, 0.7)
      const a = off + (i / Math.max(1, n - 1)) * Math.PI * 2 + range(rand, -0.3, 0.3)
      const d = main ? 0 : H * range(rand, 0.1, 0.22)
      const at = new THREE.Vector3(Math.cos(a) * d, H * 0.1, Math.sin(a) * d)
      const tilt = main ? range(rand, 0, 0.12) : range(rand, 0.35, 0.8)
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), -tilt)
      const r = H * 0.11 * (main ? 1 : 0.55 + s * 0.4)
      lists[i % 2].push(crystal(rand, r, H * 0.72 * s, q, at))
    }
    // The rock: a low lumpy mound the crystals grow from.
    const R = H * 0.36
    const rock = hull(blobPoints(rand, [0, H * 0.04, 0], [R, H * 0.16, R * 0.85], 16, 0.2))
    return { a: merge(lists[0]), b: merge(lists[1]), rock }
  }, [H, count, seed])

  const glowMat = (c) => ({ emissive: c, emissiveIntensity: glow, roughness: 0.4 })
  return (
    <group {...props}>
      <Part color={rockColor} geometry={geo.rock} />
      <Part color={color} geometry={geo.a} material={glowMat(color)} />
      <Part color={tint(color, -0.08)} geometry={geo.b} material={glowMat(tint(color, -0.08))} />
    </group>
  )
}
