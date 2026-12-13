/**
 * Hide Drying Rack: two crossed pole pairs carrying a horizontal pole, with a faceted
 * animal hide draped over it, longer in front. Built from its 8-view turnaround.
 */
import { Flat } from '@/lib/materials'
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Hide Drying Rack',
  category: 'Structures',
  tags: ['rack', 'hide', 'leather', 'tanner', 'medieval-market'],
  description: 'A-frame pole rack with a red animal hide draped over the top pole.',
  reference: '/references/medieval-market/hide-rack.png',
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Poles' },
    hideColor: { type: 'color', default: '#b5443c', label: 'Hide' },
    edgeColor: { type: 'color', default: '#e8c7a0', label: 'Hide edge' },
    width: { type: 'number', min: 1.2, max: 2.6, step: 0.1, default: 1.8, label: 'Width' },
    hideSize: { type: 'number', min: 0.6, max: 1.4, step: 0.05, default: 1.0, label: 'Hide size' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const POLE_R = 0.035
const CROSS_Y = 1.5 // height where each pole pair crosses
const FOOT_Z = 0.42 // half the spread of a pole pair at the ground
const POLE_LEN = 1.9
const SADDLE_R = POLE_R * 1.6 // radius of the hide's fold over the top pole

/** Hide outline (XY, metres at hideSize = 1): wide shoulders, waist, two legs at the bottom. */
const HIDE = [
  [-0.45, 0], [0.45, 0], [0.47, -0.18], [0.4, -0.36], [0.44, -0.6], [0.3, -0.72],
  [0.16, -0.66], [0.04, -0.78], [-0.1, -0.7], [-0.26, -0.76], [-0.42, -0.62],
  [-0.4, -0.4], [-0.47, -0.2],
]

function hideGeometry(size, length, seed) {
  const s = new THREE.Shape()
  HIDE.forEach(([x, y], i) => {
    const p = [x * size, y * size * length]
    i === 0 ? s.moveTo(...p) : s.lineTo(...p)
  })
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: false })
  return jitter(g, 0.03, seed, [0, 0, 1]) // crumple in and out of the plane only
}

export default function HideRack({
  woodColor = '#8a5a3c', hideColor = '#b5443c', edgeColor = '#e8c7a0',
  width = 1.8, hideSize = 1.0, seed = 3, ...props
}) {
  const tilt = Math.atan2(FOOT_Z, CROSS_Y)
  const pairX = width / 2 - 0.1 // pole pairs sit just inside the ends of the top pole
  const topY = CROSS_Y + POLE_R * 2.2 // top pole rests in the crotch of each X

  const geo = useGeometry(() => ({
    pole: new THREE.CylinderGeometry(POLE_R, POLE_R, POLE_LEN, 6),
    top: new THREE.CylinderGeometry(POLE_R * 1.1, POLE_R * 1.1, width, 6).rotateZ(Math.PI / 2),
    front: hideGeometry(hideSize, 1.0, seed),
    back: hideGeometry(hideSize, 0.8, seed + 1),
    // Fold over the pole: a half tube as wide as the hide's shoulders, so front and back
    // panels read as one draped sheet with no gap at the top.
    saddle: new THREE.CylinderGeometry(SADDLE_R, SADDLE_R, 0.9 * hideSize, 6, 1, true, 0, Math.PI)
      .rotateZ(Math.PI / 2),
  }), [width, hideSize, seed])

  // A pole stands at (x, 0, ±FOOT_Z) and passes through (x, CROSS_Y, 0).
  const pole = (x, side, key) => (
    <Part key={key} color={woodColor} geometry={geo.pole}
      position={[x, (POLE_LEN / 2) * Math.cos(tilt), side * (FOOT_Z - (POLE_LEN / 2) * Math.sin(tilt))]}
      rotation={[-side * tilt, 0, 0]} />
  )

  // Panels hang from the saddle's two edges, their outer faces flush with its surface.
  const hide = (g, z) => (
    <mesh geometry={g} position={[0, topY, z]} castShadow receiveShadow>
      <Flat attach="material-0" color={hideColor} side={THREE.DoubleSide} />
      <Flat attach="material-1" color={edgeColor} />
    </mesh>
  )

  return (
    <group {...props}>
      {[-pairX, pairX].flatMap((x, i) => [pole(x, 1, `${i}a`), pole(x, -1, `${i}b`)])}
      <Part color={woodColor} geometry={geo.top} position={[0, topY, 0]} />
      <Part color={hideColor} geometry={geo.saddle} position={[0, topY, 0]} material={{ side: THREE.DoubleSide }} />
      {hide(geo.front, SADDLE_R - 0.02)}
      {hide(geo.back, -SADDLE_R)}
    </group>
  )
}
