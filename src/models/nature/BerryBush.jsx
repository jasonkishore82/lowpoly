/**
 * Berry Bush: the Bush model (a lumpy mound of faceted foliage clumps) dotted with small
 * round berries. Each berry sits exactly on a clump's faceted surface: a ray from the clump's
 * centre finds the facet (`hullRay`), and berries that would be hidden inside a neighbouring
 * clump, or too close to the seam with one, are skipped (`insideHull`).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { hullRay, insideHull } from '@/lib/rock'
import Bush, { bushClumps } from '@/models/nature/Bush'

export const meta = {
  name: 'Berry Bush',
  category: 'Nature',
  tags: ['bush', 'berries', 'shrub', 'foliage', 'forest', 'food', 'asset-ideas'],
  description: 'Lumpy faceted bush dotted with small round berries in red, blue or black.',
  reference: null,
  params: {
    color: { type: 'color', default: '#4fae4f', label: 'Leaves' },
    berryColor: { type: 'color', default: '#d8344a', label: 'Berries' },
    size: { type: 'number', min: 0.4, max: 2, step: 0.05, default: 0.9, label: 'Size' },
    clumps: { type: 'int', min: 2, max: 6, default: 4, label: 'Clumps' },
    berries: { type: 'int', min: 0, max: 60, default: 26, label: 'Berries' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function BerryBush({
  color = '#4fae4f', berryColor = '#d8344a', size = 0.9, clumps = 4, berries = 26, seed = 3, ...props
}) {
  const geo = useGeometry(() => {
    const parts = bushClumps({ size, clumps, shape: 'round', seed })
    const rand = seeded(seed + 40)
    const br = size * 0.034
    const list = []
    let guard = 0
    while (list.length < berries && guard++ < berries * 20) {
      const k = Math.floor(rand() * parts.length)
      const { geometry, centre } = parts[k]
      // Mostly on the upper and outer sides, where they can be seen.
      const dir = new THREE.Vector3(range(rand, -1, 1), range(rand, -0.25, 1), range(rand, -1, 1)).normalize()
      const hit = hullRay(geometry, new THREE.Vector3(...centre), dir)
      if (!hit || hit.point.y < br * 2) continue
      if (parts.some((p, j) => j !== k && insideHull(p.geometry, hit.point, br * 2.5))) continue
      const p = hit.point.addScaledVector(hit.normal, br * 0.45)
      // Berries come in little bunches of one to three.
      const bunch = 1 + Math.floor(rand() * 3)
      for (let b = 0; b < bunch && list.length < berries; b++) {
        const off = b === 0 ? new THREE.Vector3() : new THREE.Vector3(range(rand, -1, 1), range(rand, -1, 1), range(rand, -1, 1)).projectOnPlane(hit.normal).setLength(br * 1.6)
        list.push(new THREE.IcosahedronGeometry(br * range(rand, 0.85, 1.1), 0).translate(p.x + off.x, p.y + off.y, p.z + off.z))
      }
    }
    parts.forEach((p) => p.geometry.dispose())
    return merge(list)
  }, [size, clumps, berries, seed])

  return (
    <group {...props}>
      <Bush colour="custom" color={color} size={size} clumps={clumps} seed={seed} />
      <Part color={berryColor} geometry={geo} />
    </group>
  )
}
