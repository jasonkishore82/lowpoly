/**
 * Stone Wall Ruin: a low wall of pale stone bricks laid in running bond, with a broken,
 * stepped top: each course is shorter than the one below and set in from one or both ends.
 * Bricks are boxes with their corners nudged, each a slightly different shade. Built from the
 * Countryside sheets (sheet 5, the pale brick walls).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { jitter } from '@/lib/geometry'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Stone Wall Ruin',
  category: 'Structures',
  tags: ['wall', 'ruin', 'bricks', 'stone', 'countryside'],
  description: 'Low ruined wall of pale bricks in running bond with a stepped broken top.',
  reference: '/references/countryside-5.png',
  params: {
    color: { type: 'color', default: '#d8d8dd', label: 'Stone' },
    length: { type: 'number', min: 0.6, max: 3, step: 0.05, default: 1.4, label: 'Length' },
    rows: { type: 'int', min: 1, max: 5, default: 3, label: 'Courses' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

const BH = 0.12, BD = 0.2 // brick height and depth

export default function StoneWall({ color = '#d8d8dd', length = 1.4, rows = 3, seed = 7, ...props }) {
  const n = Math.max(1, Math.round(rows))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const shades = [[], [], []]
    let x0 = -length / 2, x1 = length / 2
    for (let r = 0; r < n; r++) {
      const bl = 0.3 // nominal brick length
      const start = x0 + (r % 2 ? bl / 2 : 0)
      const y = r * BH
      const bricks = []
      if (r % 2 && start > x0 + 0.05) bricks.push([x0, start]) // half brick at the start
      for (let x = start; x < x1 - 0.06; x += bl) bricks.push([x, Math.min(x1, x + bl)])
      for (const [a, b] of bricks) {
        const w = b - a - 0.012
        const g = new THREE.BoxGeometry(w, BH - 0.012, BD * (0.92 + rand() * 0.1), 1, 1, 1)
        jitter(g, 0.012, Math.floor(rand() * 1e6), [1, r === 0 ? 0 : 0.6, 1])
        g.translate((a + b) / 2, y + BH / 2, (rand() - 0.5) * 0.02)
        shades[Math.floor(rand() * 3)].push(g)
      }
      // Break the top: the next course loses some length at one or both ends.
      x0 += rand() < 0.6 ? bl * (0.3 + rand() * 0.5) : 0
      x1 -= rand() < 0.7 ? bl * (0.25 + rand() * 0.55) : 0
      if (x1 - x0 < bl * 0.9) break
    }
    return shades
  }, [length, n, seed])

  const cols = [color, tint(color, -0.04), tint(color, 0.025)]
  return (
    <group {...props}>
      {geo.map((list, s) => list.map((g, i) => <Part key={`${s}-${i}`} color={cols[s]} geometry={g} />))}
    </group>
  )
}
