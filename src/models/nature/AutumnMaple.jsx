/**
 * Autumn Maple: a rounded canopy of faceted clumps in two autumn shades on a forked trunk,
 * with fallen leaves scattered on the ground beneath it. The tree is the Broadleaf Tree model;
 * each fallen leaf is a small flat diamond lying just above the ground.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { range, seeded, useGeometry } from '@/lib/geometry'
import { trisGeometry } from '@/lib/rock'
import BroadleafTree from '@/models/nature/BroadleafTree'

const PALETTES = {
  orange: ['#f08a3a', '#d9532f'],
  red: ['#e0473a', '#b8302e'],
  gold: ['#f2c443', '#e8932f'],
}

export const meta = {
  name: 'Autumn Maple',
  category: 'Nature',
  tags: ['tree', 'maple', 'autumn', 'fall', 'broadleaf', 'forest', 'asset-ideas'],
  description: 'Rounded autumn canopy in orange, red or gold, with fallen leaves on the ground below.',
  reference: null,
  params: {
    palette: { type: 'select', options: ['orange', 'red', 'gold'], default: 'orange', label: 'Colours' },
    trunkColor: { type: 'color', default: '#5e3d2a', label: 'Trunk' },
    height: { type: 'number', min: 1.2, max: 5, step: 0.05, default: 2.6, label: 'Height' },
    clumps: { type: 'int', min: 3, max: 7, default: 5, label: 'Clumps' },
    leaves: { type: 'int', min: 0, max: 40, default: 18, label: 'Fallen leaves' },
    seed: { type: 'seed', default: 9, label: 'Seed' },
  },
}

export default function AutumnMaple({
  palette = 'orange', trunkColor = '#5e3d2a', height = 2.6, clumps = 5, leaves = 18, seed = 9, ...props
}) {
  const [c1, c2] = PALETTES[palette] ?? PALETTES.orange
  const geo = useGeometry(() => {
    const rand = seeded(seed + 100)
    const out = [[], []]
    const reach = height * 0.42 * 0.75 // round canopy half-width
    for (let i = 0; i < leaves; i++) {
      const a = rand() * Math.PI * 2
      const d = height * 0.08 + Math.sqrt(rand()) * reach
      const x = Math.cos(a) * d, z = Math.sin(a) * d
      const s = height * range(rand, 0.025, 0.04)
      const t = rand() * Math.PI
      const y = 0.004 + (i % 3) * 0.002 // staggered so overlapping leaves do not flicker
      const V = (u, w) => new THREE.Vector3(x + Math.cos(t) * u - Math.sin(t) * w, y, z + Math.sin(t) * u + Math.cos(t) * w)
      const tip = V(s, 0), back = V(-s * 0.8, 0), l = V(0, s * 0.6), r = V(0, -s * 0.6)
      out[i % 2].push(tip, r, l, l, r, back)
    }
    return out.map(trisGeometry)
  }, [height, leaves, seed])

  return (
    <group {...props}>
      <BroadleafTree color={c1} color2={c2} trunkColor={trunkColor} shape="round" height={height} clumps={clumps} seed={seed} />
      <Part color={c1} geometry={geo[0]} material={{ side: THREE.DoubleSide }} />
      <Part color={c2} geometry={geo[1]} material={{ side: THREE.DoubleSide }} />
    </group>
  )
}
