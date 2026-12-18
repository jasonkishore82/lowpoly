/**
 * Broadleaf Tree: a short trunk that forks into two or three limbs, carrying a rounded canopy
 * of five or so overlapping faceted foliage clumps in two greens. Each clump is a convex hull
 * of jittered points, so it is lumpy and faceted; clumps overlap so no gaps show. The limbs
 * end inside the clumps. Built from the Countryside sheets (sheet 3, top row).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, clampGround, hull, limb, trisGeometry } from '@/lib/rock'

const SHAPES = {
  // [canopy width, canopy height, height of the canopy centre] as fractions of the tree height
  round: [0.42, 0.34, 0.66],
  wide: [0.55, 0.3, 0.64],
  tall: [0.32, 0.42, 0.62],
}

export const meta = {
  name: 'Broadleaf Tree',
  category: 'Nature',
  tags: ['tree', 'broadleaf', 'oak', 'deciduous', 'forest', 'countryside'],
  description: 'Forked trunk carrying a rounded canopy of overlapping faceted foliage clumps.',
  reference: '/references/countryside-3.png',
  params: {
    color: { type: 'color', default: '#6fd36a', label: 'Light foliage' },
    color2: { type: 'color', default: '#4fb357', label: 'Foliage' },
    trunkColor: { type: 'color', default: '#7a4b33', label: 'Trunk' },
    shape: { type: 'select', options: ['round', 'wide', 'tall'], default: 'round', label: 'Canopy shape' },
    height: { type: 'number', min: 1.2, max: 5, step: 0.05, default: 2.6, label: 'Height' },
    clumps: { type: 'int', min: 3, max: 7, default: 5, label: 'Clumps' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

/**
 * Builds the tree's geometry: { light, dark } foliage clumps, the `wood` (trunk and limbs),
 * the root `flare`, and the main `trunk` segment. `trunk` scales the trunk and limb thickness,
 * `forkAt` is the fork height as a fraction of the tree height, and `shape` may also be a
 * custom [canopy width, canopy height, canopy centre height] array.
 * Shared with Oak Tree, Autumn Maple and Birch Tree.
 */
export function broadleafGeometry({ height = 2.6, shape = 'round', clumps = 5, seed = 7, trunk = 1, forkAt = 0.36 } = {}) {
  const n = Math.max(3, Math.round(clumps))
  const rand = seeded(seed)
  const H = height
  const [cw, ch, cy] = Array.isArray(shape) ? shape : SHAPES[shape] ?? SHAPES.round
  const W = H * cw, Hc = H * ch, Y = H * cy
  const tr = H * 0.045 * trunk
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  // Clump centres: one high in the middle, the rest round it, a little lower.
  const centres = [V(0, Y + Hc * 0.35, 0)]
  const off = rand() * 6.3
  for (let i = 1; i < n; i++) {
    const a = off + (i / (n - 1)) * Math.PI * 2
    centres.push(V(Math.cos(a) * W * 0.55, Y + (rand() - 0.3) * Hc * 0.35, Math.sin(a) * W * 0.55))
  }
  const lumps = [[], []]
  centres.forEach((c, i) => {
    const r = W * (i === 0 ? 0.62 : 0.5) * (0.85 + rand() * 0.3)
    lumps[i % 2].push(hull(blobPoints(rand, [c.x, c.y, c.z], [r, r * 0.8, r], 20, 0.16)))
  })
  // Trunk with a slight lean, forking into limbs that end inside outer clumps.
  const wood = []
  const fork = V((rand() - 0.5) * tr * 2, H * forkAt, (rand() - 0.5) * tr * 2)
  limb(wood, V(0, 0, 0), fork, tr * 1.15, tr * 0.9, { sides: 6 })
  const limbs = 2 + Math.floor(rand() * 2)
  for (let i = 0; i < limbs; i++) {
    const c = centres[1 + Math.floor((i * (n - 1)) / limbs)]
    const end = fork.clone().lerp(c, 0.8)
    const mid = fork.clone().lerp(end, 0.5).add(V(0, H * 0.04, 0))
    limb(wood, fork, mid, tr * 0.85, tr * 0.6, { sides: 5 })
    limb(wood, mid, end, tr * 0.6, tr * 0.35, { sides: 5 })
  }
  limb(wood, fork, centres[0].clone().lerp(fork, 0.3), tr * 0.8, tr * 0.4, { sides: 5 })
  // Root flare so the trunk sits on the ground.
  const flare = new THREE.CylinderGeometry(tr * 1.1, tr * 1.6, H * 0.06, 6).translate(0, H * 0.03, 0)
  return {
    light: lumps[0], dark: lumps[1], wood: clampGround(trisGeometry(wood)), flare,
    // The main trunk segment, so other models can decorate it (bark marks on the Birch).
    trunk: { from: V(0, 0, 0), to: fork, r0: tr * 1.15, r1: tr * 0.9, sides: 6 },
  }
}

export default function BroadleafTree({
  color = '#6fd36a', color2 = '#4fb357', trunkColor = '#7a4b33', shape = 'round', height = 2.6, clumps = 5,
  seed = 7, trunk = 1, forkAt = 0.36, ...props
}) {
  // `trunk` and `forkAt` are not gallery params: Oak Tree passes them to thicken the trunk.
  const n = Math.max(3, Math.round(clumps))
  const shapeKey = Array.isArray(shape) ? shape.join(',') : shape
  const geo = useGeometry(
    () => broadleafGeometry({ height, shape, clumps: n, seed, trunk, forkAt }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [height, shapeKey, n, seed, trunk, forkAt],
  )

  return (
    <group {...props}>
      <Part color={trunkColor} geometry={geo.wood} material={{ side: THREE.DoubleSide }} />
      <Part color={trunkColor} geometry={geo.flare} />
      {geo.light.map((g, i) => <Part key={`a${i}`} color={color} geometry={g} />)}
      {geo.dark.map((g, i) => <Part key={`b${i}`} color={color2} geometry={g} />)}
    </group>
  )
}
