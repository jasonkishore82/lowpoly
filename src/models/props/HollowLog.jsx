/**
 * Hollow Log: an eight-sided tube lying on a flat face, with a lighter inside and lighter
 * end rings, a slight waist and one short branch stub on top. The hollow ends face the
 * front and back (+Z / -Z), as in the front view. Built from its 8-view turnaround.
 */
import { Flat, Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Hollow Log',
  category: 'Props',
  tags: ['log', 'hollow', 'wood', 'forest', 'medieval-market'],
  description: 'Fallen eight-sided hollow log with a lighter inside and a short branch stub.',
  reference: '/references/medieval-market/hollow-log.png',
  params: {
    barkColor: { type: 'color', default: '#8a5a3c', label: 'Bark' },
    innerColor: { type: 'color', default: '#d9916e', label: 'Inside' },
    cutColor: { type: 'color', default: '#e3a37f', label: 'Cut ends' },
    length: { type: 'number', min: 0.5, max: 2, step: 0.05, default: 1.03, label: 'Length' },
    radius: { type: 'number', min: 0.15, max: 0.45, step: 0.01, default: 0.25, label: 'Radius' },
    wall: { type: 'number', min: 0.15, max: 0.5, step: 0.01, default: 0.35, label: 'Wall thickness' },
    stub: { type: 'boolean', default: true, label: 'Branch stub' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const SEG = 8

/** Lathe from [radius, y] pairs; all parts share SEG so their corners line up. */
const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), SEG)

export default function HollowLog({
  barkColor = '#8a5a3c', innerColor = '#d9916e', cutColor = '#e3a37f',
  length = 1.03, radius = 0.25, wall = 0.35, stub = true, seed = 4, ...props
}) {
  const L = length, R = radius, r = R * (1 - wall)
  const apothem = R * Math.cos(Math.PI / SEG)

  const geo = useGeometry(() => {
    // Outer wall with a slight waist; only the middle ring is jittered so the ends still
    // meet the end rings exactly.
    const outer = lathe([[R, 0], [R * 0.96, L * 0.5], [R, L]])
    const keep = outer.attributes.position.array.slice()
    jitter(outer, R * 0.05, seed)
    const p = outer.attributes.position
    for (let i = 0; i < p.count; i++) {
      const y = keep[i * 3 + 1]
      if (y < 1e-6 || y > L - 1e-6) p.setXYZ(i, keep[i * 3], y, keep[i * 3 + 2])
    }
    outer.computeVertexNormals()
    const stubG = new THREE.CylinderGeometry(R * 0.17, R * 0.22, R * 0.8, 7)
    stubG.translate(0, R * 0.4, 0) // base at the origin
    return {
      outer,
      inner: lathe([[r, 0], [r, L]]),
      ends: lathe([[r, 0], [R, 0]]),
      stub: stubG,
    }
  }, [L, R, r, seed])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      {/* Lay the Y-axis lathe along Z, turn it half a facet so a flat face rests on the ground. */}
      <group position={[0, apothem, -L / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <group rotation={[0, Math.PI / SEG, 0]}>
          <Part color={barkColor} geometry={geo.outer} material={ds} />
          <Part color={innerColor} geometry={geo.inner} material={ds} />
          <Part color={cutColor} geometry={geo.ends} material={ds} />
          <Part color={cutColor} geometry={geo.ends} position={[0, L, 0]} material={ds} />
        </group>
      </group>
      {stub && (
        // Stub on the top face, a little toward the front, leaning right as in the front view.
        <mesh geometry={geo.stub} position={[R * 0.12, apothem * 2 - R * 0.05, L * 0.12]}
          rotation={[0.15, 0, -0.42]} castShadow receiveShadow>
          <Flat attach="material-0" color={barkColor} />
          <Flat attach="material-1" color={cutColor} />
          <Flat attach="material-2" color={barkColor} />
        </mesh>
      )}
    </group>
  )
}
