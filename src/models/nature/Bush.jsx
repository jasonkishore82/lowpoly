/**
 * Bush: a lumpy faceted mound of three to five overlapping foliage clumps sitting on the
 * ground. Each clump is a convex hull of jittered points with its base lifted to y = 0; the
 * spiky shape uses more points and rougher jitter for the sharp autumn bushes. Green, autumn
 * yellow or orange. Built from the Countryside sheets (sheet 5).
 */
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { blobPoints, hull } from '@/lib/rock'

const COLOURS = { green: '#5cc75a', autumn: '#f0b43a', orange: '#f07a2a' }

export const meta = {
  name: 'Bush',
  category: 'Nature',
  tags: ['bush', 'shrub', 'foliage', 'autumn', 'forest', 'countryside'],
  description: 'Lumpy faceted foliage mound of a few clumps: green, autumn yellow or orange; round or spiky.',
  reference: '/references/countryside-5.png',
  params: {
    colour: { type: 'select', options: ['green', 'autumn', 'orange', 'custom'], default: 'green', label: 'Colour' },
    color: { type: 'color', default: '#5cc75a', label: 'Custom colour' },
    shape: { type: 'select', options: ['round', 'spiky'], default: 'round', label: 'Shape' },
    size: { type: 'number', min: 0.3, max: 2, step: 0.05, default: 0.8, label: 'Size' },
    clumps: { type: 'int', min: 2, max: 6, default: 4, label: 'Clumps' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

/**
 * The bush's clumps: [{ geometry, centre, radius }], shared with Berry Bush (which hangs
 * berries on the clump surfaces). Same seed -> same clumps.
 */
export function bushClumps({ size = 0.8, clumps = 4, shape = 'round', seed = 3 } = {}) {
  const n = Math.max(2, Math.round(clumps))
  const rand = seeded(seed)
  const S = size / 2
  const spiky = shape === 'spiky'
  const parts = []
  const off = rand() * 6.3
  for (let i = 0; i < n; i++) {
    const centre = i === 0
    const a = off + (i / Math.max(1, n - 1)) * Math.PI * 2
    const d = centre ? 0 : S * 0.5
    const r = S * (centre ? 0.8 : 0.58) * (0.9 + rand() * 0.2)
    const c = [Math.cos(a) * d, r * 0.72 + (centre ? S * 0.12 : 0), Math.sin(a) * d]
    parts.push({ geometry: hull(blobPoints(rand, c, [r, r * 0.85, r], spiky ? 30 : 18, spiky ? 0.32 : 0.15)), centre: c, radius: r })
  }
  return parts
}

export default function Bush({
  colour = 'green', color = '#5cc75a', shape = 'round', size = 0.8, clumps = 4, seed = 3, ...props
}) {
  const n = Math.max(2, Math.round(clumps))
  const geo = useGeometry(() => bushClumps({ size, clumps: n, shape, seed }).map((p) => p.geometry), [size, n, shape, seed])

  const leaf = colour === 'custom' ? color : COLOURS[colour] ?? COLOURS.green
  return (
    <group {...props}>
      {geo.map((g, i) => <Part key={i} color={i % 2 ? tint(leaf, -0.04) : leaf} geometry={g} />)}
    </group>
  )
}
