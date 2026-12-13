/**
 * Rail Cart: a low plank bed with open post-and-rail sides, a solid tail board, two spoked
 * wheels and two long shafts to the front (+Z). Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Box } from '@/lib/parts'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Rail Cart',
  category: 'Vehicles',
  tags: ['cart', 'wagon', 'wheel', 'spokes', 'farm', 'countryside'],
  description: 'Two-wheeled farm cart with open rail sides, a solid tail board and spoked wheels.',
  reference: '/references/countryside/rail-cart.png',
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    tyreColor: { type: 'color', default: '#4a4b4f', label: 'Tyres & fittings' },
    length: { type: 'number', min: 1.1, max: 2, step: 0.05, default: 1.45, label: 'Bed length' },
    railHeight: { type: 'number', min: 0.3, max: 0.6, step: 0.01, default: 0.42, label: 'Rail height' },
    spokes: { type: 'int', min: 6, max: 12, step: 1, default: 10, label: 'Spokes' },
  },
}

const W = 0.72
const T = 0.035
const BED_Y = 0.5
const BOARD = 0.2 // height of the low side boards
const R = 0.48 // wheel radius

export default function RailCart({
  woodColor = '#a7714f', tyreColor = '#4a4b4f', length = 1.45, railHeight = 0.42, spokes = 10, ...props
}) {
  const L = length
  const wood = woodColor
  const shaftLen = L + 0.9

  const geo = useGeometry(() => {
    const tyre = new THREE.CylinderGeometry(R, R, 0.05, 12, 1, true)
    tyre.rotateZ(Math.PI / 2)
    const felloe = new THREE.TorusGeometry(R - 0.03, 0.03, 3, 12)
    felloe.rotateY(Math.PI / 2)
    const hub = new THREE.CylinderGeometry(0.07, 0.07, 0.14, 6)
    hub.rotateZ(Math.PI / 2)
    const nut = new THREE.CylinderGeometry(0.035, 0.035, 0.06, 4)
    nut.rotateZ(Math.PI / 2)
    const spoke = new THREE.BoxGeometry(0.025, R - 0.06, 0.035)
    spoke.translate(0, (R - 0.06) / 2, 0)
    const axle = new THREE.CylinderGeometry(0.03, 0.03, W + 0.34, 6)
    axle.rotateZ(Math.PI / 2)
    return { tyre, felloe, hub, nut, spoke, axle }
  }, [])

  const posts = 5
  const rail = []
  for (let s of [-1, 1]) {
    const x = s * (W / 2 - T / 2)
    rail.push(<Box key={`b${s}`} a={[T, BOARD, L]} color={wood} position={[x, BED_Y + T + BOARD / 2, 0]} />)
    rail.push(<Box key={`t${s}`} a={[T * 1.2, 0.04, L]} color={wood} position={[x, BED_Y + T + railHeight, 0]} />)
    for (let i = 0; i < posts; i++) {
      const z = (i / (posts - 1) - 0.5) * (L - 0.08)
      rail.push(<Box key={`p${s}${i}`} a={[0.04, railHeight - BOARD + 0.02, 0.045]} color={wood}
        position={[x, BED_Y + T + BOARD + (railHeight - BOARD) / 2, z]} />)
    }
    // Iron brackets on the outside of the boards
    for (const f of [-0.3, 0.3]) rail.push(<Box key={`i${s}${f}`} a={[0.012, 0.1, 0.05]} color={tyreColor} position={[s * (W / 2 + 0.005), BED_Y + T + 0.1, f * L]} />)
  }
  // Slanted stakes at the front corners
  const stakes = [-1, 1].map((s) => (
    <group key={`k${s}`} position={[s * (W / 2 - 0.02), BED_Y + T + BOARD, L / 2 - 0.05]} rotation={[0, 0, s * 0.35]}>
      <Box a={[0.04, 0.3, 0.05]} color={wood} position={[0, 0.15, 0]} />
      <Box a={[0.04, 0.3, 0.05]} color={wood} position={[s * 0.01, 0.17, -0.09]} />
      <Box a={[0.05, 0.035, 0.18]} color={wood} position={[0, 0.3, -0.045]} />
    </group>
  ))

  return (
    <group {...props}>
      {/* Floor planks */}
      {Array.from({ length: 5 }, (_, i) => (
        <Box key={i} a={[(W - 2 * T) / 5 * 0.9, T, L]} color={wood} position={[((i - 2) * (W - 2 * T)) / 5, BED_Y + T / 2, 0]} />
      ))}
      {rail}
      {stakes}
      {/* Tail board with two battens */}
      <Box a={[W, 0.36, T]} color={wood} position={[0, BED_Y + T + 0.18, -L / 2 + T / 2]} />
      {[-0.22, 0.22].map((x) => <Box key={x} a={[0.05, 0.4, 0.03]} color={wood} position={[x, BED_Y + T + 0.2, -L / 2 - 0.015]} />)}
      {/* Low front board */}
      <Box a={[W, 0.12, T]} color={wood} position={[0, BED_Y + T + 0.06, L / 2 - T / 2]} />
      {/* Bearers and shafts */}
      {[-0.35, 0.35].map((f) => <Box key={f} a={[W + 0.1, 0.06, 0.07]} color={wood} position={[0, BED_Y - 0.03, f * L]} />)}
      {[-1, 1].map((sx) => <Box key={`s${sx}`} a={[0.06, 0.05, shaftLen]} color={wood} position={[sx * 0.24, BED_Y - 0.085, (shaftLen - L) / 2]} />)}
      {/* Axle and spoked wheels */}
      <Part color={tyreColor} geometry={geo.axle} position={[0, R, 0]} />
      {[-1, 1].map((sx) => (
        <group key={`w${sx}`} position={[sx * (W / 2 + 0.12), R, 0]}>
          <Part color={tyreColor} geometry={geo.tyre} material={{ side: THREE.DoubleSide }} />
          <Part color={wood} geometry={geo.felloe} />
          <Part color={wood} geometry={geo.hub} />
          <Part color={tyreColor} geometry={geo.nut} position={[sx * 0.09, 0, 0]} />
          {Array.from({ length: spokes }, (_, i) => (
            <Part key={i} color={wood} geometry={geo.spoke} rotation={[(i / spokes) * Math.PI * 2, 0, 0]} />
          ))}
        </group>
      ))}
    </group>
  )
}
