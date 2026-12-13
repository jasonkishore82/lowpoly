import * as THREE from 'three'
import { Part } from '../../lib/materials'
import { jitter, range, seeded, useGeometry } from '../../lib/geometry'

export const meta = {
  name: 'Boulder',
  category: 'Nature',
  tags: ['rock', 'stone', 'terrain'],
  description: 'A jittered icosahedron boulder with optional pebbles.',
  params: {
    size: { type: 'number', min: 0.4, max: 2, step: 0.05, default: 1, label: 'Size' },
    roughness: { type: 'number', min: 0, max: 0.4, step: 0.01, default: 0.18, label: 'Roughness' },
    detail: { type: 'int', min: 0, max: 2, default: 1, label: 'Detail' },
    pebbles: { type: 'boolean', default: true, label: 'Pebbles' },
    color: { type: 'color', default: '#8a8f99', label: 'Stone' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function Rock({
  size = 1, roughness = 0.18, detail = 1, pebbles = true, color = '#8a8f99', seed = 3, ...props
}) {
  const parts = useGeometry(() => {
    const rand = seeded(seed)
    const main = jitter(new THREE.IcosahedronGeometry(size, detail), size * roughness, seed)
    main.scale(1, 0.68, 0.9)
    const small = Array.from({ length: 3 }, (_, i) => {
      const r = size * range(rand, 0.15, 0.28)
      const a = range(rand, 0, Math.PI * 2)
      const geometry = jitter(new THREE.IcosahedronGeometry(r, 0), r * 0.25, seed + 17 * (i + 1))
      geometry.scale(1, 0.7, 1)
      return { geometry, position: [Math.cos(a) * size * 1.15, r * 0.5, Math.sin(a) * size * 1.15] }
    })
    return { main, small }
  }, [size, roughness, detail, seed])

  return (
    <group {...props}>
      <Part color={color} geometry={parts.main} position={[0, size * 0.5, 0]} />
      {pebbles && parts.small.map((p, i) => (
        <Part key={i} color={color} geometry={p.geometry} position={p.position} />
      ))}
    </group>
  )
}
