import * as THREE from 'three'
import { Part } from '../../lib/materials'
import { jitter, range, seeded, useGeometry } from '../../lib/geometry'

export const meta = {
  name: 'Pine Tree',
  category: 'Nature',
  tags: ['tree', 'forest', 'conifer'],
  description: 'Stacked faceted cones on a tapered trunk.',
  params: {
    height: { type: 'number', min: 1.2, max: 4, step: 0.1, default: 2.4, label: 'Height' },
    tiers: { type: 'int', min: 2, max: 6, default: 3, label: 'Tiers' },
    leafColor: { type: 'color', default: '#3f8f4f', label: 'Foliage' },
    trunkColor: { type: 'color', default: '#7a4b2a', label: 'Trunk' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

export default function PineTree({
  height = 2.4, tiers = 3, leafColor = '#3f8f4f', trunkColor = '#7a4b2a', seed = 7, ...props
}) {
  const trunkH = height * 0.22
  const parts = useGeometry(() => {
    const rand = seeded(seed)
    const foliageH = height - trunkH * 0.7
    const tierH = (foliageH / tiers) * 1.7
    const maxR = height * 0.32
    const step = tiers > 1 ? (foliageH - tierH) / (tiers - 1) : 0
    const cones = Array.from({ length: tiers }, (_, i) => {
      const r = maxR * (1 - (i / tiers) * 0.6)
      const geometry = jitter(new THREE.ConeGeometry(r, tierH, 7, 1), r * 0.12, seed + i * 31)
      return { geometry, y: trunkH * 0.7 + i * step + tierH / 2, rot: range(rand, 0, Math.PI) }
    })
    const trunk = new THREE.CylinderGeometry(height * 0.035, height * 0.055, trunkH, 6)
    return { cones, trunk }
  }, [height, tiers, seed, trunkH])

  return (
    <group {...props}>
      <Part color={trunkColor} geometry={parts.trunk} position={[0, trunkH / 2, 0]} />
      {parts.cones.map((c, i) => (
        <Part key={i} color={leafColor} geometry={c.geometry} position={[0, c.y, 0]} rotation={[0, c.rot, 0]} />
      ))}
    </group>
  )
}
