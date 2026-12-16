/**
 * Brown Bear: a heavy faceted bear with a shoulder hump, thick legs, a short muzzle and small
 * round ears. Walking on all fours, or standing upright on its hind legs with the front paws
 * hanging. Body, neck, head and limbs are lofts of rings (src/lib/creature.js), painted per
 * triangle: brown coat, lighter muzzle, dark nose and paws. A cub is a smaller bear with a
 * relatively bigger head.
 *
 * Measured in metres (walking: shoulder about 1.3 m). Every limb starts with a ring deep
 * inside the body (see LESSONS: Horse); paw rings lie flat on y = 0. Faces +Z.
 * Built from the Countryside sheets (sheet 1).
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { tint } from '@/lib/wood'
import { centroid, jitterRings, loftRings, paintedGeometry, skin } from '@/lib/creature'

export const meta = {
  name: 'Brown Bear',
  category: 'Animals',
  tags: ['bear', 'animal', 'wildlife', 'forest', 'countryside'],
  description: 'Heavy faceted brown bear with a shoulder hump, walking or standing upright; adult or cub.',
  reference: '/references/countryside-1.png',
  params: {
    coatColor: { type: 'color', default: '#8a5a40', label: 'Coat' },
    pose: { type: 'select', options: ['walking', 'standing'], default: 'walking', label: 'Pose' },
    cub: { type: 'boolean', default: false, label: 'Cub' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const DARK = '#2b1f1a'
const s = (z, y, a, b, extra) => ({ z, y, a, b, ...extra })
// Head in its own frame, poll to nose along +Z: [dz, dy, a, b].
const HEAD = [[0, 0, 0.14, 0.14], [0.12, 0.0, 0.16, 0.15], [0.24, -0.03, 0.12, 0.1], [0.33, -0.05, 0.08, 0.07], [0.39, -0.06, 0.06, 0.05]]
const POSES = {
  walking: {
    body: [ // rump to chest, hump over the shoulders
      s(-0.76, 0.86, 0.08, 0.08), s(-0.7, 0.87, 0.27, 0.3), s(-0.5, 0.86, 0.33, 0.36), s(-0.2, 0.87, 0.35, 0.39),
      s(0.1, 0.93, 0.36, 0.43), s(0.35, 0.9, 0.32, 0.38), s(0.5, 0.86, 0.24, 0.28), s(0.58, 0.83, 0.1, 0.1),
    ],
    neck: [s(0.42, 0.88, 0.21, 0.25), s(0.62, 0.8, 0.17, 0.19), s(0.76, 0.74, 0.15, 0.16)],
    head: [0.74, 0.78], pitch: 0.25,
    legs: [ // [points [z, y, r], x, dz], last two rings are the paw
      [[[0.4, 0.82, 0.14], [0.42, 0.5, 0.13], [0.44, 0.26, 0.105], [0.46, 0.08, 0.1], [0.49, 0.035, 0.112], [0.5, 0, 0.115]], 0.2, 0.1],
      [[[0.4, 0.82, 0.14], [0.42, 0.5, 0.13], [0.44, 0.26, 0.105], [0.46, 0.08, 0.1], [0.49, 0.035, 0.112], [0.5, 0, 0.115]], -0.2, -0.08],
      [[[-0.5, 0.82, 0.17], [-0.5, 0.55, 0.15], [-0.56, 0.32, 0.105], [-0.5, 0.09, 0.1], [-0.47, 0.035, 0.112], [-0.45, 0, 0.115]], 0.21, -0.08],
      [[[-0.5, 0.82, 0.17], [-0.5, 0.55, 0.15], [-0.56, 0.32, 0.105], [-0.5, 0.09, 0.1], [-0.47, 0.035, 0.112], [-0.45, 0, 0.115]], -0.21, 0.08],
    ],
  },
  standing: {
    body: [ // hips up to the shoulders: the loft runs upwards, so b is the depth along Z
      s(-0.02, 0.56, 0.12, 0.1), s(0.0, 0.64, 0.3, 0.27), s(0.03, 0.86, 0.35, 0.31), s(0.05, 1.1, 0.34, 0.3),
      s(0.04, 1.32, 0.31, 0.27), s(0.03, 1.46, 0.22, 0.2), s(0.02, 1.52, 0.08, 0.08),
    ],
    neck: [s(0.03, 1.36, 0.18, 0.17), s(0.06, 1.52, 0.15, 0.15), s(0.09, 1.6, 0.14, 0.14)],
    head: [0.05, 1.68], pitch: 0.2,
    legs: [
      [[[0.0, 0.78, 0.17], [0.02, 0.55, 0.15], [0.05, 0.32, 0.11], [0.06, 0.1, 0.1], [0.12, 0.035, 0.112], [0.16, 0, 0.115]], 0.18, 0],
      [[[0.0, 0.78, 0.17], [0.02, 0.55, 0.15], [0.05, 0.32, 0.11], [0.06, 0.1, 0.1], [0.12, 0.035, 0.112], [0.16, 0, 0.115]], -0.18, 0],
    ],
    arms: [ // shoulder to paw, hanging forward; paws end in the air
      [[[0.05, 1.36, 0.13], [0.14, 1.18, 0.12], [0.22, 1.0, 0.1], [0.27, 0.86, 0.09], [0.28, 0.78, 0.07]], 0.3],
      [[[0.05, 1.36, 0.13], [0.14, 1.18, 0.12], [0.22, 1.0, 0.1], [0.27, 0.86, 0.09], [0.28, 0.78, 0.07]], -0.3],
    ],
  },
}

function buildBear(coat, pose, seed) {
  const P = POSES[pose] ?? POSES.walking
  const muzzle = tint(coat, 0.1)
  const tris = []
  const add = (list, part, paint) => list.forEach((t) => tris.push({ ...t, part, paint }))
  add(skin(jitterRings(loftRings(P.body, 10), 0.016, seed, true), { tipStart: 0.1, tipEnd: 0.1 }), 'body')
  add(skin(jitterRings(loftRings(P.neck, 8), 0.01, seed + 1, true)), 'neck')
  const [hz, hy] = P.head, c = Math.cos(P.pitch), sn = Math.sin(P.pitch)
  const headSecs = HEAD.map(([dz, dy, a, b]) => ({ z: hz + dz * c + dy * sn, y: hy + dy * c - dz * sn, a, b }))
  const head = jitterRings(loftRings(headSecs, 8), 0.008, seed + 2, true)
  add(skin(head, { tipEnd: 0.2 }), 'head', (t) => (t.i >= HEAD.length - 2 ? (t.cap ? DARK : muzzle) : null))
  P.legs.forEach(([pts, x, dz], n) => {
    const flat = pts.length - 2
    const rings = loftRings(pts.map(([z, y, r], i) => ({ x, z: z + dz, y, a: r, b: r * 1.1, ...(i >= flat ? { up: [0, 1] } : {}) })), 6)
    jitterRings(rings, 0.006, seed + 10 + n, true)
    add(skin(rings, { tipEnd: 0 }), 'leg', (t) => (t.i >= flat - 1 ? DARK : null))
  })
  ;(P.arms ?? []).forEach(([pts, x], n) => {
    const rings = loftRings(pts.map(([z, y, r]) => ({ x, z, y, a: r, b: r * 1.1 })), 6)
    jitterRings(rings, 0.006, seed + 20 + n, true)
    add(skin(rings, { tipEnd: 0.4 }), 'leg', (t) => (t.i >= pts.length - 2 ? DARK : null))
  })
  const geometry = paintedGeometry(tris, (t) => t.paint?.(t) ?? coat, { tone: 0.06, seed })
  // Round ears on the first head ring, eyes on the second.
  const r0 = head[0], q = r0.length / 8
  const ears = [q, 3 * q].map((k) => r0[k].clone().lerp(r0.centre, 0.12))
  const r1 = head[1]
  const eyes = [1, r1.length / 2 - 1].map((k) => r1[k].clone().lerp(head[2][k], 0.5))
  // Lowest point after all limbs, for the cub check.
  const minY = Math.min(...tris.flatMap((t) => t.v.map((v) => v.y)))
  void centroid
  return { geometry, ears, eyes, minY }
}

const earGeo = new THREE.DodecahedronGeometry(0.06, 0).scale(1, 1, 0.6)

export default function Bear({ coatColor = '#8a5a40', pose = 'walking', cub = false, seed = 4, ...props }) {
  const d = useMemo(() => buildBear(coatColor, pose, seed), [coatColor, pose, seed])
  const sc = cub ? 0.5 : 1
  return (
    <group {...props}>
      <group scale={sc}>
        <Part color="#ffffff" geometry={d.geometry} material={{ vertexColors: true }} />
        {d.ears.map((p, i) => <Part key={i} color={tint(coatColor, -0.05)} geometry={earGeo} position={p} />)}
        {d.eyes.map((p, i) => (
          <Part key={`e${i}`} color="#120d0b" position={p}>
            <octahedronGeometry args={[0.018, 0]} />
          </Part>
        ))}
      </group>
    </group>
  )
}
