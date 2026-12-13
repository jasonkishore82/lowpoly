/**
 * Campfire: a ring of ten pale faceted stones around four crossed logs with light cut ends,
 * a tall orange crystal flame with four smaller ones and a yellow inner flame in front.
 * Built from its 8-view turnaround.
 */
import { Flat, Part } from '@/lib/materials'
import { Fire, flameGeometry } from '@/lib/fire'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Campfire',
  category: 'Props',
  tags: ['campfire', 'fire', 'stones', 'logs', 'medieval-market'],
  description: 'Ring of ten pale stones around crossed logs with a faceted orange and yellow flame.',
  reference: '/references/medieval-market/campfire.png',
  params: {
    stoneColor: { type: 'color', default: '#e4e4e4', label: 'Stones' },
    logColor: { type: 'color', default: '#7a4a2e', label: 'Logs' },
    flameColor: { type: 'color', default: '#f08a3c', label: 'Flame' },
    innerColor: { type: 'color', default: '#f5c94a', label: 'Inner flame' },
    stones: { type: 'int', min: 6, max: 14, default: 10, label: 'Stones' },
    lit: { type: 'boolean', default: true, label: 'Lit' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const RING_R = 0.48 // stone centres
const STONE = [0.31, 0.17, 0.19] // length (along the ring), height, width
const LOG_R = 0.05, LOG_L = 0.56
const CUT = '#c9925f'

export default function Campfire({
  stoneColor = '#e4e4e4', logColor = '#7a4a2e', flameColor = '#f08a3c', innerColor = '#f5c94a',
  stones = 10, lit = true, seed = 3, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    // Pebbles: a detail-1 icosahedron squashed into an elongated rounded stone.
    const ring = Array.from({ length: stones }, (_, i) => {
      const g = new THREE.IcosahedronGeometry(0.5, 1)
      g.scale(STONE[0] * range(rand, 0.9, 1.1), STONE[1] * range(rand, 0.9, 1.1), STONE[2])
      jitter(g, 0.012, seed * 13 + i)
      g.translate(0, STONE[1] * 0.42, 0) // flattened underside rests on the ground
      return { g, a: (i / stones) * Math.PI * 2 + range(rand, -0.05, 0.05) }
    })
    const log = new THREE.CylinderGeometry(LOG_R, LOG_R * 1.08, LOG_L, 8).rotateZ(Math.PI / 2)
    // Four logs as in the top-down view: two on the ground crossing, two on top across them.
    const logs = [
      { yaw: 0.55, y: LOG_R, tilt: 0.12, dx: 0, dz: 0.05 },
      { yaw: -0.6, y: LOG_R, tilt: -0.1, dx: 0.02, dz: -0.06 },
      { yaw: 2.1, y: LOG_R * 2.7, tilt: 0.28, dx: -0.03, dz: 0.03 },
      { yaw: -2.35, y: LOG_R * 2.6, tilt: -0.25, dx: 0.04, dz: 0 },
    ]
    const f = (r, h, i) => flameGeometry(r, h, seed * 7 + i)
    const flames = [
      { g: f(0.14, 0.7, 0), pos: [0, 0.1, -0.02] },
      { g: f(0.09, 0.44, 1), pos: [-0.14, 0.1, 0], tz: 0.18 },
      { g: f(0.09, 0.46, 2), pos: [0.14, 0.1, -0.02], tz: -0.18 },
      { g: f(0.08, 0.4, 3), pos: [0.02, 0.1, -0.15], tx: -0.18 },
      { g: f(0.075, 0.36, 4), pos: [0.03, 0.08, 0.13], tx: 0.12, inner: true },
    ]
    return { ring, log, logs, flames }
  }, [stones, seed])

  return (
    <group {...props}>
      {geo.ring.map((s, i) => (
        // Long axis tangent to the ring, as in the top-down view.
        <group key={i} rotation={[0, s.a, 0]}>
          <Part color={stoneColor} geometry={s.g} position={[RING_R, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
        </group>
      ))}
      {geo.logs.map((l, i) => (
        <group key={i} position={[l.dx, l.y, l.dz]} rotation={[0, l.yaw, l.tilt]}>
          <mesh geometry={geo.log} castShadow receiveShadow>
            <Flat attach="material-0" color={logColor} />
            <Flat attach="material-1" color={CUT} />
            <Flat attach="material-2" color={CUT} />
          </mesh>
        </group>
      ))}
      {lit && (
        <Fire flames={geo.flames} color={flameColor} innerColor={innerColor}
          embers={[{ x: 0.1, z: 0.05 }, { x: -0.08, z: -0.04 }]} emberY={0.55} emberRise={0.5} lightY={0.35} />
      )}
    </group>
  )
}
