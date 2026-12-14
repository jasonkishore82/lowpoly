/**
 * Water Wheel: a timber mill wheel on a stone pier, as beside the watermill house.
 *
 * Two rims, each a ring of straight boards, are joined by radial paddle boards and braced by
 * spokes running from a hub on a square axle. The wheel turns in the XY plane (seen face-on
 * from the front, +Z); its axle runs along Z, resting on a stone pier on the front side and
 * sticking out at the back, where it goes into the mill wall. Every radius comes from the
 * constants and `radius`, so spokes, rims and paddles always meet. The wheel can spin.
 * The pier stands on y = 0; the wheel's lowest paddle clears the ground a little.
 */
import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import { Box } from '@/lib/parts'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Water Wheel',
  category: 'Structures',
  tags: ['water wheel', 'mill', 'watermill', 'wheel', 'wood', 'watermill-island'],
  description: 'Timber mill wheel with twin board rims, spokes and paddles, on an axle resting on a stone pier.',
  reference: '/references/watermill-island.png',
  params: {
    woodColor: { type: 'color', default: '#b85c3a', label: 'Wood' },
    stoneColor: { type: 'color', default: '#d9d9dc', label: 'Stone' },
    radius: { type: 'number', min: 0.8, max: 2.2, step: 0.05, default: 1.3, label: 'Radius' },
    paddles: { type: 'int', min: 8, max: 20, step: 2, default: 16, label: 'Paddles' },
    spin: { type: 'boolean', default: true, label: 'Spin' },
    speed: { type: 'number', min: 0.1, max: 2, step: 0.05, default: 0.4, label: 'Speed (rad/s)' },
  },
}

const WIDTH = 0.5 // between the rim centres
const RIM_T = 0.13 // rim board depth (radial)
const RIM_W = 0.07 // rim board thickness (along the axle)
const HUB_R = 0.17
const CLEAR = 0.12 // gap under the wheel
const PIER_Z = WIDTH / 2 + 0.32 // pier centre, in front of the wheel

/** The spinning part: two rims, spokes and paddles around the hub. */
function Wheel({ R, n, wood, dark, spin, speed }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (spin && ref.current) ref.current.rotation.z -= Math.min(dt, 0.1) * speed
  })
  const rimSeg = 16
  const chord = 2 * (R - RIM_T / 2) * Math.sin(Math.PI / rimSeg) * 1.06 // overlap a little: no gaps
  const spokes = 8
  return (
    <group ref={ref}>
      {[-1, 1].map((s) => (
        <group key={s} position={[0, 0, (s * WIDTH) / 2]}>
          {/* Rim: a ring of straight boards */}
          {Array.from({ length: rimSeg }, (_, i) => {
            const a = ((i + 0.5) / rimSeg) * Math.PI * 2
            const r = R - RIM_T / 2
            return (
              <Box key={i} a={[chord, RIM_T, RIM_W]} position={[Math.cos(a) * r, Math.sin(a) * r, 0]}
                rotation={[0, 0, a - Math.PI / 2]} color={i % 2 ? wood : tint(wood, 0.03)} />
            )
          })}
          {/* Spokes: hub to the rim's inner edge, overlapping both */}
          {Array.from({ length: spokes }, (_, i) => {
            const a = (i / spokes) * Math.PI * 2 + (s > 0 ? Math.PI / spokes : 0)
            const r0 = HUB_R * 0.6, r1 = R - RIM_T * 0.4
            const mid = (r0 + r1) / 2
            return (
              <Box key={`s${i}`} a={[r1 - r0, 0.07, 0.06]} position={[Math.cos(a) * mid, Math.sin(a) * mid, 0]}
                rotation={[0, 0, a]} color={dark} />
            )
          })}
        </group>
      ))}
      {/* Paddles: radial boards spanning both rims and standing a little proud of them */}
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2
        const r0 = R - RIM_T - 0.22, r1 = R + 0.06
        const mid = (r0 + r1) / 2
        return (
          <Box key={`p${i}`} a={[r1 - r0, 0.04, WIDTH + RIM_W + 0.04]} position={[Math.cos(a) * mid, Math.sin(a) * mid, 0]}
            rotation={[0, 0, a]} color={tint(wood, 0.07)} />
        )
      })}
      {/* Hub */}
      <Part color={dark} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[HUB_R, HUB_R, WIDTH + RIM_W + 0.06, 8]} />
      </Part>
    </group>
  )
}

export default function WaterWheel({
  woodColor = '#b85c3a', stoneColor = '#d9d9dc', radius = 1.3, paddles = 16, spin = true, speed = 0.4, ...props
}) {
  const R = radius
  const hubY = R + 0.06 + CLEAR // paddles reach R + 0.06
  const n = Math.max(8, Math.round(paddles / 2) * 2)
  const dark = tint(woodColor, -0.08)
  const pierH = hubY - 0.07 // axle rests on top
  const pier = useGeometry(() => jitter(new THREE.BoxGeometry(0.5, pierH, 0.42, 2, 3, 2), 0.025, 7, [1, 0, 1]), [pierH])
  const axleLen = WIDTH + 0.45 + PIER_Z + 0.12
  return (
    <group {...props}>
      <group position={[0, hubY, 0]}>
        <Wheel R={R} n={n} wood={woodColor} dark={dark} spin={spin} speed={speed} />
        {/* Square axle: from the back (into the mill wall) to the front of the pier */}
        <Box a={[0.13, 0.13, axleLen]} position={[0, 0, PIER_Z + 0.12 - axleLen / 2]} color={dark} />
      </group>
      {/* Stone pier carrying the axle's front end */}
      <Part color={stoneColor} geometry={pier} position={[0, pierH / 2, PIER_Z]} />
      <Box a={[0.3, 0.06, 0.3]} position={[0, pierH + 0.0, PIER_Z]} color={tint(woodColor, -0.15)} />
    </group>
  )
}
