/**
 * Stepped Pedestal: a cracked cube of rock standing on a wide, flat slab, with a lower,
 * longer step slab in front. The cube is split into two halves by a narrow crack; the slab is
 * cracked across too. All pieces are hulls over chamfered boxes. Built from the Countryside
 * sheets (sheet 1, bottom right, the bear's pedestal).
 */
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { boxPoints, hull } from '@/lib/rock'

export const meta = {
  name: 'Stepped Pedestal',
  category: 'Nature',
  tags: ['rock', 'pedestal', 'plinth', 'slab', 'countryside'],
  description: 'Cracked cube of rock on a wide flat slab with a lower step.',
  reference: '/references/countryside-1.png',
  params: {
    color: { type: 'color', default: '#a3a2a8', label: 'Stone' },
    size: { type: 'number', min: 0.6, max: 4, step: 0.05, default: 1.6, label: 'Size' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function RockPedestal({ color = '#a3a2a8', size = 1.6, seed = 5, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const S = size
    const slabT = S * 0.16, stepT = S * 0.09
    const g = S * 0.008
    const opt = { cut: 0.3, jit: 0.03 }
    const cube = { cut: 0.12, jit: 0.04 }
    const crack = (rand() - 0.5) * S * 0.12
    const sink = (pts, y) => { pts.forEach((p) => { if (p.y < y + 1e-6) p.y = y - slabT * 0.1 }); return pts }
    return [
      // Lower step in front, long and thin.
      hull(boxPoints(rand, [-S * 0.95, 0, S * 0.35], [S * 0.85, stepT, S * 0.85], opt)),
      // Wide slab, cracked across.
      hull(boxPoints(rand, [-S * 0.9, 0, -S * 0.75], [S * 0.1 - g, slabT, S * 0.55], opt)),
      hull(boxPoints(rand, [S * 0.1 + g, 0, -S * 0.75], [S * 0.9, slabT, S * 0.55], opt)),
      // Cube on top, split by a crack.
      hull(sink(boxPoints(rand, [-S * 0.42, slabT, -S * 0.45], [crack - g, slabT + S * 0.68, S * 0.2], cube), slabT), { ground: false }),
      hull(sink(boxPoints(rand, [crack + g, slabT, -S * 0.45], [S * 0.42, slabT + S * 0.64, S * 0.2], cube), slabT), { ground: false }),
    ]
  }, [size, seed])

  return (
    <group {...props}>
      {geo.map((g, i) => <Part key={i} color={i % 2 ? tint(color, 0.03) : color} geometry={g} />)}
    </group>
  )
}
