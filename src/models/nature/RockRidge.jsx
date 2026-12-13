/**
 * Rock Ridge: one continuous faceted rock mass, long along X, whose crest rises into a row of
 * two to four jagged peaks (the middle one tallest) over low shoulders at the ends. It is a
 * single surface over a rounded footprint: height is the highest of a low base mound and one
 * cone per peak, so the side profile is a broad triangle as in the turnaround. Grid columns
 * are placed on every apex and valley so the peaks stay sharp; interior points are jittered
 * and the diagonals alternate at random for irregular facets. The rim sits flat on y = 0.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Rock Ridge',
  category: 'Nature',
  tags: ['rock', 'ridge', 'mountain', 'terrain', 'countryside'],
  description: 'Wide faceted rock mound with a row of jagged peaks.',
  reference: '/references/countryside/rock-ridge.png',
  params: {
    rockColor: { type: 'color', default: '#a8a8a8', label: 'Rock' },
    peaks: { type: 'int', min: 2, max: 4, step: 1, default: 3, label: 'Peaks' },
    width: { type: 'number', min: 2, max: 6, step: 0.1, default: 3.6, label: 'Width' },
    height: { type: 'number', min: 0.8, max: 3, step: 0.1, default: 1.55, label: 'Height' },
    depth: { type: 'number', min: 1, max: 4, step: 0.1, default: 2.1, label: 'Depth' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const ROWS = [-1, -0.74, -0.48, -0.22, 0, 0.24, 0.5, 0.76, 1]

function ridgeGeometry(peaks, W, H, D, seed) {
  const rand = seeded(seed * 13 + peaks)
  // Peaks along the crest: evenly spread, nudged, the middle one tallest.
  const span = 0.2 * peaks - 0.15 // half-spread of the peak row in u (3 peaks: +-0.45)
  const step = (2 * span) / Math.max(1, peaks - 1)
  const list = Array.from({ length: peaks }, (_, k) => {
    const f = peaks === 1 ? 0 : k / (peaks - 1) - 0.5
    const mid = 1 - Math.abs(f) * 2 // 1 in the middle, 0 at the ends
    return {
      u: f * 2 * span + (rand() - 0.5) * 0.08,
      h: H * (0.84 + 0.16 * mid + (rand() - 0.5) * 0.08) * (peaks === 2 && k === 0 ? 0.88 : 1),
      r: 1.75 * step, // cone radius in u: valleys at ~70% of the peaks, shoulders at ~35%
    }
  })
  list.forEach((p) => { p.h = Math.min(p.h, H) })
  // Columns: ends, shoulders, every apex, its flanks and the valleys between apexes.
  const cols = new Set([-1, -0.86, -0.66, 0.66, 0.86, 1])
  list.forEach((p, k) => {
    cols.add(p.u); cols.add(p.u - 0.15); cols.add(p.u + 0.15)
    if (k) cols.add((p.u + list[k - 1].u) / 2)
  })
  const us = [...cols].filter((u) => u >= -1 && u <= 1).sort((a, b) => a - b)
    .filter((u, i, a) => i === 0 || u - a[i - 1] > 0.05)

  const height = (u, v) => {
    const base = 0.36 * H * Math.max(0, 1 - Math.abs(u) ** 2.2) * Math.max(0, 1 - v * v)
    let h = base
    for (const p of list) {
      const d = Math.hypot((u - p.u) / p.r, v)
      h = Math.max(h, p.h * (1 - d))
    }
    return h
  }

  const nx = us.length, nz = ROWS.length
  const pos = []
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const u = us[i], v = ROWS[j]
      const rim = i === 0 || i === nx - 1 || j === 0 || j === nz - 1
      const halfD = (D / 2) * Math.max(0.3, (1 - Math.abs(u) ** 3) ** (1 / 3)) // rounded ends
      let x = (u * W) / 2, z = v * halfD
      let y = rim ? 0 : height(u, v)
      const jx = (rand() - 0.5) * W * 0.03, jz = (rand() - 0.5) * D * 0.05, jy = (rand() - 0.5) * H * 0.07
      if (rim) { x += jx * 0.5; z += jz * 0.5 } else { x += jx; z += jz; y = Math.max(0.02, y + jy) }
      pos.push(x, y, z)
    }
  }
  const idx = []
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1
      if (rand() < 0.5) idx.push(a, c, b, b, c, d)
      else idx.push(a, c, d, a, d, b)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  const flat = g.toNonIndexed()
  flat.computeVertexNormals()
  g.dispose()
  return flat
}

export default function RockRidge({ rockColor = '#a8a8a8', peaks = 3, width = 3.6, height = 1.55, depth = 2.1, seed = 2, ...props }) {
  const geo = useGeometry(() => ridgeGeometry(Math.round(peaks), width, height, depth, seed), [peaks, width, height, depth, seed])
  return (
    <group {...props}>
      <Part color={rockColor} geometry={geo} />
    </group>
  )
}
