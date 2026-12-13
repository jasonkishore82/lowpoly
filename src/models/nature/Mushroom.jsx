import * as THREE from 'three'
import { Part } from '../../lib/materials'
import { jitter, range, seeded, useGeometry } from '../../lib/geometry'

export const meta = {
  name: 'Toadstool',
  category: 'Nature',
  tags: ['mushroom', 'forest', 'fantasy'],
  description: 'Faceted dome cap on a tapered stem, with optional spots.',
  params: {
    capSize: { type: 'number', min: 0.3, max: 1, step: 0.05, default: 0.6, label: 'Cap size' },
    stemHeight: { type: 'number', min: 0.3, max: 1.2, step: 0.05, default: 0.7, label: 'Stem height' },
    spots: { type: 'boolean', default: true, label: 'Spots' },
    capColor: { type: 'color', default: '#d9453b', label: 'Cap' },
    stemColor: { type: 'color', default: '#f1e6cf', label: 'Stem' },
    spotColor: { type: 'color', default: '#fff8ec', label: 'Spots' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function Mushroom({
  capSize = 0.6, stemHeight = 0.7, spots = true,
  capColor = '#d9453b', stemColor = '#f1e6cf', spotColor = '#fff8ec', seed = 5, ...props
}) {
  const capY = stemHeight * 0.92
  const capScaleY = 0.65
  const parts = useGeometry(() => {
    const rand = seeded(seed)
    const cap = jitter(new THREE.SphereGeometry(capSize, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), capSize * 0.06, seed)
    cap.scale(1, capScaleY, 1)
    const gills = new THREE.CylinderGeometry(capSize * 0.98, capSize * 0.98, 0.02, 8)
    const stem = jitter(new THREE.CylinderGeometry(capSize * 0.2, capSize * 0.3, stemHeight, 6, 2), capSize * 0.03, seed + 1)
    const dots = Array.from({ length: 6 }, (_, i) => {
      const theta = range(rand, 0, Math.PI * 2)
      const phi = range(rand, 0.25, 1.15) // from the top
      const r = capSize * range(rand, 0.07, 0.12)
      const position = [
        Math.sin(phi) * Math.cos(theta) * capSize,
        Math.cos(phi) * capSize * capScaleY,
        Math.sin(phi) * Math.sin(theta) * capSize,
      ]
      return { geometry: new THREE.IcosahedronGeometry(r, 0), position, key: i }
    })
    return { cap, gills, stem, dots }
  }, [capSize, stemHeight, seed])

  return (
    <group {...props}>
      <Part color={stemColor} geometry={parts.stem} position={[0, stemHeight / 2, 0]} />
      <group position={[0, capY, 0]}>
        <Part color={capColor} geometry={parts.cap} />
        <Part color={stemColor} geometry={parts.gills} material={{ color: stemColor }} />
        {spots && parts.dots.map((d) => (
          <Part key={d.key} color={spotColor} geometry={d.geometry} position={d.position} scale={[1, 0.5, 1]} />
        ))}
      </group>
    </group>
  )
}
