/**
 * Barrel: eight-stave lathe body that bulges at the middle, three flat metal hoops that
 * follow the curve, and a stepped, recessed lid. Can stand upright or lie on its side.
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Barrel',
  category: 'Containers',
  tags: ['barrel', 'wood', 'storage', 'medieval-market'],
  description: 'Eight-stave wooden barrel with a bulged belly, three dark hoops and a recessed lid.',
  reference: '/references/medieval-market/barrel.png',
  params: {
    woodColor: { type: 'color', default: '#9a6540', label: 'Wood' },
    lidColor: { type: 'color', default: '#ad7a52', label: 'Lid' },
    hoopColor: { type: 'color', default: '#4a4b4f', label: 'Hoops' },
    height: { type: 'number', min: 0.5, max: 1.2, step: 0.05, default: 0.8, label: 'Height' },
    bulge: { type: 'number', min: 1.1, max: 1.5, step: 0.01, default: 1.36, label: 'Bulge' },
    lying: { type: 'boolean', default: false, label: 'Lying down' },
  },
}

const SEG = 8
// Body profile as [radius factor, height factor]; radius 1 = widest point.
const PROFILE = [[0.735, 0], [0.9, 0.17], [1, 0.5], [0.9, 0.83], [0.735, 1]]
const HOOPS = [0.17, 0.5, 0.83] // hoop centres, as a fraction of height
const HOOP_H = 0.07 // hoop height, as a fraction of height

/** Body radius at height fraction f, by straight-line interpolation of PROFILE. */
function radiusAt(f, R) {
  for (let i = 1; i < PROFILE.length; i++) {
    const [r0, f0] = PROFILE[i - 1], [r1, f1] = PROFILE[i]
    if (f <= f1) return R * (r0 + ((f - f0) / (f1 - f0)) * (r1 - r0))
  }
  return R * PROFILE.at(-1)[0]
}

export default function Barrel({
  woodColor = '#9a6540',
  lidColor = '#ad7a52',
  hoopColor = '#4a4b4f',
  height = 0.8,
  bulge = 1.36,
  lying = false,
  hoopDepth = 0.03, // how far the hoops stand proud of the staves, as a fraction of height
  ...props
}) {
  const H = height
  const HOOP_T = hoopDepth
  const R = H * 0.36 * bulge // widest radius: about 0.49 H at the default bulge
  const rEnd = radiusAt(0, R)

  const geo = useGeometry(() => {
    const body = new THREE.LatheGeometry(
      PROFILE.map(([r, f]) => new THREE.Vector2(r * R, f * H)), SEG)
    // Lid: outer rim at the top, a step down, then a flat inner disc.
    const step = H * 0.03
    const lid = new THREE.LatheGeometry([
      new THREE.Vector2(rEnd, H),
      new THREE.Vector2(rEnd * 0.84, H),
      new THREE.Vector2(rEnd * 0.84, H - step),
      new THREE.Vector2(0.0001, H - step),
    ], SEG)
    const bottom = new THREE.LatheGeometry([new THREE.Vector2(rEnd, 0), new THREE.Vector2(0.0001, 0)], SEG)
    // Hoops: short closed cylinders that follow the body slope and stand proud of it, so
    // their top and bottom rims show as a real lip instead of a painted stripe.
    const hoops = HOOPS.map((f) => {
      const hh = HOOP_H * H
      const rTop = radiusAt(f + HOOP_H / 2, R) + HOOP_T * H
      const rBot = radiusAt(f - HOOP_H / 2, R) + HOOP_T * H
      return new THREE.CylinderGeometry(rTop, rBot, hh, SEG, 1, false)
    })
    return { body, lid, bottom, hoops }
  }, [H, R, rEnd, HOOP_T])

  const wrap = lying
    ? { position: [0, R + HOOP_T * H, 0], rotation: [0, 0, Math.PI / 2] }
    : {}
  const ds = { side: THREE.DoubleSide }

  return (
    <group {...props}>
      <group {...wrap}>
        <group position={lying ? [0, -H / 2, 0] : [0, 0, 0]}>
          <Part color={woodColor} geometry={geo.body} material={ds} />
          <Part color={lidColor} geometry={geo.lid} material={ds} />
          <Part color={lidColor} geometry={geo.bottom} material={ds} />
          {geo.hoops.map((g, i) => (
            <Part key={i} color={hoopColor} geometry={g} position={[0, HOOPS[i] * H, 0]} material={ds} />
          ))}
        </group>
      </group>
    </group>
  )
}
