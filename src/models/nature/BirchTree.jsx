/**
 * Birch Tree: a slender white trunk with short black bark marks, rising high before it forks
 * into a light, narrow canopy of bright-green faceted clumps. The geometry is the Broadleaf
 * Tree's (`broadleafGeometry`) with a thin trunk, a high fork and a narrow tall canopy; the
 * bark marks are thin dark plates lying on the trunk's six faces.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { broadleafGeometry } from '@/models/nature/BroadleafTree'

export const meta = {
  name: 'Birch Tree',
  category: 'Nature',
  tags: ['tree', 'birch', 'broadleaf', 'deciduous', 'forest', 'asset-ideas'],
  description: 'Slender white trunk with black bark marks under a narrow light-green canopy.',
  reference: null,
  params: {
    color: { type: 'color', default: '#b9dc5a', label: 'Light foliage' },
    color2: { type: 'color', default: '#93c24a', label: 'Foliage' },
    barkColor: { type: 'color', default: '#efede6', label: 'Bark' },
    markColor: { type: 'color', default: '#2d2b29', label: 'Bark marks' },
    height: { type: 'number', min: 1.5, max: 6, step: 0.05, default: 3.2, label: 'Height' },
    marks: { type: 'int', min: 0, max: 40, default: 26, label: 'Marks' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

// [canopy width, canopy height, canopy centre height] as fractions of the height.
const BIRCH = [0.3, 0.4, 0.7]

export default function BirchTree({
  color = '#b9dc5a', color2 = '#93c24a', barkColor = '#efede6', markColor = '#2d2b29', height = 3.2, marks = 26,
  seed = 6, ...props
}) {
  const geo = useGeometry(() => {
    const tree = broadleafGeometry({ height, shape: BIRCH, clumps: 5, seed, trunk: 0.7, forkAt: 0.52 })
    // Bark marks on the main trunk, using the same ring frame as `limb()` so each mark lies
    // flat on one of the trunk's six faces.
    const { from, to, r0, r1, sides } = tree.trunk
    const dir = new THREE.Vector3().subVectors(to, from)
    const len = dir.length()
    dir.normalize()
    const side = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
    const u = new THREE.Vector3().crossVectors(dir, side).normalize()
    const v = new THREE.Vector3().crossVectors(dir, u)
    const A = from.clone().addScaledVector(dir, -r0 * 0.9), B = to.clone().addScaledVector(dir, r1 * 0.9) // limb() overrun
    const full = A.distanceTo(B)
    const rand = seeded(seed + 31)
    const list = []
    for (let i = 0; i < marks; i++) {
      const s = range(rand, 0.06, 0.96) * len // distance up the trunk
      const along = from.distanceTo(A) + s
      const r = r0 + (r1 - r0) * (along / full) // trunk radius here
      const k = Math.floor(rand() * sides)
      const t = ((k + 0.5) / sides) * Math.PI * 2 // the middle of face k
      const n = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t))
      const tangent = new THREE.Vector3().crossVectors(dir, n)
      const apothem = r * Math.cos(Math.PI / sides)
      const faceW = 2 * r * Math.sin(Math.PI / sides)
      const w = faceW * range(rand, 0.5, 0.95), h = height * range(rand, 0.008, 0.02)
      const g = new THREE.BoxGeometry(w, h, r * 0.06)
      const basis = new THREE.Matrix4().makeBasis(tangent, dir, n)
      g.applyMatrix4(basis)
      const c = from.clone().addScaledVector(dir, s).addScaledVector(n, apothem)
      g.translate(c.x, c.y, c.z)
      list.push(g)
    }
    return { ...tree, marks: merge(list) }
  }, [height, marks, seed])

  return (
    <group {...props}>
      <Part color={barkColor} geometry={geo.wood} material={{ side: THREE.DoubleSide }} />
      <Part color={barkColor} geometry={geo.flare} />
      <Part color={markColor} geometry={geo.marks} />
      {geo.light.map((g, i) => <Part key={`a${i}`} color={color} geometry={g} />)}
      {geo.dark.map((g, i) => <Part key={`b${i}`} color={color2} geometry={g} />)}
    </group>
  )
}
