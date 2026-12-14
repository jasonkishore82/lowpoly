/**
 * Sparkle: a glowing four-pointed star, as scattered round the floating observatory. A flat
 * star outline with a raised centre on both faces, so it catches light from any side.
 * Built from the floating-observatory sheet.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Sparkle',
  category: 'Props',
  tags: ['sparkle', 'star', 'glow', 'magic', 'night', 'floating-observatory'],
  description: 'Glowing four-pointed star sparkle with long thin points.',
  reference: '/references/floating-observatory.png',
  params: {
    color: { type: 'color', default: '#f6e37a', label: 'Colour' },
    size: { type: 'number', min: 0.05, max: 1.5, step: 0.01, default: 0.3, label: 'Size' },
    pinch: { type: 'number', min: 0.08, max: 0.5, step: 0.01, default: 0.16, label: 'Point width' },
    glow: { type: 'number', min: 0, max: 3, step: 0.05, default: 1.2, label: 'Glow' },
  },
}

export default function Sparkle({ color = '#f6e37a', size = 0.3, pinch = 0.16, glow = 1.2, ...props }) {
  const geo = useGeometry(() => {
    // Outline: 4 long points (on the axes) and 4 inner corners between them.
    const ring = []
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 2
      const r = i % 2 ? size * pinch : size
      ring.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0))
    }
    const front = new THREE.Vector3(0, 0, size * 0.12)
    const back = new THREE.Vector3(0, 0, -size * 0.12)
    const tris = []
    for (let i = 0; i < 8; i++) {
      const a = ring[i], b = ring[(i + 1) % 8]
      tris.push(front, a, b, back, b, a)
    }
    const g = new THREE.BufferGeometry().setFromPoints(tris)
    g.computeVertexNormals()
    return g
  }, [size, pinch])

  return (
    <group {...props}>
      {/* The lower point touches y = 0. */}
      <Part color={color} geometry={geo} position={[0, size, 0]} material={{ emissive: color, emissiveIntensity: glow }} />
    </group>
  )
}
