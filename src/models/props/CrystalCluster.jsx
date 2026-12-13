import * as THREE from 'three'
import { Part } from '../../lib/materials'
import { jitter, range, seeded, useGeometry } from '../../lib/geometry'

export const meta = {
  name: 'Crystal Cluster',
  category: 'Props',
  tags: ['gem', 'magic', 'cave'],
  description: 'Elongated octahedron shards fanning out from a rocky base.',
  params: {
    count: { type: 'int', min: 3, max: 12, default: 7, label: 'Shards' },
    height: { type: 'number', min: 0.6, max: 2.5, step: 0.05, default: 1.4, label: 'Height' },
    glow: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.35, label: 'Glow' },
    crystalColor: { type: 'color', default: '#8f6cff', label: 'Crystal' },
    baseColor: { type: 'color', default: '#4b4f5c', label: 'Base' },
    seed: { type: 'seed', default: 11, label: 'Seed' },
  },
}

export default function CrystalCluster({
  count = 7, height = 1.4, glow = 0.35, crystalColor = '#8f6cff', baseColor = '#4b4f5c', seed = 11, ...props
}) {
  const parts = useGeometry(() => {
    const rand = seeded(seed)
    const base = jitter(new THREE.IcosahedronGeometry(0.55, 0), 0.08, seed)
    base.scale(1.2, 0.45, 1.2)
    const shards = Array.from({ length: count }, (_, i) => {
      const main = i === 0
      const h = height * (main ? 1 : range(rand, 0.35, 0.75))
      const r = h * 0.16
      const g = new THREE.OctahedronGeometry(1, 0)
      g.scale(r, h / 2, r)
      g.translate(0, h / 2, 0) // pivot at the bottom tip
      const a = range(rand, 0, Math.PI * 2)
      const tilt = main ? 0.05 : range(rand, 0.25, 0.7)
      const d = main ? 0 : range(rand, 0.15, 0.4)
      return {
        geometry: g,
        position: [Math.cos(a) * d, 0.1, Math.sin(a) * d],
        rotation: [Math.sin(a) * tilt, range(rand, 0, Math.PI), -Math.cos(a) * tilt],
      }
    })
    return { base, shards }
  }, [count, height, seed])

  return (
    <group {...props}>
      <Part color={baseColor} geometry={parts.base} position={[0, 0.2, 0]} />
      {parts.shards.map((s, i) => (
        <Part
          key={i}
          color={crystalColor}
          geometry={s.geometry}
          position={s.position}
          rotation={s.rotation}
          material={{ emissive: crystalColor, emissiveIntensity: glow, roughness: 0.3, metalness: 0.1 }}
        />
      ))}
    </group>
  )
}
