/**
 * Grindstone: a round sharpening stone on an iron axle, carried in bearing blocks on a wooden
 * frame of two rails and four splayed legs with end stretchers. A crank turns it from the
 * front, and a small plank trough of water sits under the wheel so its rim dips in.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import { Beam, footOn } from '@/lib/parts'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Grindstone',
  category: 'Props',
  tags: ['grindstone', 'whetstone', 'sharpen', 'blacksmith', 'wheel', 'wood', 'asset-ideas'],
  description: 'Round sharpening stone on a crank axle in a splayed wooden frame over a water trough.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Wood' },
    stoneColor: { type: 'color', default: '#b3ada2', label: 'Stone' },
    metalColor: { type: 'color', default: '#4b4f56', label: 'Iron' },
    size: { type: 'number', min: 0.18, max: 0.5, step: 0.01, default: 0.3, label: 'Wheel radius' },
    trough: { type: 'boolean', default: true, label: 'Water trough' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function Grindstone({
  woodColor = '#8a5a3c', stoneColor = '#b3ada2', metalColor = '#4b4f56', size = 0.3, trough = true, seed = 5, ...props
}) {
  const R = size, T = R * 0.36
  const Y = R * 1.6 // axle height: the wheel's lowest point is 0.6 R up, just at the water
  const Z0 = T / 2 + R * 0.14 // rail centres
  const RY = Y - R * 0.16 // rail centre height
  const legA = [R * 0.1, R * 0.1]
  const zc = Z0 + R * 0.3 // crank plane

  const geo = useGeometry(() => ({
    wheel: jitter(new THREE.CylinderGeometry(R, R, T, 12, 1).rotateX(Math.PI / 2), R * 0.025, seed, [1, 1, 0]),
    hub: new THREE.CylinderGeometry(R * 0.16, R * 0.16, T + R * 0.06, 6).rotateX(Math.PI / 2),
    axle: new THREE.CylinderGeometry(R * 0.05, R * 0.05, Z0 + R * 0.14 + zc, 6).rotateX(Math.PI / 2),
    rail: board([R * 2.4, R * 0.12, R * 0.1], { seed: seed + 1, wobble: 0.08 }),
    block: board([R * 0.24, R * 0.18, R * 0.14], { seed: seed + 2, wobble: 0.05, segs: 1 }),
    tBottom: board([R * 1.3, R * 0.06, R * 0.5], { seed: seed + 3, wobble: [0, 0, 0] }),
    tSide: board([R * 1.3, R * 0.62, R * 0.05], { seed: seed + 4, wobble: [0.03, 0, 0.03] }), // flat on the bottom board
    tEnd: board([R * 0.05, R * 0.62, R * 0.6], { seed: seed + 5, wobble: 0.03 }),
    water: new THREE.PlaneGeometry(R * 1.2, R * 0.5).rotateX(-Math.PI / 2),
  }), [R, T, Z0, zc, seed])

  const sh = tints(8, seed)
  const c = (i, d = 0) => tint(woodColor, sh[i] + d)
  // Legs splay out from under the rail ends; stretchers join each pair at 0.4 of the height.
  const legs = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => {
    const top = [sx * R * 1.0, RY, sz * Z0]
    return { top, foot: footOn(top, [sx * R * 1.32, 0, sz * (Z0 + R * 0.28)], legA) }
  }))
  const at = (l, f) => l.foot.map((v, k) => v + (l.top[k] - v) * f)

  return (
    <group {...props}>
      <Part color={stoneColor} geometry={geo.wheel} position={[0, Y, 0]} />
      <Part color={metalColor} geometry={geo.hub} position={[0, Y, 0]} />
      <Part color={metalColor} geometry={geo.axle} position={[0, Y, (zc - Z0 - R * 0.14) / 2]} />
      {[-1, 1].map((s, i) => (
        <group key={s}>
          <Part color={c(i, 0.02)} geometry={geo.rail} position={[0, RY, s * Z0]} />
          <Part color={c(2 + i, -0.04)} geometry={geo.block} position={[0, RY + R * 0.15, s * Z0]} />
        </group>
      ))}
      {legs.map((l, i) => <Beam key={i} from={l.foot} to={l.top} a={legA} color={c(4 + (i % 4), -0.02)} />)}
      {[0, 2].map((i) => (
        <Beam key={i} from={at(legs[i], 0.4)} to={at(legs[i + 1], 0.4)} a={[R * 0.07, R * 0.07]} color={c(7, -0.05)} />
      ))}
      {/* Crank: an iron arm off the front end of the axle, a wooden handle sticking out. */}
      <Beam from={[0, Y, zc]} to={[R * 0.32, Y - R * 0.32, zc]} a={[R * 0.06, R * 0.06]} color={metalColor} />
      <Beam from={[R * 0.32, Y - R * 0.32, zc - R * 0.03]} to={[R * 0.32, Y - R * 0.32, zc + R * 0.3]}
        a={[R * 0.07, R * 0.07]} color={c(1, 0.04)} />
      {trough && (
        <group>
          <Part color={c(3, -0.06)} geometry={geo.tBottom} position={[0, R * 0.03, 0]} />
          {[-1, 1].map((s) => (
            <Part key={s} color={c(5)} geometry={geo.tSide} position={[0, R * 0.31, s * R * 0.275]} />
          ))}
          {[-1, 1].map((s) => (
            <Part key={s} color={c(6, -0.03)} geometry={geo.tEnd} position={[s * R * 0.625, R * 0.31, 0]} />
          ))}
          <Part color="#3ab0d0" geometry={geo.water} position={[0, R * 0.58, 0]} />
        </group>
      )}
    </group>
  )
}
