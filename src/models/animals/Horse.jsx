/**
 * Horse: a faceted low-poly horse built from its 8-view turnaround. Torso, neck,
 * head, legs and tail are lofts of rings along paths measured off the left-side
 * view (1 px = 4.37 mm, withers at 1.55 m), painted per triangle so the blaze,
 * muzzle, hooves and coat patches are crisp facets. Mane is a row of jagged blades
 * along the crest, falling mostly to one side as in the front view.
 */
import { useMemo } from 'react'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded } from '@/lib/geometry'
import { centroid, jitterRings, loftRings, paintedGeometry, skin } from '@/lib/creature'

export const meta = {
  name: 'Horse',
  category: 'Animals',
  tags: ['horse', 'animal', 'farm', 'countryside'],
  description: 'Standing horse with a jagged mane and tail. Bay, black or pinto coat, with or without a blaze.',
  reference: '/references/countryside/horse.png',
  params: {
    coat: { type: 'select', options: ['bay', 'black', 'pinto'], default: 'bay', label: 'Coat' },
    blaze: { type: 'boolean', default: true, label: 'Blaze' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const COATS = {
  bay: { coat: '#a8643e', mane: '#3a2a24', hoof: '#4a3c34', muzzle: '#4a3830' },
  black: { coat: '#3a3333', mane: '#1d1919', hoof: '#2a2424', muzzle: '#2c2626' },
  pinto: { coat: '#f0ebe3', patch: '#8e4c2e', mane: '#4a3428', hoof: '#5a4a40', muzzle: '#4a3830' },
}
const BLAZE = '#f2ede6'

// Pixel space of the left-side view: head points to smaller x. Model faces +Z.
const S = 0.00437, X0 = 1640, Y0 = 600
const at = (x, y) => ({ z: (X0 - x) * S, y: (Y0 - y) * S })
/** Section from the side view: centre (px), height (px), half-width (m). */
const sec = (x, y, h, a, extra) => ({ ...at(x, y), b: (h / 2) * S, a, ...extra })
/** Body sections from top and bottom silhouette lines. */
const band = (x, top, bot, a) => sec(x, (top + bot) / 2, bot - top, a, { sq: 0.85 })

/** Section between a top point and a bottom point (px) on the side silhouette. */
const pair = ([tx, ty], [bx, by], a, k = 1) => {
  const l = Math.hypot(tx - bx, ty - by)
  // The ring is tilted along the measured top-to-bottom line, so it passes through both points.
  return sec((tx + bx) / 2, (ty + by) / 2, l * k, a, { up: [(by - ty) / l, (bx - tx) / l] })
}

const BODY = [ // rump to chest
  band(1847, 302, 358, 0.12), band(1838, 282, 396, 0.22), band(1815, 265, 410, 0.28),
  band(1760, 258, 406, 0.31), band(1680, 263, 420, 0.31), band(1600, 258, 422, 0.3),
  band(1560, 250, 420, 0.28), band(1530, 262, 418, 0.26), band(1512, 290, 415, 0.22), band(1500, 320, 405, 0.15), band(1492, 350, 390, 0.07),
]
const NECK = [ // base (inside the chest) to the poll: crest point, throat point
  pair([1550, 248], [1505, 390], 0.21, 0.95), pair([1515, 225], [1492, 352], 0.18, 0.95),
  pair([1480, 205], [1476, 318], 0.155, 0.95), pair([1450, 190], [1460, 292], 0.13, 0.95),
  pair([1425, 178], [1435, 265], 0.11, 0.95),
]
const HEAD = [ // poll to muzzle: forehead point, jaw point
  pair([1412, 172], [1438, 268], 0.095), pair([1395, 188], [1420, 272], 0.095),
  pair([1378, 208], [1395, 280], 0.08), pair([1362, 228], [1372, 288], 0.068),
  pair([1350, 245], [1355, 290], 0.06), pair([1340, 262], [1342, 285], 0.05),
]
// Tail: root to tip as [x, y, radius]. The root sits just inside the top-back corner of the
// rump (rear ring is at x = 1847 px); every lower point is clear behind the rump so the tail
// hangs off the body instead of cutting through it.
const TAIL = [
  [1850, 290, 0.045], [1868, 318, 0.07], [1878, 375, 0.088], [1880, 435, 0.082], [1880, 485, 0.058], [1882, 508, 0.012],
].map(([x, y, r]) => sec(x, y, 0, r * 0.7, { b: r }))

// Legs: [x, y, radius] from the body down to the hoof sole (y = 600 px is the ground).
// Each leg starts high inside the body so its top is buried, never a seam under the belly.
const FRONT_LEG = [[1548, 330, 0.1], [1545, 400, 0.1], [1540, 450, 0.085], [1538, 500, 0.06], [1535, 545, 0.042],
  [1535, 570, 0.05], [1530, 586, 0.04], [1527, 590, 0.056], [1524, 600, 0.062]]
const HIND_LEG = [[1775, 310, 0.13], [1780, 380, 0.13], [1795, 445, 0.092], [1808, 505, 0.062], [1800, 550, 0.043],
  [1795, 572, 0.05], [1790, 586, 0.04], [1787, 590, 0.056], [1784, 600, 0.062]]
const LEGS = [ // leg, x offset, z shift (m): the far legs stand a step behind, as in the side view
  [FRONT_LEG, 0.15, 0.02], [FRONT_LEG, -0.15, -0.13], [HIND_LEG, 0.165, 0.1], [HIND_LEG, -0.165, -0.11],
]

/** Point on the back of a ring (angle 90 degrees). */
const dorsal = (ring) => ring[ring.length / 4]

function buildHorse(coat, blaze, seed) {
  const C = COATS[coat]
  const rand = seeded(seed * 17 + 1)

  // Pinto: a few soft blobs of brown over a white coat; head and upper neck coloured.
  const blobs = Array.from({ length: 6 }, () => ({
    c: new THREE.Vector3((rand() - 0.5) * 0.7, 0.95 + rand() * 0.55, -0.95 + rand() * 1.7),
    r: 0.2 + rand() * 0.18,
  }))
  const coatAt = (p, part) => {
    if (coat !== 'pinto') return C.coat
    if (part === 'head' || (part === 'neck' && p.y > 1.55)) return C.patch
    if (part === 'leg' && p.y < 0.55) return C.coat
    return blobs.some((b) => b.c.distanceTo(p) < b.r) ? C.patch : C.coat
  }

  const tris = []
  const add = (list, part, paint) => list.forEach((t) => tris.push({ ...t, part, paint }))

  // End rings are not jittered and the caps barely poke out, so the rump and chest stay round.
  const body = jitterRings(loftRings(BODY, 12), 0.018, seed, true)
  add(skin(body, { tipStart: 0.12, tipEnd: 0.12 }), 'body')
  const neck = jitterRings(loftRings(NECK, 12), 0.014, seed + 1)
  add(skin(neck), 'neck')
  const head = jitterRings(loftRings(HEAD, 8), 0.008, seed + 2)
  const lastStrip = HEAD.length - 2
  add(skin(head), 'head', (t) => {
    if (t.i >= lastStrip) return C.muzzle // dark muzzle and nostrils
    if (blaze && !t.cap && (t.k === 1 || t.k === 2) && t.i >= 1) return BLAZE // stripe down the face
    return null
  })
  const tail = jitterRings(loftRings(TAIL, 6), 0.02, seed + 3, true)
  add(skin(tail, { tipEnd: 0.4 }), 'tail', () => C.mane)

  LEGS.forEach(([pts, x, dz], n) => {
    // The last two rings (hoof top and sole) lie flat so the hoof stands squarely on y = 0.
    const flat = pts.length - 2
    const rings = loftRings(pts.map(([px, py, r], i) => ({ ...at(px, py), x, a: r, b: r * 1.1, z: at(px, py).z + dz, ...(i >= flat ? { up: [0, 1] } : {}) })), 6)
    jitterRings(rings, 0.005, seed + 10 + n, true)
    const hoof = pts.length - 3
    add(skin(rings, { tipEnd: 0 }), 'leg', (t) => (t.i >= hoof || (t.cap && t.i >= hoof) ? C.hoof : null))
  })

  const geometry = paintedGeometry(tris, (t) => t.paint?.(t) ?? coatAt(centroid(t), t.part), { tone: 0.06, seed })

  // Mane: blades along the crest from the poll back to the withers, mostly falling to one side.
  const crest = [...[...neck].reverse().map(dorsal), dorsal(body[6])]
  const line = []
  for (let j = 0; j < crest.length - 1; j++) for (let s = 0; s < 3; s++) line.push(crest[j].clone().lerp(crest[j + 1], s / 3))
  line.push(crest[crest.length - 1])
  const mane = []
  const up = new THREE.Vector3(0, 1, 0)
  for (let j = 0; j < line.length - 2; j++) {
    // Each blade spans two crest steps so neighbours overlap into a solid, jagged crest.
    const a = line[j].clone().addScaledVector(up, 0.015), b = line[j + 2].clone().addScaledVector(up, 0.015)
    const mid = a.clone().lerp(b, 0.5)
    const back = new THREE.Vector3().subVectors(b, a).normalize()
    const t = j / line.length
    const len = 0.17 + Math.sin(t * Math.PI) * 0.1 + rand() * 0.05
    const side = j % 2 ? 1 : -1 // both sides, as in the left and right views
    mane.push(a, b, mid.clone().add(new THREE.Vector3(side * len * 0.5, -len, 0)).addScaledVector(back, 0.08))
    mane.push(a, b, mid.clone().addScaledVector(up, (0.045 + rand() * 0.025) * (1 - t * 0.8)).addScaledVector(back, 0.03)) // ridge, fading out towards the withers
  }
  // Forelock: two blades from the poll down over the forehead.
  const poll = dorsal(head[0]), brow = dorsal(head[2])
  for (const s of [-1, 1]) mane.push(poll.clone().add(new THREE.Vector3(s * 0.035, 0.01, 0)), poll.clone().add(new THREE.Vector3(-s * 0.01, 0.015, 0.02)), brow.clone().add(new THREE.Vector3(s * 0.02, 0.012, 0)))
  const maneGeo = new THREE.BufferGeometry().setFromPoints(mane)
  maneGeo.computeVertexNormals()

  // Ears and eyes sit on the head rings so they follow the head.
  // Ears stand on the head's own surface (upper side points of the first head ring), sunk in a little.
  const earRing = head[0], q = earRing.length / 8
  const ears = [q, 3 * q].map((k) => {
    const v = earRing[k].clone()
    return v.lerp(earRing.centre, 0.18)
  })
  const eyeRing = head[1]
  const eyes = [0, eyeRing.length / 2].map((k) => eyeRing[k].clone().multiplyScalar(1).add(new THREE.Vector3(Math.sign(eyeRing[k].x) * 0.004, 0.01, 0)))

  return { geometry, maneGeo, ears, eyes, colours: C }
}

// Ear cone with its base 4 cm below the origin, so the root sits inside the head.
const earGeo = new THREE.ConeGeometry(0.045, 0.24, 4).translate(0, 0.08, 0)
const eyeGeo = new THREE.OctahedronGeometry(0.02, 0)

export default function Horse({ coat = 'bay', blaze = true, seed = 3, ...props }) {
  const h = useMemo(() => buildHorse(coat, blaze, seed), [coat, blaze, seed])
  return (
    <group {...props}>
      <Part color="#ffffff" geometry={h.geometry} material={{ vertexColors: true }} />
      <Part color={h.colours.mane} geometry={h.maneGeo} material={{ side: THREE.DoubleSide }} />
      {h.ears.map((p, i) => (
        <Part key={i} color={coat === 'pinto' ? h.colours.patch : h.colours.coat} geometry={earGeo}
          position={p} rotation={[0.15, 0, -Math.sign(p.x) * 0.2]} />
      ))}
      {h.eyes.map((p, i) => <Part key={i} color="#1a1412" geometry={eyeGeo} position={p} />)}
    </group>
  )
}
