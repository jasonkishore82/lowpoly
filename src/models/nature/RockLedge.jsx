/**
 * Rock Ledge: a long, flat rock slab with chipped, bevelled edges, built as two overlapping
 * hulls (a wide lower course and a slightly narrower upper one) so the side shows a stepped
 * stratum. The raised version adds a stepped block on top towards the back, the perch the
 * stag stands on in sheet 1. Built from the Countryside sheets (sheet 1, top left).
 */
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { boxPoints, hull } from '@/lib/rock'

export const meta = {
  name: 'Rock Ledge',
  category: 'Nature',
  tags: ['rock', 'ledge', 'slab', 'outcrop', 'countryside'],
  description: 'Long flat rock slab with chipped edges; raised version has a stepped block on top.',
  reference: '/references/countryside-1.png',
  params: {
    color: { type: 'color', default: '#a3a2a8', label: 'Stone' },
    length: { type: 'number', min: 1, max: 5, step: 0.05, default: 2.6, label: 'Length' },
    raised: { type: 'boolean', default: true, label: 'Raised (stepped block)' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

export default function RockLedge({ color = '#a3a2a8', length = 2.6, raised = true, seed = 4, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const L = length, D = L * 0.42, T = L * 0.12
    const parts = []
    parts.push(hull(boxPoints(rand, [-L / 2, 0, -D / 2], [L / 2, T, D / 2], { cut: 0.35, jit: 0.05 })))
    const t2 = T * 0.8
    parts.push(hull(boxPoints(rand, [-L * 0.45, T * 0.6, -D * 0.44], [L * 0.43, T + t2, D * 0.36], { cut: 0.3, jit: 0.085 })))
    if (raised) {
      const y0 = T + t2 * 0.8
      parts.push(hull(boxPoints(rand, [-L * 0.32, y0, -D * 0.42], [L * 0.22, y0 + T * 1.1, D * 0.08], { cut: 0.3, jit: 0.09 })))
      parts.push(hull(boxPoints(rand, [-L * 0.25, y0 + T * 0.9, -D * 0.38], [L * 0.05, y0 + T * 1.8, -D * 0.08], { cut: 0.3, jit: 0.09 })))
    }
    return parts
  }, [length, raised, seed])

  return (
    <group {...props}>
      {geo.map((g, i) => <Part key={i} color={i % 2 ? tint(color, 0.03) : color} geometry={g} />)}
    </group>
  )
}
