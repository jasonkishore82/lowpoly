/**
 * Mushroom Cluster: one tall mushroom with four or so smaller ones round it, leaning
 * outward. Domed eight-sided caps over pale gills and stems, red with white spots by default.
 * Built from the shared mushroom in `@/lib/mushroom`.
 */
import { range, seeded, useGeometry } from '@/lib/geometry'
import { Mushrooms, mushroomSet } from '@/lib/mushroom'

export const meta = {
  name: 'Mushroom Cluster',
  category: 'Nature',
  tags: ['mushroom', 'toadstool', 'fungi', 'forest', 'plant', 'asset-ideas'],
  description: 'A tall mushroom with smaller ones leaning out round it: domed caps, white spots, pale stems.',
  reference: null,
  params: {
    capColor: { type: 'color', default: '#d8402f', label: 'Cap' },
    stemColor: { type: 'color', default: '#efe6d2', label: 'Stem' },
    spots: { type: 'boolean', default: true, label: 'Spots' },
    count: { type: 'int', min: 1, max: 9, default: 5, label: 'Mushrooms' },
    size: { type: 'number', min: 0.1, max: 1, step: 0.01, default: 0.35, label: 'Height' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

/** Mushroom options for a cluster standing at `at`, the tallest `size` high. Shared with Tree Stump with Mushrooms. */
export function clusterItems({ count = 5, size = 0.35, spots = true, seed = 4, at = [0, 0, 0], spread = 1 }) {
  const rand = seeded(seed)
  const n = Math.max(1, Math.round(count))
  const items = [{ at, stemH: size * 0.72, capR: size * 0.42, dome: 0.62, lean: range(rand, 0, 0.08), yaw: rand() * 6.3, spots: spots ? 6 : 0, seed: seed * 7 }]
  const off = rand() * 6.3
  for (let i = 1; i < n; i++) {
    const s = range(rand, 0.4, 0.78)
    const a = off + (i / (n - 1)) * Math.PI * 2 + range(rand, -0.3, 0.3)
    const d = size * spread * (0.32 + s * 0.35)
    items.push({
      at: [at[0] + Math.sin(a) * d, at[1], at[2] + Math.cos(a) * d],
      stemH: size * 0.72 * s, capR: size * 0.42 * s * range(rand, 0.85, 1.1), dome: range(rand, 0.5, 0.7),
      lean: range(rand, 0.12, 0.35), yaw: a, spots: spots ? 3 + Math.floor(rand() * 3) : 0, seed: seed * 7 + i,
    })
  }
  return items
}

export default function MushroomCluster({
  capColor = '#d8402f', stemColor = '#efe6d2', spots = true, count = 5, size = 0.35, seed = 4, ...props
}) {
  const geo = useGeometry(() => mushroomSet(clusterItems({ count, size, spots, seed })), [count, size, spots, seed])
  return (
    <group {...props}>
      <Mushrooms geo={geo} capColor={capColor} stemColor={stemColor} gillColor="#e6cdb0" spotColor="#fbf6ec" />
    </group>
  )
}
