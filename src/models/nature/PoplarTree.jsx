/**
 * Poplar Tree: one tall, narrow faceted column of foliage that bulges a little in the middle
 * and comes to a point, on a short trunk. The column is a convex hull over jittered rings, so
 * it is faceted all over with no seams. Built from the Countryside sheets (sheet 2, far left).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { hull } from '@/lib/rock'

export const meta = {
  name: 'Poplar Tree',
  category: 'Nature',
  tags: ['tree', 'poplar', 'cypress', 'forest', 'countryside'],
  description: 'Tall narrow faceted foliage column, bulging slightly in the middle, on a short trunk.',
  reference: '/references/countryside-2.png',
  params: {
    color: { type: 'color', default: '#b5c43a', label: 'Foliage' },
    trunkColor: { type: 'color', default: '#8a5a3c', label: 'Trunk' },
    height: { type: 'number', min: 1.5, max: 6, step: 0.05, default: 3.2, label: 'Height' },
    width: { type: 'number', min: 0.1, max: 0.25, step: 0.005, default: 0.15, label: 'Width' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

export default function PoplarTree({
  color = '#b5c43a', trunkColor = '#8a5a3c', height = 3.2, width = 0.15, seed = 4, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height, trunkH = H * 0.1, R = H * width
    const pts = []
    const rings = 7
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1) // 0 at the foliage base, 1 near the top
      const y = trunkH + (H - trunkH) * (0.02 + t * 0.86)
      const r = R * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.12))) * (1 - t * 0.55)
      const k = 7, off = rand() * 6.3
      for (let j = 0; j < k; j++) {
        const a = off + (j / k) * Math.PI * 2
        const rr = r * (0.85 + rand() * 0.3)
        pts.push(new THREE.Vector3(Math.cos(a) * rr, y + (rand() - 0.5) * H * 0.03, Math.sin(a) * rr))
      }
    }
    pts.push(new THREE.Vector3((rand() - 0.5) * R * 0.2, H, (rand() - 0.5) * R * 0.2)) // the point
    const crown = hull(pts)
    const trunk = new THREE.CylinderGeometry(H * 0.022, H * 0.028, trunkH * 2, 6).translate(0, trunkH, 0)
    return { crown, trunk }
  }, [height, width, seed])

  return (
    <group {...props}>
      <Part color={trunkColor} geometry={geo.trunk} />
      <Part color={color} geometry={geo.crown} />
    </group>
  )
}
