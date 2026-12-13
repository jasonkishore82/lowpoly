import * as THREE from 'three'
import { Part } from '../../lib/materials'
import { useGeometry } from '../../lib/geometry'

export const meta = {
  name: 'Cottage',
  category: 'Buildings',
  tags: ['house', 'village', 'home'],
  description: 'Gable-roofed cottage with door, windows and chimney.',
  params: {
    width: { type: 'number', min: 1.2, max: 2.6, step: 0.05, default: 1.6, label: 'Width' },
    roofHeight: { type: 'number', min: 0.4, max: 1.2, step: 0.05, default: 0.75, label: 'Roof height' },
    chimney: { type: 'boolean', default: true, label: 'Chimney' },
    wallColor: { type: 'color', default: '#efe0c4', label: 'Walls' },
    roofColor: { type: 'color', default: '#b5483a', label: 'Roof' },
    trimColor: { type: 'color', default: '#5a3d2b', label: 'Door & trim' },
    windowColor: { type: 'color', default: '#9fd3e8', label: 'Windows' },
  },
}

const DEPTH = 1.2
const WALL_H = 1
const BASE_H = 0.12
const OVERHANG = 0.15

export default function Cottage({
  width = 1.6, roofHeight = 0.75, chimney = true,
  wallColor = '#efe0c4', roofColor = '#b5483a', trimColor = '#5a3d2b', windowColor = '#9fd3e8', ...props
}) {
  const roof = useGeometry(() => {
    const hw = width / 2 + OVERHANG
    const shape = new THREE.Shape([
      new THREE.Vector2(-hw, 0), new THREE.Vector2(hw, 0), new THREE.Vector2(0, roofHeight),
    ])
    const g = new THREE.ExtrudeGeometry(shape, { depth: DEPTH + OVERHANG * 2, bevelEnabled: false })
    g.translate(0, 0, -(DEPTH / 2 + OVERHANG))
    return g
  }, [width, roofHeight])

  const top = BASE_H + WALL_H
  const front = DEPTH / 2 + 0.02
  const chimneyX = width * 0.25
  const roofAtChimney = roofHeight * (1 - chimneyX / (width / 2 + OVERHANG))

  return (
    <group {...props}>
      <Part color={trimColor} position={[0, BASE_H / 2, 0]}>
        <boxGeometry args={[width + 0.12, BASE_H, DEPTH + 0.12]} />
      </Part>
      <Part color={wallColor} position={[0, BASE_H + WALL_H / 2, 0]}>
        <boxGeometry args={[width, WALL_H, DEPTH]} />
      </Part>
      <Part color={roofColor} geometry={roof} position={[0, top, 0]} />
      <Part color={trimColor} position={[width * 0.18, BASE_H + 0.3, front]}>
        <boxGeometry args={[0.3, 0.6, 0.05]} />
      </Part>
      {(width > 1.9 ? [-width * 0.25, width * 0.38] : [-width * 0.25]).map((x) => (
        <Part key={x} color={windowColor} position={[x, BASE_H + 0.6, front]}>
          <boxGeometry args={[0.28, 0.28, 0.04]} />
        </Part>
      ))}
      <Part color={windowColor} position={[0, BASE_H + 0.55, -front]}>
        <boxGeometry args={[0.32, 0.32, 0.04]} />
      </Part>
      {chimney && (
        <Part color={trimColor} position={[chimneyX, top + roofAtChimney / 2 + 0.25, -DEPTH * 0.18]}>
          <boxGeometry args={[0.18, roofAtChimney + 0.5, 0.18]} />
        </Part>
      )}
    </group>
  )
}
