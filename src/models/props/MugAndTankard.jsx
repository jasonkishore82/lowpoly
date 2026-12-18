/**
 * Mug and Tankard: a wooden tankard (a small Barrel model with a dark handle) beside a pale
 * clay mug filled with ale and a head of foam. The mug is a lathe with a real wall thickness
 * (outside, rim, inside); both handles are half rings standing on the sides.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import Barrel from '@/models/containers/Barrel'

export const meta = {
  name: 'Mug and Tankard',
  category: 'Props',
  tags: ['mug', 'tankard', 'ale', 'beer', 'drink', 'tavern', 'kitchen', 'asset-ideas'],
  description: 'Wooden hooped tankard beside a clay mug of ale with a foam head.',
  reference: null,
  params: {
    mugColor: { type: 'color', default: '#e9e2d4', label: 'Mug' },
    drinkColor: { type: 'color', default: '#d9a03a', label: 'Ale' },
    woodColor: { type: 'color', default: '#9a6540', label: 'Tankard wood' },
    size: { type: 'number', min: 0.1, max: 0.5, step: 0.01, default: 0.2, label: 'Height' },
    filled: { type: 'boolean', default: true, label: 'Filled' },
    tankard: { type: 'boolean', default: true, label: 'Tankard' },
  },
}

const SEG = 10

export default function MugAndTankard({
  mugColor = '#e9e2d4', drinkColor = '#d9a03a', woodColor = '#9a6540', size = 0.2, filled = true, tankard = true, ...props
}) {
  const H = size
  const R = H * 0.38
  const geo = useGeometry(() => {
    // Outside up, over the rim, inside down to the floor.
    const prof = [[0, 0], [R * 0.95, 0], [R, H * 0.08], [R * 1.02, H], [R * 0.86, H], [R * 0.84, H * 0.12], [0, H * 0.12]]
    const mug = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 1e-4), y)), SEG)
    const drink = new THREE.CircleGeometry(R * 0.85, SEG).rotateX(-Math.PI / 2).translate(0, H * 0.82, 0)
    const foam = jitter(new THREE.SphereGeometry(R * 0.86, SEG, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1).translate(0, H * 0.84, 0), H * 0.015, 3)
    const handle = (r, t, y) => new THREE.TorusGeometry(r, t, 4, 8, Math.PI).rotateZ(-Math.PI / 2).translate(0, y, 0)
    const tH = H * 1.25 // the tankard is a little taller
    return {
      mug, drink, foam,
      mugHandle: handle(H * 0.26, H * 0.045, H * 0.52).translate(R * 0.95, 0, 0),
      tankHandle: handle(tH * 0.24, tH * 0.04, tH * 0.5).translate(tH * 0.36 * 1.12 * 0.95, 0, 0),
      tH,
    }
  }, [H, R])

  return (
    <group {...props}>
      <group position={[tankard ? -H * 0.45 : 0, 0, 0]} rotation={[0, Math.PI, 0]}>{/* handle faces away from the tankard */}
        <Part color={mugColor} geometry={geo.mug} material={{ side: THREE.DoubleSide }} />
        <Part color={mugColor} geometry={geo.mugHandle} />
        {filled && <Part color={drinkColor} geometry={geo.drink} />}
        {filled && <Part color="#f6f0e0" geometry={geo.foam} />}
      </group>
      {tankard && (
        <group position={[H * 0.55, 0, -H * 0.2]}>
          <Barrel height={geo.tH} bulge={1.12} woodColor={woodColor} lidColor={woodColor} hoopDepth={0.02} />
          <Part color="#4a4b4f" geometry={geo.tankHandle} />
        </group>
      )}
    </group>
  )
}
