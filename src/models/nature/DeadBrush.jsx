/**
 * Dead Brush: a low radial tangle of bare, square-section twigs. About a dozen main branches
 * leave a raised knot in the middle, run down to the ground and out, and fork twice into
 * thinner twigs; a few tips curl upwards. Every twig is one continuous chain of segments
 * that share their joint points, so nothing floats, and anything below the ground is
 * flattened onto it. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Dead Brush',
  category: 'Nature',
  tags: ['brush', 'twigs', 'roots', 'dead', 'branches', 'countryside'],
  description: 'Low radial tangle of bare forked twigs spreading from a raised central knot.',
  reference: '/references/countryside/dead-brush.png',
  params: {
    color: { type: 'color', default: '#8a5a45', label: 'Bark' },
    size: { type: 'number', min: 0.4, max: 2.5, step: 0.05, default: 0.9, label: 'Radius' },
    branches: { type: 'int', min: 5, max: 16, default: 13, label: 'Branches' },
    height: { type: 'number', min: 0.08, max: 0.6, step: 0.01, default: 0.34, label: 'Knot height' },
    seed: { type: 'seed', default: 12, label: 'Seed' },
  },
}

/** Append a four-sided twig segment from a to b (radius ra -> rb) to `out`. */
function segment(out, a, b, ra, rb) {
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = dir.length()
  if (len < 1e-6) return
  dir.divideScalar(len)
  // Run a radius past each joint so bends never open a gap.
  const A = a.clone().addScaledVector(dir, -ra * 0.9)
  const B = b.clone().addScaledVector(dir, rb * 0.9)
  const side = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
  const u = new THREE.Vector3().crossVectors(dir, side).normalize()
  const v = new THREE.Vector3().crossVectors(dir, u)
  const ring = (p, r) => [0, 1, 2, 3].map((k) => {
    const t = (k / 4) * Math.PI * 2 + Math.PI / 4
    return p.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(v, Math.sin(t) * r)
  })
  const P = ring(A, ra), Q = ring(B, rb)
  for (let k = 0; k < 4; k++) {
    const k2 = (k + 1) % 4
    out.push(P[k], P[k2], Q[k], P[k2], Q[k2], Q[k])
  }
  out.push(Q[0], Q[1], Q[2], Q[0], Q[2], Q[3]) // cap the tip
}

/**
 * Grow one twig: `steps` fairly straight segments from `start` along `yaw`, sinking from the
 * knot to the ground over the first part of its length. Side twigs fork off on the way
 * (`depth` levels), and every twig ends in a Y of two short tips, one of which may curl up.
 */
function grow(out, rand, start, yaw, len, r, steps, depth) {
  let p = start.clone()
  let y = yaw
  const seg = len / steps
  const drop = start.y / Math.max(1, steps - 1)
  for (let k = 0; k < steps; k++) {
    y += (rand() - 0.5) * 0.3
    const q = new THREE.Vector3(p.x + Math.cos(y) * seg, Math.max(r, p.y - drop * (0.7 + 0.6 * rand())), p.z + Math.sin(y) * seg)
    const r2 = r * (1 - 0.3 * ((k + 1) / steps))
    segment(out, p, q, r * (1 - 0.3 * (k / steps)), r2)
    if (depth > 0 && k > 0 && k < steps - 1 && rand() < 0.5) {
      const s = rand() < 0.5 ? 1 : -1
      grow(out, rand, q, y + s * (0.5 + 0.3 * rand()), len * (0.4 + 0.15 * rand()), r2 * 0.8, 2, depth - 1)
    }
    p = q
    r = r2
  }
  // Y-shaped end: two short tips; sometimes one lifts off the ground.
  for (const s of [1, -1]) {
    const t = y + s * (0.35 + 0.2 * rand())
    const up = rand() < 0.4 ? seg * (0.4 + 0.6 * rand()) : 0
    segment(out, p, new THREE.Vector3(p.x + Math.cos(t) * seg * 0.6, p.y + up, p.z + Math.sin(t) * seg * 0.6), r, r * 0.8)
  }
}

export default function DeadBrush({ color = '#8a5a45', size = 0.9, branches = 13, height = 0.34, seed = 12, ...props }) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const n = Math.max(3, Math.round(branches))
    const tris = []
    const r0 = 0.032 * Math.sqrt(size / 0.9)
    for (let i = 0; i < n; i++) {
      const yaw = (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.4
      // Each main branch starts on the knot: just off the centre, at the knot's height.
      const start = new THREE.Vector3(Math.cos(yaw + 2) * 0.04, height * (0.7 + 0.3 * rand()), Math.sin(yaw + 2) * 0.04)
      grow(tris, rand, start, yaw, size * (0.75 + 0.3 * rand()), r0 * (0.85 + 0.3 * rand()), 4, 1)
    }
    // Knot: a few thick short pieces twisted across the middle.
    for (let i = 0; i < 4; i++) {
      const a = rand() * Math.PI
      const h = height * (0.6 + 0.4 * rand())
      segment(tris,
        new THREE.Vector3(Math.cos(a) * 0.12, h * 0.6, Math.sin(a) * 0.12),
        new THREE.Vector3(-Math.cos(a) * 0.12, h, -Math.sin(a) * 0.12), r0 * 1.4, r0 * 1.3)
    }
    for (const p of tris) if (p.y < 0) p.y = 0 // flatten onto the ground, never through it
    const g = new THREE.BufferGeometry().setFromPoints(tris)
    g.computeVertexNormals()
    return g
  }, [size, branches, height, seed])

  return (
    <group {...props}>
      <Part color={color} geometry={geo} />
    </group>
  )
}
