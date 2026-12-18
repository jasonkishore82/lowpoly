/**
 * Keg on a Stand: the Barrel model lying on its side on a wooden cradle (two trestles, each a
 * cross beam on splayed legs, with chocks against the barrel), and a brass tap in its front
 * end. The barrel rests on the beams: its height comes from the Barrel's own profile at the
 * trestles, not from a typed number.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { Beam } from '@/lib/parts'
import { tint } from '@/lib/wood'
import Barrel from '@/models/containers/Barrel'

export const meta = {
  name: 'Keg on a Stand',
  category: 'Containers',
  tags: ['keg', 'barrel', 'tap', 'stand', 'tavern', 'ale', 'wine', 'asset-ideas'],
  description: 'Barrel lying on a wooden cradle of two trestles, with a brass tap in its front end.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#9a6540', label: 'Barrel wood' },
    standColor: { type: 'color', default: '#7a5136', label: 'Stand' },
    tapColor: { type: 'color', default: '#c9a24a', label: 'Tap' },
    length: { type: 'number', min: 0.5, max: 1.2, step: 0.05, default: 0.8, label: 'Barrel length' },
    standHeight: { type: 'number', min: 0.1, max: 0.8, step: 0.05, default: 0.35, label: 'Stand height' },
  },
}

const BULGE = 1.36 // Barrel's default

/** Barrel radius at height fraction f (same profile as the Barrel model). */
const PROFILE = [[0.735, 0], [0.9, 0.17], [1, 0.5], [0.9, 0.83], [0.735, 1]]
function radiusAt(f, R) {
  for (let i = 1; i < PROFILE.length; i++) {
    const [r0, f0] = PROFILE[i - 1], [r1, f1] = PROFILE[i]
    if (f <= f1) return R * (r0 + ((f - f0) / (f1 - f0)) * (r1 - r0))
  }
  return R * PROFILE.at(-1)[0]
}

export default function KegOnStand({
  woodColor = '#9a6540', standColor = '#7a5136', tapColor = '#c9a24a', length = 0.8, standHeight = 0.35, ...props
}) {
  const H = length, R = H * 0.36 * BULGE
  const hoopOut = 0.03 * H // Barrel hoop depth
  const tx = H * 0.3 // trestles at +-tx along the barrel's axis (X)
  const beamT = 0.06
  const top = standHeight // top of each cross beam
  const rAt = radiusAt(0.5 - tx / H, R) // barrel radius over the beams
  const axisY = top + rAt // the barrel rests on the beams
  const geo = useGeometry(() => {
    const tap = new THREE.CylinderGeometry(H * 0.03, H * 0.035, H * 0.12, 6).rotateZ(Math.PI / 2)
    const spout = new THREE.CylinderGeometry(H * 0.018, H * 0.018, H * 0.06, 6).translate(0, -H * 0.03, 0)
    const lever = new THREE.BoxGeometry(H * 0.015, H * 0.08, H * 0.03).translate(0, H * 0.04, 0)
    return { tap, spout, lever }
  }, [H])
  const chockZ = rAt * 0.6
  const chockY = axisY - Math.sqrt(rAt * rAt - chockZ * chockZ) // barrel surface over the chock
  const legSpread = rAt * 1.3
  // A leaning leg's box tips one bottom corner down by half its width times sin(lean): start
  // the leg that much up so its lowest corner lands on y = 0.
  const legW = beamT * 0.9
  const legFoot = (legW / 2) * Math.sin(Math.atan2(legSpread * 0.3, top - beamT))

  return (
    <group {...props}>
      {/* Barrel lying along X; the Barrel puts its axis at R + hoop depth when lying. */}
      <group position={[0, axisY - (R + hoopOut), 0]}>
        <Barrel woodColor={woodColor} lidColor={tint(woodColor, 0.08)} height={H} bulge={BULGE} lying />
      </group>
      {[-tx, tx].map((x, i) => (
        <group key={i}>
          <Part color={standColor} position={[x, top - beamT / 2, 0]}>
            <boxGeometry args={[beamT, beamT, legSpread * 2.1]} />
          </Part>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Beam from={[x, legFoot, s * legSpread]} to={[x, top - beamT, s * legSpread * 0.7]} a={[legW, legW]} color={standColor} />
              <Part color={tint(standColor, 0.05)} position={[x, (top + chockY) / 2, s * chockZ]}>
                <boxGeometry args={[beamT * 1.1, Math.max(0.01, chockY - top + 0.01), beamT * 0.9]} />
              </Part>
            </group>
          ))}
        </group>
      ))}
      {/* Tap in the front end (+X). */}
      <group position={[H / 2 + H * 0.05, axisY - R * 0.35, 0]}>
        <Part color={tapColor} geometry={geo.tap} />
        <Part color={tapColor} geometry={geo.spout} position={[H * 0.04, 0, 0]} />
        <Part color={tapColor} geometry={geo.lever} position={[-H * 0.01, H * 0.03, 0]} />
      </group>
    </group>
  )
}
