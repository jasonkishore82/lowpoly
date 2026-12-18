/**
 * Archway (stone): two piers of stone blocks laid in courses (boxes with their corners nudged,
 * as in Stone Wall Ruin), a round arch of wedge-shaped voussoirs springing from them, and a
 * keystone that stands a little proud at the crown.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import { clampGround, hull } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Archway (stone)',
  category: 'Structures',
  tags: ['arch', 'archway', 'gate', 'ruin', 'stone', 'entrance', 'castle', 'asset-ideas'],
  description: 'Round stone arch of wedge blocks and a keystone on two piers of coursed blocks.',
  reference: null,
  params: {
    color: { type: 'color', default: '#c7c3b8', label: 'Stone' },
    width: { type: 'number', min: 0.8, max: 3, step: 0.05, default: 1.4, label: 'Opening width' },
    height: { type: 'number', min: 1, max: 3, step: 0.05, default: 1.6, label: 'Pier height' },
    depth: { type: 'number', min: 0.25, max: 0.8, step: 0.05, default: 0.45, label: 'Depth' },
    voussoirs: { type: 'int', min: 5, max: 13, default: 9, label: 'Arch stones' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const PIER = 0.42 // pier width
const GAP = 0.008

export default function StoneArchway({
  color = '#c7c3b8', width = 1.4, height = 1.6, depth = 0.45, voussoirs = 9, seed = 4, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const blocks = []
    // Piers: courses of one or two blocks, alternating so the joints break.
    const courses = Math.max(3, Math.round(height / 0.28))
    const ch = height / courses
    for (const s of [-1, 1]) {
      const x0 = s * (width / 2 + PIER / 2)
      for (let c = 0; c < courses; c++) {
        const split = c % 2 ? [0.5] : [0.35]
        const edges = [-PIER / 2, ...split.map((f) => -PIER / 2 + f * PIER), PIER / 2]
        for (let k = 0; k < edges.length - 1; k++) {
          const w = edges[k + 1] - edges[k] - GAP
          const g = jitter(new THREE.BoxGeometry(w, ch - GAP, depth), 0.008, seed * 31 + c * 5 + k + (s > 0 ? 100 : 0))
            .translate(x0 + (edges[k] + edges[k + 1]) / 2, c * ch + ch / 2, 0)
          blocks.push({ g: c === 0 ? clampGround(g) : g, shade: range(rand, -0.05, 0.05) })
        }
      }
    }
    // Arch: wedges between an inner and outer half circle, from pier top to pier top.
    const ri = width / 2, ro = width / 2 + PIER * 0.9
    const n = Math.round(voussoirs) | 1
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI - (i / n) * Math.PI - (i ? 0.004 : 0), a1 = Math.PI - ((i + 1) / n) * Math.PI + (i < n - 1 ? 0.004 : 0)
      const key = i === (n - 1) / 2
      const out = key ? ro + PIER * 0.12 : ro
      const pts = []
      for (const a of [a0, a1]) for (const r of [ri, out]) for (const z of [-depth / 2, depth / 2]) {
        pts.push(new THREE.Vector3(Math.cos(a) * r, height + Math.sin(a) * r, z * (key ? 1.08 : 1)))
      }
      blocks.push({ g: hull(pts, { ground: false }), shade: key ? 0.04 : range(rand, -0.05, 0.05) })
    }
    return blocks
  }, [width, height, depth, voussoirs, seed])

  return (
    <group {...props}>
      {geo.map((b, i) => <Part key={i} color={tint(color, b.shade)} geometry={b.g} />)}
    </group>
  )
}
