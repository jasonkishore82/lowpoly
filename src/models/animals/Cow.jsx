/**
 * Cow: a boxy faceted cow with short legs, a deep body, small horns and ears, an udder and a
 * long tail with a tuft; black-and-white or brown-and-white patches. Body, neck, head, legs and
 * tail are lofts of rings (src/lib/creature.js); the body rings are squared off for the boxy
 * look. Patches come from a smooth 3D pattern over the triangle centroids, so they lie across
 * body, neck and head as one coat. Standing, or grazing with the head down.
 *
 * Measured in metres (back 1.35 m). Every limb starts with a ring deep inside the body, so no
 * joint shows a seam (see LESSONS: Horse); hoof rings lie flat on y = 0. Faces +Z.
 * Built from the Countryside sheets (sheet 2).
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { centroid, jitterRings, loftRings, paintedGeometry, skin } from '@/lib/creature'

const COATS = { holstein: ['#f3f2ef', '#1f1f24'], brown: ['#f3f0ea', '#8a4a2a'] }

export const meta = {
  name: 'Cow',
  category: 'Animals',
  tags: ['cow', 'cattle', 'farm', 'animal', 'countryside'],
  description: 'Boxy faceted cow with patches (black and white or brown and white), standing or grazing.',
  reference: '/references/countryside-2.png',
  params: {
    coat: { type: 'select', options: ['holstein', 'brown'], default: 'holstein', label: 'Coat' },
    pose: { type: 'select', options: ['standing', 'grazing'], default: 'standing', label: 'Pose' },
    patches: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.5, label: 'Patch amount' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const HOOF = '#2b2422', MUZZLE = '#e3b3aa', HORN = '#e8dcc4'
const s = (z, y, a, b, extra) => ({ z, y, a, b, ...extra })
const BODY = [ // rump to chest, squared off
  s(-0.86, 1.06, 0.1, 0.1), s(-0.8, 1.06, 0.26, 0.3), s(-0.62, 1.02, 0.31, 0.36), s(-0.3, 0.97, 0.32, 0.38),
  s(0.0, 0.96, 0.32, 0.39), s(0.3, 1.0, 0.31, 0.37), s(0.52, 1.04, 0.27, 0.33), s(0.68, 1.06, 0.17, 0.21), s(0.73, 1.07, 0.07, 0.07),
].map((x) => ({ ...x, sq: 0.62 }))
const POSES = {
  standing: { neck: [s(0.42, 1.08, 0.18, 0.24), s(0.62, 1.18, 0.15, 0.19), s(0.78, 1.26, 0.13, 0.16)], head: [0.8, 1.32], pitch: 0.55 },
  grazing: { neck: [s(0.42, 1.05, 0.18, 0.24), s(0.64, 0.88, 0.15, 0.18), s(0.8, 0.62, 0.13, 0.15)], head: [0.84, 0.56], pitch: 1.45 },
}
// Head in its own frame, poll to muzzle along +Z: [dz, dy, a, b].
const HEAD = [[0, 0, 0.1, 0.12], [0.1, -0.01, 0.115, 0.13], [0.26, -0.04, 0.1, 0.1], [0.4, -0.06, 0.095, 0.085], [0.46, -0.07, 0.085, 0.07]]
const TAIL = [s(-0.84, 1.3, 0.035, 0.035), s(-0.92, 1.2, 0.03, 0.03), s(-0.95, 0.85, 0.022, 0.022), s(-0.95, 0.62, 0.05, 0.05), s(-0.95, 0.52, 0.02, 0.02)]
// Legs from deep in the body to the sole: [z, y, r]. The last two rings are the hoof.
const FRONT = [[0.45, 0.95, 0.11], [0.45, 0.62, 0.1], [0.46, 0.42, 0.07], [0.45, 0.17, 0.055], [0.45, 0.07, 0.058], [0.45, 0.035, 0.066], [0.45, 0, 0.068]]
const HIND = [[-0.6, 1.0, 0.14], [-0.6, 0.66, 0.12], [-0.67, 0.44, 0.075], [-0.62, 0.18, 0.055], [-0.62, 0.07, 0.058], [-0.62, 0.035, 0.066], [-0.62, 0, 0.068]]
const LEGS = [[FRONT, 0.18, 0.0], [FRONT, -0.18, -0.04], [HIND, 0.19, 0.03], [HIND, -0.19, -0.02]]

function buildCow(coat, pose, amount, seed) {
  const [base, patch] = COATS[coat] ?? COATS.holstein
  const P = POSES[pose] ?? POSES.standing
  const tris = []
  const add = (list, part, paint) => list.forEach((t) => tris.push({ ...t, part, paint }))
  const body = jitterRings(loftRings(BODY, 10), 0.012, seed, true)
  add(skin(body, { tipStart: 0.1, tipEnd: 0.1 }), 'body')
  add(skin(jitterRings(loftRings(P.neck, 8), 0.008, seed + 1, true)), 'neck')
  const [hz, hy] = P.head, c = Math.cos(P.pitch), sn = Math.sin(P.pitch)
  const headSecs = HEAD.map(([dz, dy, a, b]) => ({ z: hz + dz * c + dy * sn, y: hy + dy * c - dz * sn, a, b, sq: 0.75 }))
  const head = jitterRings(loftRings(headSecs, 8), 0.006, seed + 2, true)
  add(skin(head, { tipEnd: 0.15 }), 'head', (t) => (t.i >= HEAD.length - 2 ? MUZZLE : null))
  add(skin(loftRings(TAIL, 5), { tipEnd: 0.5 }), 'tail', (t) => (t.i >= 2 ? patch : null))
  LEGS.forEach(([pts, x, dz], n) => {
    const flat = pts.length - 2
    const rings = loftRings(pts.map(([z, y, r], i) => ({ x, z: z + dz, y, a: r * 1.18, b: r * 1.22, ...(i >= flat ? { up: [0, 1] } : {}) })), 6)
    jitterRings(rings, 0.004, seed + 10 + n, true)
    add(skin(rings, { tipEnd: 0 }), 'leg', (t) => (t.i >= flat - 1 ? HOOF : null))
  })
  // Smooth patch field: a few low-frequency waves, thresholded.
  const r = (k) => Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453 % 1
  const ph = [0, 1, 2, 3, 4, 5].map((k) => Math.abs(r(k)) * 6.3)
  const thr = 0.9 - amount * 1.2
  const field = (p) => Math.sin(p.x * 7 + ph[0]) * Math.sin(p.z * 4.5 + ph[1]) + 0.7 * Math.sin(p.y * 6 + p.z * 3 + ph[2]) * Math.sin(p.x * 5 + ph[3]) + 0.4 * Math.sin(p.z * 9 + ph[4])
  const geometry = paintedGeometry(tris, (t) => {
    const p = t.paint?.(t)
    if (p) return p
    const cc = centroid(t)
    if (t.part === 'leg' && cc.y < 0.4) return base // white socks
    return field(cc) > thr ? patch : base
  }, { tone: 0.04, seed })
  // Horns and ears on the first head ring; udder between the hind legs.
  const r0 = head[0], q = r0.length / 8
  const horns = [q, 3 * q].map((k) => r0[k].clone().lerp(r0.centre, 0.25))
  const ears = [0, r0.length / 2].map((k) => r0[k].clone().lerp(r0.centre, 0.15))
  const r2 = head[2]
  const eyes = [1, r2.length / 2 - 1].map((k) => r2[k].clone().lerp(head[1][k], 0.6))
  return { geometry, horns, ears, eyes, pitch: P.pitch }
}

const hornGeo = new THREE.ConeGeometry(0.03, 0.12, 5).translate(0, 0.05, 0)
const earGeo = new THREE.ConeGeometry(0.06, 0.16, 4).scale(1, 1, 0.35).translate(0, 0.07, 0)
const udderGeo = new THREE.IcosahedronGeometry(0.11, 0).scale(1.1, 0.8, 1.2)

export default function Cow({ coat = 'holstein', pose = 'standing', patches = 0.5, seed = 3, ...props }) {
  const d = useMemo(() => buildCow(coat, pose, patches, seed), [coat, pose, patches, seed])
  return (
    <group {...props}>
      <Part color="#ffffff" geometry={d.geometry} material={{ vertexColors: true }} />
      {d.horns.map((p, i) => (
        <Part key={`h${i}`} color={HORN} geometry={hornGeo} position={p} rotation={[-d.pitch * 0.6, 0, -Math.sign(p.x) * 0.9]} />
      ))}
      {d.ears.map((p, i) => (
        <Part key={`e${i}`} color={(COATS[coat] ?? COATS.holstein)[1]} geometry={earGeo} position={p} rotation={[0, 0, -Math.sign(p.x) * 1.6]} />
      ))}
      {d.eyes.map((p, i) => (
        <Part key={`y${i}`} color="#141212" position={p}>
          <octahedronGeometry args={[0.018, 0]} />
        </Part>
      ))}
      <Part color={MUZZLE} geometry={udderGeo} position={[0, 0.6, -0.38]} />
    </group>
  )
}
