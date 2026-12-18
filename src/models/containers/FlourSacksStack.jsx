/**
 * Flour Sacks Stack: tied flour sacks lying on their sides in a pyramid: three on the bottom,
 * two on them, one on top. Each sack is the shared sack (`@/lib/sack`) laid down; each row
 * rests in the dip between the two sacks under it, pressed in a little as soft sacks are.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { lay, layLift, sack } from '@/lib/sack'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Flour Sacks Stack',
  category: 'Containers',
  tags: ['sack', 'flour', 'stack', 'bag', 'mill', 'bakery', 'storage', 'asset-ideas'],
  description: 'Pyramid of tied flour sacks lying on their sides: three, two, then one on top.',
  reference: null,
  params: {
    sackColor: { type: 'color', default: '#efe9dc', label: 'Sacks' },
    ropeColor: { type: 'color', default: '#8a6a44', label: 'Rope' },
    rows: { type: 'int', min: 1, max: 4, default: 3, label: 'Rows' },
    length: { type: 'number', min: 0.4, max: 1.2, step: 0.05, default: 0.7, label: 'Sack length' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function FlourSacksStack({
  sackColor = '#efe9dc', ropeColor = '#8a6a44', rows = 3, length = 0.7, seed = 5, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const L = length, W = L * 0.62, T = L * 0.34 // sack length, width, lying thickness
    const step = W * 0.9 // centre-to-centre in a row: sacks press into each other a little
    const rise = T * 0.72 // each row sits this much higher, nested in the dip below
    const bodies = [[], []], ties = []
    const n = Math.max(1, Math.round(rows))
    let k = 0
    for (let r = 0; r < n; r++) {
      const count = n - r
      for (let i = 0; i < count; i++) {
        const s = sack({ w: W, h: L, d: T, seed: seed * 13 + k })
        const lift = layLift(s.body)
        const yaw = range(rand, -0.08, 0.08) + (k % 2 ? Math.PI : 0) // tied ends alternate
        const x = (i - (count - 1) / 2) * step
        const place = (g) => lay(g, lift, L).rotateY(yaw).translate(x, r * rise, range(rand, -0.03, 0.03) * L)
        bodies[k % 2].push(place(s.body))
        ties.push(place(s.tie))
        k++
      }
    }
    return { a: merge(bodies[0]), b: merge(bodies[1]), ties: merge(ties) }
  }, [rows, length, seed])

  return (
    <group {...props}>
      <Part color={sackColor} geometry={geo.a} material={{ side: THREE.DoubleSide }} />
      <Part color={tint(sackColor, -0.05)} geometry={geo.b} material={{ side: THREE.DoubleSide }} />
      <Part color={ropeColor} geometry={geo.ties} />
    </group>
  )
}
