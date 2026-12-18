/**
 * Oak Tree: a broad, low, spreading canopy of seven overlapping dark-green faceted clumps on a
 * short thick trunk. It is the Broadleaf Tree model with the wide canopy, a 1.6x thicker trunk
 * that forks lower down, and darker oak greens.
 */
import BroadleafTree from '@/models/nature/BroadleafTree'

export const meta = {
  name: 'Oak Tree',
  category: 'Nature',
  tags: ['tree', 'oak', 'broadleaf', 'deciduous', 'forest', 'asset-ideas'],
  description: 'Broad spreading canopy of dark-green faceted clumps on a short thick trunk.',
  reference: null,
  params: {
    color: { type: 'color', default: '#5aa84a', label: 'Light foliage' },
    color2: { type: 'color', default: '#3f8a3e', label: 'Foliage' },
    trunkColor: { type: 'color', default: '#6a4630', label: 'Trunk' },
    height: { type: 'number', min: 1.5, max: 5, step: 0.05, default: 2.8, label: 'Height' },
    clumps: { type: 'int', min: 4, max: 9, default: 7, label: 'Clumps' },
    seed: { type: 'seed', default: 11, label: 'Seed' },
  },
}

// [canopy width, canopy height, canopy centre height] as fractions of the height: wider and
// lower than the Broadleaf Tree's own "wide" canopy.
const OAK = [0.6, 0.3, 0.6]

export default function OakTree({
  color = '#5aa84a', color2 = '#3f8a3e', trunkColor = '#6a4630', height = 2.8, clumps = 7, seed = 11, ...props
}) {
  return (
    <BroadleafTree
      color={color} color2={color2} trunkColor={trunkColor} height={height} clumps={clumps} seed={seed}
      shape={OAK} trunk={1.6} forkAt={0.3} {...props}
    />
  )
}
