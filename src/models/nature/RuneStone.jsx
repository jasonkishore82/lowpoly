/**
 * Rune Stone: a tall, faceted standing stone with a flat front face carrying a carved spiral
 * that runs into a straight stroke down the stone. The stone is a hull over two layers of
 * points: a flat front outline at z = +depth and a jittered back, narrowing to a slanted top.
 * The carving is a chain of thin dark boxes set into the front face. Built from the
 * Countryside sheets (sheet 5, bottom right).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { hull, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Rune Stone',
  category: 'Nature',
  tags: ['rock', 'standing stone', 'rune', 'carving', 'monolith', 'countryside'],
  description: 'Tall faceted standing stone with a carved spiral on its flat front.',
  reference: '/references/countryside-5.png',
  params: {
    color: { type: 'color', default: '#b9b9bf', label: 'Stone' },
    carveColor: { type: 'color', default: '#4a4a52', label: 'Carving' },
    height: { type: 'number', min: 0.4, max: 3, step: 0.05, default: 1.1, label: 'Height' },
    carving: { type: 'boolean', default: true, label: 'Carving' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function RuneStone({ color = '#b9b9bf', carveColor = '#4a4a52', height = 1.1, carving = true, seed = 3, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height, W = H * 0.5, D = H * 0.36
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    // Front outline (flat, at z = D/2): wide base, shoulders, slanted top.
    const front = [[-0.5, 0], [0.5, 0], [0.52, 0.45], [0.42, 0.8], [0.12, 1], [-0.3, 0.92], [-0.48, 0.6]]
    const pts = front.map(([x, y]) => V(x * W, y * H, D / 2))
    front.forEach(([x, y]) => pts.push(V(x * W * (0.9 + rand() * 0.15), y * H * (0.94 + rand() * 0.04), -D / 2 * (0.85 + rand() * 0.3))))
    pts.push(V(0, H * 0.5, -D * 0.62)) // a bulge at the back
    const stone = hull(pts)
    if (!carving) return { stone, carve: null }
    // Spiral: centre in the upper middle, two turns outwards, then a stroke down.
    const out = []
    const z = D / 2 + 0.002
    const cx = -0.02 * W, cy = 0.62 * H, r0 = W * 0.03, r1 = W * 0.2
    const path = []
    const turns = 1.75, steps = 22
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, a = t * turns * Math.PI * 2
      const r = r0 + (r1 - r0) * t
      path.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
    }
    const [ex, ey] = path[path.length - 1]
    path.push([ex, ey - H * 0.08], [ex - W * 0.02, H * 0.22])
    const w = W * 0.035, depth = 0.006
    for (let i = 0; i < path.length - 1; i++) {
      const [x0, y0] = path[i], [x1, y1] = path[i + 1]
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1
      const nx = (-dy / L) * w / 2, ny = (dx / L) * w / 2
      const ext = w * 0.4, ux = (dx / L) * ext, uy = (dy / L) * ext // overlap the next stroke
      const a = V(x0 - ux + nx, y0 - uy + ny, z), b = V(x0 - ux - nx, y0 - uy - ny, z)
      const c = V(x1 + ux - nx, y1 + uy - ny, z), d = V(x1 + ux + nx, y1 + uy + ny, z)
      out.push(a, b, c, a, c, d)
      void depth
    }
    return { stone, carve: trisGeometry(out) }
  }, [height, carving, seed])

  return (
    <group {...props}>
      <Part color={color} geometry={geo.stone} />
      {geo.carve && <Part color={carveColor} geometry={geo.carve} material={{ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }} />}
    </group>
  )
}
