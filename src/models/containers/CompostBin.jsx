/**
 * Wooden Bin / Compost Box: an open square bin of horizontal slats with gaps between them,
 * nailed to four round corner posts, heaped with dark compost and a few green scraps. Slats
 * are hand-hewn `board()`s, posts are `roundPost()`s; the heap is a `polarMound()`.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { polarMound, trisGeometry } from '@/lib/rock'
import { board, roundPost, tint } from '@/lib/wood'

export const meta = {
  name: 'Compost Bin',
  category: 'Containers',
  tags: ['bin', 'compost', 'box', 'slats', 'garden', 'farm', 'wood', 'asset-ideas'],
  description: 'Open slatted wooden bin on four round posts, heaped with compost and green scraps.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#9a6c48', label: 'Wood' },
    fillColor: { type: 'color', default: '#5a3e2a', label: 'Compost' },
    size: { type: 'number', min: 0.4, max: 1.6, step: 0.05, default: 0.9, label: 'Width' },
    slats: { type: 'int', min: 2, max: 6, default: 4, label: 'Slats per side' },
    fill: { type: 'boolean', default: true, label: 'Compost' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function CompostBin({
  woodColor = '#9a6c48', fillColor = '#5a3e2a', size = 0.9, slats = 4, fill = true, seed = 3, ...props
}) {
  const W = size, H = W * 0.7
  const pr = W * 0.045 // post radius
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const n = Math.round(slats)
    const sh = (H * 0.86) / (n + (n - 1) * 0.35) // slat height, with gaps of 0.35 slat
    const t = W * 0.03
    const posts = [], boards = []
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const p = roundPost(pr, H, { seed: seed + sx * 3 + sz })
      const at = [sx * (W / 2 - pr), 0, sz * (W / 2 - pr)]
      posts.push(p.body.translate(...at), p.cap.translate(...at))
    }
    for (let side = 0; side < 4; side++) {
      for (let i = 0; i < n; i++) {
        const y = H * 0.06 + sh / 2 + i * sh * 1.35
        const g = board([W - pr * 0.5, sh, t], { seed: seed * 10 + side * n + i, wobble: [0, 0.08, 0] })
        g.translate(0, y, W / 2 + t / 2).rotateY((side * Math.PI) / 2)
        boards.push(g)
      }
    }
    // Compost: a heap just below the rim, with a few flat green scraps on it.
    const R = W / 2 - t
    const heap = polarMound({ rand, seg: 16, fracs: [0.4, 0.75, 1], outline: (a) => R / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))) * 0.98, height: (f) => H * 0.25 * (1 - f * f) + H * 0.55, apex: H * 0.82, jr: 0.04, jy: 0.05 })
    const scraps = []
    for (let i = 0; i < 7; i++) {
      const a = rand() * 6.3, d = range(rand, 0, 0.6) * R
      const x = Math.cos(a) * d, z = Math.sin(a) * d
      const y = H * 0.25 * (1 - (d / R) ** 2) + H * 0.55 + 0.01
      const s = W * 0.06, r = rand() * 6.3
      const V = (u, v) => new THREE.Vector3(x + Math.cos(r) * u - Math.sin(r) * v, y + range(rand, 0, 0.01), z + Math.sin(r) * u + Math.cos(r) * v)
      scraps.push(V(s, 0), V(-s, s * 0.6), V(-s * 0.4, -s * 0.7))
    }
    return { posts: merge(posts), boards: merge(boards), heap, scraps: trisGeometry(scraps) }
  }, [W, H, slats, seed])

  return (
    <group {...props}>
      <Part color={tint(woodColor, -0.06)} geometry={geo.posts} />
      <Part color={woodColor} geometry={geo.boards} />
      {fill && <Part color={fillColor} geometry={geo.heap} />}
      {fill && <Part color="#6aa84a" geometry={geo.scraps} material={{ side: THREE.DoubleSide }} />}
    </group>
  )
}
