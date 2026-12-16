/**
 * Boulder Cluster: two to five big blocky boulders huddled together, the largest in the
 * middle, with small chips at their feet. Each boulder is a convex hull over a chamfered,
 * jittered box, turned to a random angle, with its base on y = 0; neighbours overlap a little
 * so they read as one heap. Built from the Countryside sheets (sheet 4, the white boulders;
 * sheet 2, the snow-capped cluster).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { blobPoints, boxPoints, hull } from '@/lib/rock'

const COLOURS = { grey: '#a7a7ac', light: '#d4d4d8', snow: '#eceef2' }

export const meta = {
  name: 'Boulder Cluster',
  category: 'Nature',
  tags: ['rock', 'boulder', 'cluster', 'stones', 'countryside'],
  description: 'Two to five big blocky faceted boulders huddled together with chips at their feet.',
  reference: '/references/countryside-4.png',
  params: {
    colour: { type: 'select', options: ['grey', 'light', 'snow', 'custom'], default: 'snow', label: 'Colour' },
    color: { type: 'color', default: '#eceef2', label: 'Custom colour' },
    count: { type: 'int', min: 2, max: 5, default: 4, label: 'Boulders' },
    size: { type: 'number', min: 0.3, max: 2.5, step: 0.05, default: 0.8, label: 'Size' },
    chips: { type: 'boolean', default: true, label: 'Chips' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function BoulderCluster({
  colour = 'snow', color = '#eceef2', count = 4, size = 0.8, chips = true, seed = 5, ...props
}) {
  const n = Math.max(1, Math.round(count))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const S = size
    const boulders = []
    const spots = []
    const off = rand() * 6.3
    for (let i = 0; i < n; i++) {
      const big = i === 0
      const w = S * (big ? 1 : 0.5 + rand() * 0.3), h = w * (0.6 + rand() * 0.25), d = w * (0.7 + rand() * 0.3)
      const a = off + (i / Math.max(1, n - 1)) * Math.PI * 2
      const dist = big ? 0 : S * (0.62 + rand() * 0.15)
      const cx = Math.cos(a) * dist, cz = Math.sin(a) * dist
      spots.push([cx, cz, w])
      const pts = boxPoints(rand, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { cut: 0.28, jit: 0.08 })
      const rot = new THREE.Matrix4().makeRotationY(rand() * Math.PI)
      const lean = new THREE.Matrix4().makeRotationZ((rand() - 0.5) * 0.25)
      pts.forEach((p) => p.applyMatrix4(lean).applyMatrix4(rot).add(new THREE.Vector3(cx, 0, cz)))
      boulders.push(hull(pts))
    }
    const bits = []
    if (chips) {
      for (let i = 0; i < 4; i++) {
        const [x, z, w] = spots[Math.floor(rand() * spots.length)]
        const a = rand() * Math.PI * 2, r = S * (0.06 + rand() * 0.06)
        const px = x + Math.cos(a) * (w * 0.65 + r), pz = z + Math.sin(a) * (w * 0.65 + r)
        bits.push(hull(blobPoints(rand, [px, r * 0.3, pz], [r, r * 0.7, r], 10, 0.25)))
      }
    }
    return { boulders, bits }
  }, [n, size, chips, seed])

  const rock = colour === 'custom' ? color : COLOURS[colour] ?? COLOURS.snow
  return (
    <group {...props}>
      {geo.boulders.map((g, i) => <Part key={i} color={i % 2 ? tint(rock, -0.035) : rock} geometry={g} />)}
      {geo.bits.map((g, i) => <Part key={`c${i}`} color={tint(rock, -0.02)} geometry={g} />)}
    </group>
  )
}
