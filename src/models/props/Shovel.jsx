/**
 * Shovel: a cupped pointed iron blade on a socket, a long wooden shaft and a D-grip. Either
 * stuck into a heap of dirt, leaning, or lying flat on the ground. Built pointing up from the
 * blade tip, then baked into its pose.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, restOnGround, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull, limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Shovel',
  category: 'Props',
  tags: ['shovel', 'spade', 'tool', 'dig', 'farm', 'dirt', 'asset-ideas'],
  description: 'Iron-bladed shovel with a D-grip, stuck in a heap of dirt or lying on the ground.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#9a6a44', label: 'Shaft' },
    metalColor: { type: 'color', default: '#7d8288', label: 'Blade' },
    dirtColor: { type: 'color', default: '#7a5a3a', label: 'Dirt' },
    length: { type: 'number', min: 0.6, max: 1.4, step: 0.05, default: 1, label: 'Length' },
    pose: { type: 'select', options: ['dirt pile', 'lying'], default: 'dirt pile', label: 'Pose' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

/** Shovel along +Y from the blade tip at the origin, blade in the XY plane. { wood, metal }. */
export function shovelGeometry(L) {
  const s = new THREE.Shape()
  const pts = [[0, 0], [0.1, 0.05], [0.11, 0.24], [0.05, 0.27], [-0.05, 0.27], [-0.11, 0.24], [-0.1, 0.05]]
  pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * L, y * L))
  const blade = new THREE.ExtrudeGeometry(s, { depth: 0.012 * L, bevelEnabled: false, curveSegments: 1 })
  blade.translate(0, 0, -0.006 * L)
  // Cup the blade: the sides curl forward.
  const p = blade.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + (p.getX(i) / (0.11 * L)) ** 2 * 0.025 * L)
  blade.computeVertexNormals()
  const socket = new THREE.CylinderGeometry(0.024 * L, 0.03 * L, 0.1 * L, 6).translate(0, 0.31 * L, 0)
  const w = []
  const V = (x, y) => new THREE.Vector3(x * L, y * L, 0)
  limb(w, V(0, 0.34), V(0, 0.88), 0.019 * L, 0.018 * L, { sides: 6, capStart: true })
  for (const sx of [-1, 1]) limb(w, V(0, 0.86), V(sx * 0.065, 0.985), 0.015 * L, 0.014 * L, { sides: 5 })
  limb(w, V(-0.08, 0.99), V(0.08, 0.99), 0.017 * L, 0.017 * L, { sides: 6, capStart: true })
  return { wood: trisGeometry(w), metal: merge([blade, socket]) }
}

export default function Shovel({
  woodColor = '#9a6a44', metalColor = '#7d8288', dirtColor = '#7a5a3a', length = 1, pose = 'dirt pile', seed = 6, ...props
}) {
  const L = length
  const pile = pose !== 'lying'
  const geo = useGeometry(() => {
    const { wood, metal } = shovelGeometry(L)
    if (!pile) {
      // Lying: shaft along X, blade flat (its face normal turned up).
      const m = new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1)
      wood.applyMatrix4(m); metal.applyMatrix4(m)
      restOnGround([wood, metal])
      wood.translate(-L / 2, 0, 0); metal.translate(-L / 2, 0, 0)
      return { wood, metal }
    }
    // Stuck in the heap: tip just above the ground at the heap's centre, leaning back and aside.
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-0.18, 0.5, 0.2))
    m.setPosition(0, 0.03 * L, 0)
    wood.applyMatrix4(m); metal.applyMatrix4(m)
    const rand = seeded(seed)
    const heap = hull(blobPoints(rand, [0, 0, 0], [0.38 * L, 0.16 * L, 0.33 * L], 40, 0.12))
    return { wood, metal, heap }
  }, [L, pile, seed])

  return (
    <group {...props}>
      <Part color={woodColor} geometry={geo.wood} />
      <Part color={metalColor} geometry={geo.metal} />
      {geo.heap && <Part color={dirtColor} geometry={geo.heap} />}
    </group>
  )
}
