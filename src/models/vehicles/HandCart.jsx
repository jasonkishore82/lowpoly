/**
 * Hand Cart: a plank box bed on two solid disc wheels, two long shafts reaching forward (+Z)
 * and two slanted legs that rest on the ground. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Box } from '@/lib/parts'
import { jitter, useGeometry } from '@/lib/geometry'
import Crate from '../containers/Crate'
import Barrel from '../containers/Barrel'

export const meta = {
  name: 'Hand Cart',
  category: 'Vehicles',
  tags: ['cart', 'wagon', 'wheel', 'farm', 'market', 'countryside'],
  description: 'Two-wheeled plank cart with solid disc wheels, long forward shafts and slanted rest legs.',
  reference: '/references/countryside/hand-cart.png',
  params: {
    contents: { type: 'select', options: ['empty', 'crates', 'barrel', 'logs', 'grain'], default: 'empty', label: 'Contents' },
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    metalColor: { type: 'color', default: '#8d9094', label: 'Metal' },
    length: { type: 'number', min: 1, max: 1.8, step: 0.05, default: 1.3, label: 'Bed length' },
    wheelRadius: { type: 'number', min: 0.3, max: 0.55, step: 0.01, default: 0.42, label: 'Wheel radius' },
  },
}

const W = 0.75 // bed width
const H = 0.45 // wall height
const T = 0.035 // plank thickness
const BED_Y = 0.5 // underside of the floor

export default function HandCart({
  contents = 'empty', woodColor = '#a7714f', metalColor = '#8d9094', length = 1.3, wheelRadius = 0.42, ...props
}) {
  const L = length
  const R = wheelRadius
  const wheelZ = -L * 0.08
  const shaftLen = L + 0.85
  const legLen = Math.hypot(BED_Y - 0.03, 0.28)
  const legAngle = Math.atan2(0.28, BED_Y - 0.03)

  const geo = useGeometry(() => {
    const disc = new THREE.CylinderGeometry(R * 0.93, R * 0.93, 0.07, 10)
    disc.rotateZ(Math.PI / 2)
    const rim = new THREE.CylinderGeometry(R, R, 0.05, 10, 1, true)
    rim.rotateZ(Math.PI / 2)
    const hub = new THREE.CylinderGeometry(0.05, 0.05, 0.12, 6)
    hub.rotateZ(Math.PI / 2)
    const axle = new THREE.CylinderGeometry(0.03, 0.03, W + 0.3, 6)
    axle.rotateZ(Math.PI / 2)
    const log = new THREE.CylinderGeometry(0.08, 0.08, L * 0.85, 7)
    log.rotateX(Math.PI / 2)
    const grain = jitter(new THREE.IcosahedronGeometry(1, 1), 0.08, 5)
    grain.scale(W * 0.42, 0.22, L * 0.44)
    return { disc, rim, hub, axle, log, grain }
  }, [R, L])

  const wood = woodColor
  const n = 3 // planks per wall
  const ph = H / n
  const walls = []
  for (let i = 0; i < n; i++) {
    const y = BED_Y + T + ph * (i + 0.5)
    walls.push(<Box key={`l${i}`} a={[T, ph * 0.92, L]} color={wood} position={[-W / 2 + T / 2, y, 0]} />)
    walls.push(<Box key={`r${i}`} a={[T, ph * 0.92, L]} color={wood} position={[W / 2 - T / 2, y, 0]} />)
    walls.push(<Box key={`f${i}`} a={[W - 2 * T, ph * 0.92, T]} color={wood} position={[0, y, L / 2 - T / 2]} />)
    walls.push(<Box key={`b${i}`} a={[W - 2 * T, ph * 0.92, T]} color={wood} position={[0, y, -L / 2 + T / 2]} />)
  }
  const floor = []
  for (let i = 0; i < 5; i++) floor.push(<Box key={i} a={[(W - 2 * T) / 5 * 0.9, T, L]} color={wood} position={[((i - 2) * (W - 2 * T)) / 5, BED_Y + T / 2, 0]} />)

  const items = []
  if (contents === 'crates') {
    items.push(<Crate key="a" size={0.38} position={[-0.17, BED_Y + T, -0.25]} />)
    items.push(<Crate key="b" size={0.38} style="planked" position={[0.17, BED_Y + T, 0.2]} rotation={[0, 0.2, 0]} />)
  } else if (contents === 'barrel') {
    items.push(<Barrel key="a" height={0.55} lying position={[0, BED_Y + T, -0.2]} rotation={[0, Math.PI / 2, 0]} />)
    items.push(<Crate key="b" size={0.34} position={[0.15, BED_Y + T, 0.35]} />)
  } else if (contents === 'logs') {
    const spots = [[-0.2, 0], [0, 0], [0.2, 0], [-0.1, 0.15], [0.1, 0.15], [0, 0.29]]
    spots.forEach(([x, dy], i) => items.push(<Part key={i} color="#8a5a3c" geometry={geo.log} position={[x, BED_Y + T + 0.08 + dy, 0]} />))
  } else if (contents === 'grain') {
    items.push(<Part key="g" color="#d8b36a" geometry={geo.grain} position={[0, BED_Y + T + 0.12, 0]} />)
  }

  return (
    <group {...props}>
      {floor}
      {walls}
      {/* Corner posts and mid battens on the outside of the walls */}
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <Box key={`p${sx}${sz}`} a={[0.05, H + 0.06, 0.05]} color={wood}
          position={[sx * (W / 2 + 0.01), BED_Y + (H + 0.06) / 2, sz * (L / 2 - 0.03)]} />
      )))}
      {[-1, 1].map((sx) => <Box key={`m${sx}`} a={[0.04, H, 0.05]} color={wood} position={[sx * (W / 2 + 0.01), BED_Y + H / 2 + T, 0]} />)}
      {/* Cross bearers under the floor */}
      {[-0.35, 0.35].map((f) => <Box key={f} a={[W, 0.05, 0.06]} color={wood} position={[0, BED_Y - 0.025, f * L]} />)}
      {/* Shafts: run under the bed and out to the front */}
      {[-1, 1].map((sx) => <Box key={`s${sx}`} a={[0.06, 0.05, shaftLen]} color={wood} position={[sx * 0.25, BED_Y - 0.075, (shaftLen - L) / 2]} />)}
      {/* Rest legs: slanted from the bed front down to the ground */}
      {[-1, 1].map((sx) => (
        <Box key={`g${sx}`} a={[0.06, legLen, 0.05]} color={wood}
          position={[sx * 0.25, (BED_Y - 0.03) / 2 + 0.015, L / 2 - 0.08 + 0.14]} rotation={[-legAngle, 0, 0]} />
      ))}
      {/* Axle and wheels */}
      <Part color={metalColor} geometry={geo.axle} position={[0, R, wheelZ]} />
      {[-1, 1].map((sx) => (
        <group key={`w${sx}`} position={[sx * (W / 2 + 0.1), R, wheelZ]}>
          <Part color={wood} geometry={geo.disc} />
          <Part color={metalColor} geometry={geo.rim} material={{ side: THREE.DoubleSide }} />
          <Part color={metalColor} geometry={geo.hub} />
        </group>
      ))}
      {items}
    </group>
  )
}
