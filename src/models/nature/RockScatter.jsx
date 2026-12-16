/**
 * Rock Scatter: three to seven small faceted pebbles lying in a loose group, grey or snow
 * white, with optional grass tufts between them. Pebbles are low convex hulls with flat bases
 * on y = 0, placed so they do not overlap. Built from the Countryside sheets (sheets 4, 5).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { blobPoints, hull } from '@/lib/rock'
import GrassTuft from '@/models/nature/GrassTuft'

const COLOURS = { grey: '#a7a7ac', snow: '#eceef2' }

export const meta = {
  name: 'Rock Scatter',
  category: 'Nature',
  tags: ['rock', 'pebbles', 'stones', 'scatter', 'ground', 'countryside'],
  description: 'Loose group of small faceted pebbles, grey or snow white, with optional grass tufts.',
  reference: '/references/countryside-4.png',
  params: {
    colour: { type: 'select', options: ['grey', 'snow', 'custom'], default: 'grey', label: 'Colour' },
    color: { type: 'color', default: '#a7a7ac', label: 'Custom colour' },
    count: { type: 'int', min: 3, max: 7, default: 5, label: 'Pebbles' },
    size: { type: 'number', min: 0.1, max: 0.6, step: 0.01, default: 0.22, label: 'Pebble size' },
    grass: { type: 'boolean', default: false, label: 'Grass tufts' },
    seed: { type: 'seed', default: 8, label: 'Seed' },
  },
}

export default function RockScatter({
  colour = 'grey', color = '#a7a7ac', count = 5, size = 0.22, grass = false, seed = 8, ...props
}) {
  const n = Math.max(1, Math.round(count))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const placed = []
    const stones = []
    for (let i = 0; i < n; i++) {
      const r = size * (i === 0 ? 1 : 0.45 + rand() * 0.5)
      let x = 0, z = 0
      for (let t = 0; t < 40; t++) { // find a spot that clears the stones already down
        const a = rand() * Math.PI * 2, d = i === 0 ? 0 : size * (0.9 + rand() * 1.6)
        x = Math.cos(a) * d; z = Math.sin(a) * d
        if (placed.every(([px, pz, pr]) => Math.hypot(px - x, pz - z) > (pr + r) * 1.05)) break
      }
      placed.push([x, z, r])
      const h = r * (0.6 + rand() * 0.25)
      stones.push(hull(blobPoints(rand, [x, h * 0.35, z], [r, h, r * (0.75 + rand() * 0.3)], 14, 0.2)))
    }
    // Tuft spots: beside the two largest stones.
    const tufts = placed.slice(0, 2).map(([x, z, r], i) => {
      const a = rand() * Math.PI * 2
      return [x + Math.cos(a) * r * 1.05, 0, z + Math.sin(a) * r * 1.05, i]
    })
    return { stones, tufts }
  }, [n, size, seed])

  const rock = colour === 'custom' ? color : COLOURS[colour] ?? COLOURS.grey
  return (
    <group {...props}>
      {geo.stones.map((g, i) => <Part key={i} color={i % 2 ? tint(rock, -0.04) : rock} geometry={g} />)}
      {grass && geo.tufts.map(([x, y, z, i]) => (
        <GrassTuft key={`g${i}`} position={[x, y, z]} height={size * 1.3} blades={8} seed={seed + i} />
      ))}
    </group>
  )
}
