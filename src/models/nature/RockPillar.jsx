/**
 * Rock Pillar: a tall cracked block of rock, split top to bottom into two pieces with a
 * narrow crack between them, a smaller block leaning against one side and a low step in
 * front. Each piece is a hull over a chamfered box, bases on y = 0. Built from the
 * Countryside sheets (sheet 1 top centre, the bear's rock; sheet 2, the horse's rock).
 */
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { blobPoints, boxPoints, hull } from '@/lib/rock'

export const meta = {
  name: 'Rock Pillar',
  category: 'Nature',
  tags: ['rock', 'pillar', 'cliff', 'crag', 'countryside'],
  description: 'Tall cracked block of rock with a smaller block beside it and a low step in front.',
  reference: '/references/countryside-1.png',
  params: {
    color: { type: 'color', default: '#a3a2a8', label: 'Stone' },
    height: { type: 'number', min: 1, max: 5, step: 0.05, default: 2.4, label: 'Height' },
    rubble: { type: 'boolean', default: true, label: 'Rubble at the foot' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

export default function RockPillar({ color = '#a3a2a8', height = 2.4, rubble = true, seed = 2, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height, W = H * 0.62, D = H * 0.55
    const gap = W * 0.012
    const crack = -W * 0.05 + rand() * W * 0.1
    const parts = [
      hull(boxPoints(rand, [-W / 2, 0, -D / 2], [crack - gap, H, D / 2], { cut: 0.22, jit: 0.075 })),
      hull(boxPoints(rand, [crack + gap, 0, -D / 2], [W / 2, H * 0.93, D / 2], { cut: 0.22, jit: 0.075 })),
      // Smaller block against the right side, set back.
      hull(boxPoints(rand, [W * 0.42, 0, -D * 0.5], [W * 0.95, H * 0.62, D * 0.2], { cut: 0.25, jit: 0.08 })),
      // Low step in front.
      hull(boxPoints(rand, [-W * 0.45, 0, D * 0.4], [W * 0.2, H * 0.2, D * 0.8], { cut: 0.25, jit: 0.06 })),
    ]
    if (rubble) {
      for (let i = 0; i < 3; i++) {
        const r = H * (0.04 + rand() * 0.04)
        const x = -W * 0.6 + rand() * W * 1.4, z = D * (0.85 + rand() * 0.3)
        parts.push(hull(blobPoints(rand, [x, r * 0.3, z], [r * 1.2, r * 0.8, r], 10, 0.25)))
      }
    }
    return parts
  }, [height, rubble, seed])

  return (
    <group {...props}>
      {geo.map((g, i) => <Part key={i} color={i % 2 ? tint(color, -0.035) : color} geometry={g} />)}
    </group>
  )
}
