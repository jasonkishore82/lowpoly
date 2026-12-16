/**
 * Rock Plateau: a wide, flat-topped, craggy rock mass with steep sides. The body is one
 * polar mound over a lobed outline: an almost flat, slightly uneven top that breaks over a
 * sharp rim into steep, faceted walls down to the ground. A few hull blocks stand proud of
 * the walls and the top as crags, so the silhouette is not a smooth cake. Built from the
 * Countryside sheets (sheet 4, top left and top right).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { boxPoints, hull, polarMound } from '@/lib/rock'

export const meta = {
  name: 'Rock Plateau',
  category: 'Nature',
  tags: ['rock', 'plateau', 'mesa', 'cliff', 'mountain', 'countryside'],
  description: 'Wide flat-topped craggy rock mass with steep faceted sides.',
  reference: '/references/countryside-4.png',
  params: {
    color: { type: 'color', default: '#b4b3b8', label: 'Stone' },
    size: { type: 'number', min: 1.5, max: 8, step: 0.1, default: 4, label: 'Size' },
    height: { type: 'number', min: 0.2, max: 0.6, step: 0.01, default: 0.32, label: 'Height (of size)' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

export default function RockPlateau({ color = '#b4b3b8', size = 4, height = 0.32, seed = 4, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const R = size / 2, H = size * height
    const ph = [rand() * 6.3, rand() * 6.3, rand() * 6.3]
    const outline = (a) => R * (1 + 0.12 * Math.sin(2 * a + ph[0]) + 0.07 * Math.sin(3 * a + ph[1]) + 0.05 * Math.sin(7 * a + ph[2])) * (1 - 0.25 * Math.abs(Math.sin(a))) // longer along X
    // Top flat to 0.72 of the radius, rim at 0.82, then steep walls.
    const prof = [[0.16, 1], [0.36, 1.03], [0.55, 0.97], [0.72, 1], [0.82, 0.94], [0.88, 0.6], [0.95, 0.28], [1, 0]]
    const bump = (a) => 1 + 0.05 * Math.sin(5 * a + ph[1])
    const body = polarMound({
      rand, seg: 28, fracs: prof.map(([f]) => f), outline,
      height: (f, a) => H * prof.find(([g]) => g === f)[1] * bump(a), apex: H * 1.01, jr: 0.05, jy: 0.05,
    })
    // Crags: blocks breaking out of the walls and a couple of lumps on top.
    const crags = []
    for (let i = 0; i < 5; i++) {
      const a = rand() * Math.PI * 2, r = outline(a)
      const top = i < 2
      const w = R * (0.2 + rand() * 0.15), h = H * (top ? 0.18 : 0.55 + rand() * 0.3)
      const d = r * (top ? 0.4 + rand() * 0.2 : 0.82)
      const cx = Math.cos(a) * d, cz = Math.sin(a) * d
      const y0 = top ? H * 0.9 : 0
      const pts = boxPoints(rand, [-w / 2, y0, -w / 2], [w / 2, y0 + h, w / 2], { cut: 0.3, jit: 0.1 })
      const m = new THREE.Matrix4().makeRotationY(-a).setPosition(cx, 0, cz)
      pts.forEach((p) => p.applyMatrix4(m))
      crags.push(hull(pts, { ground: !top }))
    }
    return { body, crags }
  }, [size, height, seed])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={color} geometry={geo.body} material={ds} />
      {geo.crags.map((g, i) => <Part key={i} color={tint(color, i % 2 ? -0.03 : 0.02)} geometry={g} />)}
    </group>
  )
}
