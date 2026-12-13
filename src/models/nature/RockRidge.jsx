/**
 * Rock Ridge: a wide faceted mound with two to four jagged peaks in a row (along X).
 * Each peak is a jittered 7-sided lathe whose base ring stays flat on the ground.
 * Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Rock Ridge',
  category: 'Nature',
  tags: ['rock', 'ridge', 'mountain', 'terrain', 'countryside'],
  description: 'Wide faceted rock mound with a row of jagged peaks.',
  reference: '/references/countryside/rock-ridge.png',
  params: {
    rockColor: { type: 'color', default: '#a3a3a3', label: 'Rock' },
    peaks: { type: 'int', min: 2, max: 4, step: 1, default: 3, label: 'Peaks' },
    width: { type: 'number', min: 2, max: 6, step: 0.1, default: 3.6, label: 'Width' },
    height: { type: 'number', min: 0.8, max: 3, step: 0.1, default: 1.6, label: 'Height' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const PROFILE = [[1, 0], [0.9, 0.2], [0.68, 0.45], [0.42, 0.7], [0.18, 0.9], [0, 1]]
const SEG = 7

function peakGeometry(r, h, depth, spin, jit, seed) {
  const g = new THREE.LatheGeometry(PROFILE.map(([pr, py]) => new THREE.Vector2(pr * r, py * h)), SEG)
  g.rotateY(spin)
  g.scale(1, 1, depth)
  const base = []
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) base.push(p.getY(i) < 1e-5)
  jitter(g, jit, seed, [1, 0.7, 1])
  base.forEach((b, i) => b && p.setY(i, 0))
  p.needsUpdate = true
  g.computeVertexNormals()
  return g
}

export default function RockRidge({ rockColor = '#a3a3a3', peaks = 3, width = 3.6, height = 1.6, seed = 2, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed * 13 + peaks)
    const parts = []
    const spacing = width / peaks
    for (let i = 0; i < peaks; i++) {
      const mid = 1 - Math.abs(i - (peaks - 1) / 2) / peaks // taller toward the middle
      const h = height * (0.72 + 0.28 * mid) * (0.95 + rand() * 0.1)
      const r = spacing * 0.68
      parts.push({
        g: peakGeometry(r, h, 0.62, rand() * Math.PI, r * 0.12, seed * 7 + i),
        x: (i - (peaks - 1) / 2) * spacing + (rand() - 0.5) * spacing * 0.15,
        z: (rand() - 0.5) * 0.25,
      })
    }
    // A low plinth under the peaks ties them into one mass.
    const plinth = peakGeometry(width * 0.5, height * 0.3, 0.55, 0.2, width * 0.03, seed * 3)
    plinth.scale(1.08, 1, 1.25)
    return { parts, plinth }
  }, [peaks, width, height, seed])

  return (
    <group {...props}>
      <Part color={rockColor} geometry={geo.plinth} />
      {geo.parts.map((p, i) => <Part key={i} color={rockColor} geometry={p.g} position={[p.x, 0, p.z]} />)}
    </group>
  )
}
