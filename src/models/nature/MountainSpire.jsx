/**
 * Mountain Spire: a tall, jagged rock peak rising off-centre from a broad craggy base, with
 * two lower shoulder peaks. One polar mound is centred on the main peak, so its apex is a
 * real vertex (a sharp summit); ring heights are the highest of three cones and a low base
 * dome, with noise, so ridges form where the cones meet. A few hull blocks break the lower
 * slopes. Built from the Countryside sheets (sheet 4, centre).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { boxPoints, hull, polarMound } from '@/lib/rock'

export const meta = {
  name: 'Mountain Spire',
  category: 'Nature',
  tags: ['mountain', 'peak', 'spire', 'rock', 'crag', 'countryside'],
  description: 'Tall jagged rock peak on a broad craggy base, with two lower shoulder peaks.',
  reference: '/references/countryside-4.png',
  params: {
    color: { type: 'color', default: '#b4b3b8', label: 'Stone' },
    height: { type: 'number', min: 1.5, max: 10, step: 0.1, default: 4, label: 'Height' },
    width: { type: 'number', min: 0.6, max: 1.6, step: 0.05, default: 1.05, label: 'Base width (of height)' },
    seed: { type: 'seed', default: 9, label: 'Seed' },
  },
}

export default function MountainSpire({ color = '#b4b3b8', height = 4, width = 1.05, seed = 9, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height, R = H * width * 0.55
    const ph = [rand() * 6.3, rand() * 6.3]
    // The base extends further to one side (+X, +Z) than the other.
    const outline = (a) => R * (1 + 0.28 * Math.cos(a - 0.6) + 0.08 * Math.sin(3 * a + ph[0]) + 0.05 * Math.sin(5 * a + ph[1]))
    const peaks = [
      [0, 0, H, R * 0.62], // [x, z, height, base radius]
      [R * 0.55, R * 0.35, H * 0.5, R * 0.6],
      [R * 0.1, R * 0.75, H * 0.36, R * 0.55],
    ]
    const hAt = (x, z) => {
      let h = H * 0.18 * Math.max(0, 1 - Math.hypot(x - R * 0.3, z - R * 0.2) / (R * 1.4)) // base dome
      peaks.forEach(([px, pz, ph2, pr], k) => {
        // Ridges: the footprint radius swings with the angle, so spurs and gullies run down.
        const a = Math.atan2(z - pz, x - px) + ph[k % 2] * (k + 1)
        const rr = pr * (1 + 0.32 * Math.sin(3 * a) + 0.14 * Math.sin(5 * a + 1.3))
        h = Math.max(h, ph2 * Math.max(0, 1 - Math.hypot(x - px, z - pz) / rr) ** 1.25)
      })
      return h
    }
    const body = polarMound({
      rand, seg: 30, fracs: [0.08, 0.18, 0.3, 0.44, 0.58, 0.72, 0.86, 0.95, 1], outline,
      height: (f, a, x, z) => hAt(x, z) * (1 + (rand() - 0.5) * 0.16), apex: H, jr: 0.1, jy: 0.08,
    })
    const crags = []
    for (let i = 0; i < 4; i++) {
      const a = rand() * Math.PI * 2, d = outline(a) * (0.7 + rand() * 0.15)
      const cx = Math.cos(a) * d, cz = Math.sin(a) * d
      const w = R * (0.18 + rand() * 0.12), h = Math.max(H * 0.08, hAt(cx, cz) * (0.9 + rand() * 0.3))
      const pts = boxPoints(rand, [-w / 2, 0, -w / 2], [w / 2, h, w / 2], { cut: 0.35, jit: 0.12 })
      const m = new THREE.Matrix4().makeRotationY(-a).setPosition(cx, 0, cz)
      pts.forEach((p) => p.applyMatrix4(m))
      crags.push(hull(pts))
    }
    return { body, crags }
  }, [height, width, seed])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={color} geometry={geo.body} material={ds} />
      {geo.crags.map((g, i) => <Part key={i} color={tint(color, i % 2 ? -0.03 : 0.02)} geometry={g} />)}
    </group>
  )
}
