/**
 * Boulder Outcrop: one big, rounded, faceted rock mass with a stepped crown: a broad low base,
 * a smaller block on top set back from the front edge, and a front step. Built as three or
 * four overlapping hulls so the outline is lumpy, not one convex blob. Built from the
 * Countryside sheets (sheet 1, bottom left, the doe's rock).
 */
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { blobPoints, boxPoints, hull } from '@/lib/rock'

export const meta = {
  name: 'Boulder Outcrop',
  category: 'Nature',
  tags: ['rock', 'boulder', 'outcrop', 'crag', 'countryside'],
  description: 'Big rounded faceted rock mass with a stepped crown.',
  reference: '/references/countryside-1.png',
  params: {
    color: { type: 'color', default: '#a3a2a8', label: 'Stone' },
    size: { type: 'number', min: 1, max: 5, step: 0.05, default: 2.6, label: 'Size' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

export default function BoulderOutcrop({ color = '#a3a2a8', size = 2.6, seed = 6, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const S = size / 2
    return [
      // Broad base, low and wide; its lower half is cut flat by the ground.
      hull(blobPoints(rand, [0, S * 0.05, 0], [S, S * 0.5, S * 0.75], 26, 0.12)),
      // A second lobe to one side, so the base is not a single dome.
      hull(blobPoints(rand, [S * 0.45, 0, S * 0.1], [S * 0.62, S * 0.42, S * 0.6], 18, 0.14)),
      // Crown block, set back.
      hull(boxPoints(rand, [-S * 0.45, S * 0.28, -S * 0.5], [S * 0.35, S * 0.8, S * 0.15], { cut: 0.3, jit: 0.07 })),
      // Front step.
      hull(boxPoints(rand, [-S * 0.6, S * 0.12, S * 0.05], [-S * 0.05, S * 0.52, S * 0.45], { cut: 0.3, jit: 0.07 })),
    ]
  }, [size, seed])

  return (
    <group {...props}>
      {geo.map((g, i) => <Part key={i} color={i % 2 ? tint(color, -0.03) : color} geometry={g} />)}
    </group>
  )
}
