/**
 * Rope Coil: a rope wound in a stack of flat turns, its loose end climbing off the top turn and
 * trailing across the ground to a frayed tip. One tube along a smooth curve, the way Rope
 * Bridge builds its ropes.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { range, seeded, useGeometry } from '@/lib/geometry'
import { clampGround } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Rope Coil',
  category: 'Props',
  tags: ['rope', 'coil', 'ship', 'dock', 'harbour', 'sailor', 'asset-ideas'],
  description: 'Coiled rope in a stack of turns with its loose end trailing across the ground.',
  reference: null,
  params: {
    ropeColor: { type: 'color', default: '#c9ab72', label: 'Rope' },
    radius: { type: 'number', min: 0.12, max: 0.5, step: 0.01, default: 0.25, label: 'Coil radius' },
    thickness: { type: 'number', min: 0.015, max: 0.06, step: 0.005, default: 0.035, label: 'Thickness' },
    turns: { type: 'int', min: 2, max: 8, default: 5, label: 'Turns' },
    tail: { type: 'boolean', default: true, label: 'Loose end' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

const PER_TURN = 10

export default function RopeCoil({
  ropeColor = '#c9ab72', radius = 0.25, thickness = 0.035, turns = 5, tail = true, seed = 5, ...props
}) {
  const R = radius, r = thickness / 2
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const pts = []
    const n = Math.round(turns) * PER_TURN
    // Turns stack straight up, each one rope-width higher, each a little out of round.
    for (let i = 0; i <= n; i++) {
      const a = (i / PER_TURN) * Math.PI * 2
      const rr = R * (1 + range(rand, -0.03, 0.03))
      pts.push(new THREE.Vector3(Math.cos(a) * rr, r + (i / PER_TURN) * r * 1.85, Math.sin(a) * rr))
    }
    let end = pts[pts.length - 1]
    if (tail) {
      // Off the top turn, down over the side and away across the ground in a lazy S.
      const a = (n / PER_TURN) * Math.PI * 2
      const out = (d, y, swing) => new THREE.Vector3(Math.cos(a + swing) * (R + d), y, Math.sin(a + swing) * (R + d))
      pts.push(out(R * 0.25, end.y * 0.7, 0.35), out(R * 0.5, r, 0.55), out(R * 1.1, r, 0.5), out(R * 1.7, r, 0.7))
      end = pts[pts.length - 1]
    }
    const curve = new THREE.CatmullRomCurve3(pts)
    const rope = clampGround(new THREE.TubeGeometry(curve, pts.length, r, 5, false))
    // Frayed tip: a short cone of loose strands at the end.
    const tan = curve.getTangentAt(1)
    const fray = new THREE.ConeGeometry(r * 1.4, r * 3, 5, 1, true).rotateX(Math.PI)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), tan))
      .translate(end.x + tan.x * r * 1.4, end.y, end.z + tan.z * r * 1.4)
    return { rope, fray: clampGround(fray) }
  }, [R, r, turns, tail, seed])

  return (
    <group {...props}>
      <Part color={ropeColor} geometry={geo.rope} />
      <Part color={tint(ropeColor, 0.06)} geometry={geo.fray} material={{ side: THREE.DoubleSide }} />
    </group>
  )
}
