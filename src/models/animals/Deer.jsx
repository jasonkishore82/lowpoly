/**
 * Deer: a slim faceted deer standing by the river on the watermill-island sheet. Body, neck,
 * head, legs and tail are lofts of rings (src/lib/creature.js), painted per triangle: tan coat,
 * pale belly and throat, white tail, dark muzzle and hooves. Large ears stand on points of the
 * first head ring, sunk in a little. Optional small two-tined antlers.
 *
 * Measured in metres (shoulder 0.85 m). Every limb starts with a ring deep inside the body, so
 * no joint shows a seam; hoof rings lie flat so the hooves stand on y = 0. Faces +Z.
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Beam } from '@/lib/parts'
import { centroid, jitterRings, loftRings, paintedGeometry, skin } from '@/lib/creature'

export const meta = {
  name: 'Deer',
  category: 'Animals',
  tags: ['deer', 'animal', 'wildlife', 'forest', 'watermill-island'],
  description: 'Slim standing deer with big ears, pale belly and white tail; optional small antlers.',
  reference: '/references/watermill-island.png',
  params: {
    coatColor: { type: 'color', default: '#cfae82', label: 'Coat' },
    bellyColor: { type: 'color', default: '#f1e6d2', label: 'Belly' },
    antlers: { type: 'boolean', default: false, label: 'Antlers' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const DARK = '#3b2f2a'
const s = (z, y, a, b, extra) => ({ z, y, a, b, ...extra })
const BODY = [ // rump to chest
  s(-0.5, 0.74, 0.05, 0.06), s(-0.46, 0.73, 0.11, 0.14), s(-0.36, 0.72, 0.14, 0.17), s(-0.2, 0.7, 0.135, 0.16),
  s(0.0, 0.71, 0.13, 0.16), s(0.18, 0.74, 0.13, 0.17), s(0.3, 0.75, 0.12, 0.15), s(0.38, 0.76, 0.09, 0.1), s(0.42, 0.77, 0.04, 0.04),
]
const NECK = [ // base deep in the chest to the poll
  s(0.24, 0.78, 0.09, 0.12), s(0.35, 0.9, 0.075, 0.09), s(0.43, 1.0, 0.062, 0.072), s(0.49, 1.09, 0.056, 0.064),
]
const HEAD = [ // poll to muzzle
  s(0.465, 1.135, 0.058, 0.06), s(0.53, 1.14, 0.064, 0.066), s(0.62, 1.1, 0.05, 0.052), s(0.7, 1.06, 0.036, 0.04), s(0.745, 1.04, 0.02, 0.024),
]
const TAIL = [s(-0.47, 0.83, 0.03, 0.03), s(-0.54, 0.81, 0.035, 0.042), s(-0.575, 0.75, 0.016, 0.02)]
// Legs from deep in the body to the sole: [z, y, r]. The last two rings are the hoof.
const FRONT_LEG = [[0.26, 0.7, 0.05], [0.26, 0.52, 0.045], [0.27, 0.38, 0.03], [0.26, 0.22, 0.022], [0.27, 0.07, 0.019], [0.28, 0.035, 0.024], [0.28, 0, 0.026]]
const HIND_LEG = [[-0.33, 0.72, 0.07], [-0.33, 0.55, 0.06], [-0.39, 0.4, 0.034], [-0.36, 0.25, 0.022], [-0.35, 0.07, 0.019], [-0.35, 0.035, 0.024], [-0.35, 0, 0.026]]
const LEGS = [[FRONT_LEG, 0.07, 0.0], [FRONT_LEG, -0.07, -0.05], [HIND_LEG, 0.085, 0.04], [HIND_LEG, -0.085, -0.02]]

function buildDeer(coat, belly, seed) {
  const tris = []
  const add = (list, part, paint) => list.forEach((t) => tris.push({ ...t, part, paint }))
  const body = jitterRings(loftRings(BODY, 10), 0.01, seed, true)
  add(skin(body, { tipStart: 0.1, tipEnd: 0.1 }), 'body')
  const neck = jitterRings(loftRings(NECK, 8), 0.007, seed + 1, true)
  add(skin(neck), 'neck')
  const head = jitterRings(loftRings(HEAD, 8), 0.005, seed + 2, true)
  add(skin(head, { tipEnd: 0.3 }), 'head', (t) => (t.i >= HEAD.length - 2 ? DARK : null))
  const tail = loftRings(TAIL, 5)
  add(skin(tail, { tipEnd: 0.4 }), 'tail', () => belly)
  LEGS.forEach(([pts, x, dz], n) => {
    const flat = pts.length - 2
    const rings = loftRings(pts.map(([z, y, r], i) => ({ x, z: z + dz, y, a: r, b: r * 1.1, ...(i >= flat ? { up: [0, 1] } : {}) })), 6)
    jitterRings(rings, 0.003, seed + 10 + n, true)
    add(skin(rings, { tipEnd: 0 }), 'leg', (t) => (t.i >= flat - 1 ? DARK : null))
  })
  const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
  const geometry = paintedGeometry(tris, (t) => {
    const p = t.paint?.(t)
    if (p) return p
    n.crossVectors(e1.subVectors(t.v[1], t.v[0]), e2.subVectors(t.v[2], t.v[0])).normalize()
    const c = centroid(t)
    if (t.part === 'body' && n.y < -0.45) return belly // pale underside
    if (t.part === 'neck' && n.z > 0.3 && n.y < 0.2) return belly // pale throat
    if (t.part === 'leg' && c.y > 0.3 && Math.abs(n.x) < 0.4 && n.z < -0.2 && c.z < 0) return belly // inner thighs
    return coat
  }, { tone: 0.05, seed })

  // Ears and eyes on the head's own rings.
  const r0 = head[0], q = r0.length / 8
  const ears = [q, 3 * q].map((k) => r0[k].clone().lerp(r0.centre, 0.2))
  const r1 = head[1]
  const eyes = [0, r1.length / 2].map((k) => r1[k].clone().add(new THREE.Vector3(Math.sign(r1[k].x) * 0.003, 0.012, 0.01)))
  const top = r0[r0.length / 4].clone().lerp(r0.centre, 0.15) // crown, for antlers
  return { geometry, ears, eyes, top }
}

const earGeo = new THREE.ConeGeometry(0.048, 0.2, 4).scale(1, 1, 0.45).translate(0, 0.075, 0) // root sinks into the head

export default function Deer({ coatColor = '#cfae82', bellyColor = '#f1e6d2', antlers = false, seed = 2, ...props }) {
  const d = useMemo(() => buildDeer(coatColor, bellyColor, seed), [coatColor, bellyColor, seed])
  return (
    <group {...props}>
      <Part color="#ffffff" geometry={d.geometry} material={{ vertexColors: true }} />
      {d.ears.map((p, i) => (
        <Part key={i} color={coatColor} geometry={earGeo} position={p} rotation={[-0.35, 0, -Math.sign(p.x) * 0.75]} />
      ))}
      {d.eyes.map((p, i) => (
        <Part key={`e${i}`} color="#1a1412" position={p}>
          <octahedronGeometry args={[0.013, 0]} />
        </Part>
      ))}
      {antlers && [-1, 1].map((side) => {
        const b = d.top.clone().add(new THREE.Vector3(side * 0.03, 0, -0.005))
        const m = b.clone().add(new THREE.Vector3(side * 0.05, 0.11, -0.03))
        const t1 = m.clone().add(new THREE.Vector3(side * 0.025, 0.1, -0.03))
        const t2 = m.clone().add(new THREE.Vector3(side * 0.005, 0.06, 0.05))
        return [[b, m], [m, t1], [m, t2]].map(([f, t], k) => (
          <Beam key={`${side}${k}`} from={f.toArray()} to={t.toArray()} a={[0.016, 0.016]} color="#e8dcc4" />
        ))
      })}
    </group>
  )
}
