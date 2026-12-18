/**
 * Sword: a double-edged blade of diamond section tapering to a point, a crossguard, a wrapped
 * grip and a round pommel. Stuck point-down into a rock, or lying flat on the ground.
 * `swordGeometry()` is shared with the weapon rack.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { restOnGround, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull, trisGeometry } from '@/lib/rock'
import { skin } from '@/lib/creature'

export const meta = {
  name: 'Sword',
  category: 'Props',
  tags: ['sword', 'blade', 'weapon', 'knight', 'steel', 'rock', 'asset-ideas'],
  description: 'Double-edged sword with a gold crossguard, stuck in a rock or lying on the ground.',
  reference: null,
  params: {
    bladeColor: { type: 'color', default: '#c9cdd2', label: 'Blade' },
    guardColor: { type: 'color', default: '#b8913a', label: 'Guard and pommel' },
    gripColor: { type: 'color', default: '#6b4a2e', label: 'Grip' },
    rockColor: { type: 'color', default: '#8d8a84', label: 'Rock' },
    length: { type: 'number', min: 0.5, max: 1.4, step: 0.05, default: 0.9, label: 'Length' },
    base: { type: 'select', options: ['rock', 'lying'], default: 'rock', label: 'Pose' },
    seed: { type: 'seed', default: 8, label: 'Seed' },
  },
}

/** Sword along +Y from the point at the origin to the pommel at L. { blade, guard, grip, pommel }. */
export function swordGeometry(L) {
  const w = 0.036 * L, t = 0.011 * L
  // Blade rings: [half-width factor, height]; the first is the point.
  const rings = [[0, 0], [1, 0.11], [1, 0.5], [0.9, 0.685]].map(([f, y]) => {
    const c = new THREE.Vector3(0, y * L, 0)
    const ring = [[w, 0], [0, t], [-w, 0], [0, -t]].map(([x, z]) => new THREE.Vector3(x * f, y * L, z * (f ? 1 : 0)))
    ring.centre = c
    return ring
  })
  const blade = trisGeometry(skin(rings, { capStart: false, tipEnd: 0 }).flatMap((tr) => tr.v))
  return {
    blade,
    guard: new THREE.BoxGeometry(0.27 * L, 0.035 * L, 0.055 * L).translate(0, 0.7 * L, 0),
    grip: new THREE.CylinderGeometry(0.018 * L, 0.02 * L, 0.18 * L, 6).translate(0, 0.805 * L, 0),
    pommel: new THREE.SphereGeometry(0.034 * L, 6, 4).translate(0, 0.915 * L, 0),
  }
}

export default function Sword({
  bladeColor = '#c9cdd2', guardColor = '#b8913a', gripColor = '#6b4a2e', rockColor = '#8d8a84',
  length = 0.9, base = 'rock', seed = 8, ...props
}) {
  const L = length
  const rock = base !== 'lying'
  const geo = useGeometry(() => {
    const s = swordGeometry(L)
    const parts = Object.values(s)
    if (!rock) {
      // Lying: blade along X, flat side down.
      const m = new THREE.Matrix4().set(0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1)
      parts.forEach((g) => g.applyMatrix4(m.clone().setPosition(-L / 2, 0, 0)))
      restOnGround(parts)
      return { ...s }
    }
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.06, 0.4, -0.05)).setPosition(0, 0.05 * L, 0)
    parts.forEach((g) => g.applyMatrix4(m))
    const r = L / 0.9
    const stone = hull(blobPoints(seeded(seed), [0, 0.06 * r, 0], [0.3 * r, 0.22 * r, 0.25 * r], 20, 0.16))
    return { ...s, stone }
  }, [L, rock, seed])

  return (
    <group {...props}>
      <Part color={bladeColor} geometry={geo.blade} material={{ metalness: 0.5, roughness: 0.35 }} />
      <Part color={guardColor} geometry={geo.guard} material={{ metalness: 0.4, roughness: 0.45 }} />
      <Part color={gripColor} geometry={geo.grip} />
      <Part color={guardColor} geometry={geo.pommel} material={{ metalness: 0.4, roughness: 0.45 }} />
      {geo.stone && <Part color={rockColor} geometry={geo.stone} />}
    </group>
  )
}
