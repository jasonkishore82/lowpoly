/**
 * Storage Pot: a wide squat twelve-sided clay pot with a stepped foot, a belly that is
 * widest at mid height, a short neck and a flat flared rim, filled to a faceted dome.
 * Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Storage Pot',
  category: 'Containers',
  tags: ['pot', 'clay', 'grain', 'storage', 'medieval-market'],
  description: 'Squat twelve-sided clay pot with a flared rim, heaped with grain, herbs or coal.',
  reference: '/references/medieval-market/storage-pot.png',
  params: {
    clayColor: { type: 'color', default: '#865540', label: 'Clay' },
    contents: { type: 'select', options: ['grain', 'herbs', 'coal', 'empty'], default: 'grain', label: 'Contents' },
    grainColor: { type: 'color', default: '#eadfb8', label: 'Grain' },
    height: { type: 'number', min: 0.3, max: 1, step: 0.05, default: 0.55, label: 'Height' },
    heap: { type: 'number', min: 0, max: 0.35, step: 0.01, default: 0.19, label: 'Heap height' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const SEG = 12
// Profile as [radius factor, height factor] read off the front view (radius 1 = belly).
// Outside: foot, belly, shoulder, neck, rim; then the inner wall back down to a floor.
const PROFILE = [
  [0, 0], [0.69, 0], [0.7, 0.06], [0.66, 0.11], [0.6, 0.125], [0.86, 0.28], [1, 0.5],
  [0.94, 0.66], [0.72, 0.84], [0.7, 0.87], [0.86, 0.875], [0.87, 0.99], [0.85, 1],
  [0.72, 1], [0.68, 0.97], [0.66, 0.88], [0.62, 0.6], [0.5, 0.16], [0, 0.16],
]
const FILL = { grain: null, herbs: '#7c9a4a', coal: '#3a3a3c' }

export default function StoragePot({
  clayColor = '#865540', contents = 'grain', grainColor = '#eadfb8', height = 0.55,
  heap = 0.19, seed = 2, ...props
}) {
  const H = height
  const R = H * 0.64 // belly radius: the pot is about 1.27 times as wide as tall

  const geo = useGeometry(() => {
    const pot = new THREE.LatheGeometry(PROFILE.map(([r, f]) => new THREE.Vector2(r * R, f * H)), SEG)
    // Heap: a low dome seated just inside the rim, its edge tucked under the rim lip.
    const dome = [[0.7, 0.93], [0.64, 0.98], [0.52, 1 + heap * 0.5], [0.3, 1 + heap * 0.88], [0, 1 + heap]]
    const fill = jitter(
      new THREE.LatheGeometry(dome.map(([r, f]) => new THREE.Vector2(r * R, f * H)), SEG),
      H * 0.012, seed, [1, 0.6, 1])
    return { pot, fill }
  }, [H, R, heap, seed])

  return (
    <group {...props}>
      <Part color={clayColor} geometry={geo.pot} material={{ side: THREE.DoubleSide }} />
      {contents !== 'empty' && (
        <Part color={FILL[contents] ?? grainColor} geometry={geo.fill} />
      )}
    </group>
  )
}
