/**
 * Cactus (saguaro): a tall eight-sided ribbed column with a domed top and two or three arms
 * that leave it sideways, curve up through a smooth elbow and rise parallel to it, each with
 * a domed tip. Optional small yellow flowers crown the tops. Column and arms are lofted
 * eight-sided tubes (`loftRings` + `skin`, as the animals use), so elbows bend cleanly.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { loftRings, skin } from '@/lib/creature'
import { trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Cactus',
  category: 'Nature',
  tags: ['cactus', 'saguaro', 'desert', 'plant', 'asset-ideas'],
  description: 'Tall ribbed saguaro column with domed top and arms that bend up, optional yellow flowers.',
  reference: null,
  params: {
    color: { type: 'color', default: '#5aa04a', label: 'Cactus' },
    flowerColor: { type: 'color', default: '#f2d04b', label: 'Flowers' },
    height: { type: 'number', min: 1, max: 4, step: 0.05, default: 2.4, label: 'Height' },
    arms: { type: 'int', min: 0, max: 4, default: 2, label: 'Arms' },
    flowers: { type: 'boolean', default: true, label: 'Flowers' },
    seed: { type: 'seed', default: 8, label: 'Seed' },
  },
}

const SIDES = 8

/** Sections closing a tube into a rounded dome above height y (radius r), on the path's axis. */
const domeTop = (z, y, r) => [
  { z, y: y + r * 0.55, a: r * 0.83, b: r * 0.83 },
  { z, y: y + r * 0.88, a: r * 0.48, b: r * 0.48 },
]

/** Lofted tube as triangles, with a flat start cap and a short rounded end tip. */
function tube(sections, yaw = 0, capStart = true) {
  const tris = skin(loftRings(sections, SIDES), { capStart, tipStart: 0, tipEnd: 0.36 })
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
  return tris.flatMap((t) => t.v.map((v) => v.clone().applyQuaternion(q)))
}

export default function Cactus({
  color = '#5aa04a', flowerColor = '#f2d04b', height = 2.4, arms = 2, flowers = true, seed = 8, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height, R = H * 0.085
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    const yTop = H - R * 0.95 * 1.0 // the dome's tip lands on H
    const body = tube([
      { z: 0, y: 0, a: R, b: R }, { z: 0, y: H * 0.4, a: R, b: R }, { z: 0, y: yTop, a: R * 0.95, b: R * 0.95 },
      ...domeTop(0, yTop, R * 0.95),
    ])
    const tips = [[V(0, H, 0), R * 0.95]]
    const n = Math.round(arms)
    const off = rand() * 6.3
    for (let i = 0; i < n; i++) {
      const yaw = off + (i / Math.max(1, n)) * Math.PI * 2 + range(rand, -0.3, 0.3)
      const r = R * range(rand, 0.6, 0.7)
      const y0 = H * range(rand, 0.3, 0.5)
      const out = R + r * range(rand, 2.4, 3.2) // arm axis distance from the column axis
      const bend = r * 1.4
      const top = Math.max(y0 + bend + r, Math.min(y0 + bend + H * range(rand, 0.2, 0.32), H * 0.86 - r))
      const arc = [1 / 3, 2 / 3].map((t) => {
        const th = (t * Math.PI) / 2
        return { z: out - bend + Math.sin(th) * bend, y: y0 + bend - Math.cos(th) * bend, a: r, b: r }
      })
      body.push(...tube([
        { z: 0, y: y0, a: r, b: r }, { z: out - bend, y: y0, a: r, b: r }, ...arc,
        { z: out, y: y0 + bend, a: r, b: r }, { z: out, y: top, a: r * 0.95, b: r * 0.95 },
        ...domeTop(out, top, r * 0.95),
      ], yaw, false))
      tips.push([V(Math.sin(yaw) * out, top + r * 0.95, Math.cos(yaw) * out), r * 0.95])
    }
    // Flowers: three small five-sided cones round each top.
    const fl = []
    if (flowers) {
      tips.forEach(([p, r], j) => {
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2 + j
          const s = r * 0.4
          const c = new THREE.ConeGeometry(s, s * 1.2, 5).rotateX(Math.sin(a) * 0.4).rotateZ(-Math.cos(a) * 0.4)
          fl.push(c.translate(p.x + Math.cos(a) * r * 0.35, p.y - r * 0.1, p.z + Math.sin(a) * r * 0.35))
        }
      })
    }
    return { body: trisGeometry(body), flowers: merge(fl) }
  }, [height, arms, flowers, seed])

  return (
    <group {...props}>
      <Part color={color} geometry={geo.body} />
      <Part color={flowerColor} geometry={geo.flowers} />
    </group>
  )
}
