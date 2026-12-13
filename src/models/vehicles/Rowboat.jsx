/**
 * Rowboat: a clinker-built rowing boat with a pointed bow (+Z), a flat transom stern, a keel
 * that sits flat on the ground and a stem post rising above the bow. The hull is lofted
 * through eight cross-sections in four strakes; inside are ribs, floorboards, two thwarts,
 * stern sheets, a small bow deck and two oars resting on the thwarts by their oarlocks.
 * Seat widths are read off the hull itself, so every seat meets the sides.
 * Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Rowboat',
  category: 'Vehicles',
  tags: ['boat', 'rowboat', 'oars', 'dock', 'water', 'countryside'],
  description: 'Clinker-built rowboat with a transom stern, stem post, two thwarts and a pair of oars.',
  reference: '/references/countryside/rowboat.png',
  params: {
    woodColor: { type: 'color', default: '#9a6040', label: 'Hull' },
    innerColor: { type: 'color', default: '#c48d62', label: 'Inside' },
    length: { type: 'number', min: 2.2, max: 4.5, step: 0.05, default: 3, label: 'Length' },
    oars: { type: 'boolean', default: true, label: 'Oars' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

// Stations for a 3 m hull, stern to bow: z, half-beam at the gunwale, gunwale height, keel line.
const ST = [
  [-1.5, 0.43, 0.72, 0.07], [-1.1, 0.53, 0.69, 0.07], [-0.5, 0.575, 0.67, 0.07], [0.1, 0.57, 0.68, 0.07],
  [0.65, 0.5, 0.72, 0.08], [1.05, 0.36, 0.78, 0.15], [1.32, 0.2, 0.84, 0.3], [1.5, 0, 0.9, 0.55],
]
// Half-section from keel to gunwale as [x, y] fractions: four strakes.
const PROF = [[0, 0], [0.55, 0.06], [0.85, 0.25], [0.97, 0.55], [1, 1]]
const KEEL_H = 0.07

/** Station values at any z (lerp between the table rows), scaled to the boat length. */
function station(z, k) {
  const zz = z / k
  let i = 0
  while (i < ST.length - 2 && ST[i + 1][0] < zz) i++
  const [z0, w0, s0, b0] = ST[i], [z1, w1, s1, b1] = ST[i + 1]
  const t = THREE.MathUtils.clamp((zz - z0) / (z1 - z0), 0, 1)
  return { w: w0 + (w1 - w0) * t, s: s0 + (s1 - s0) * t, b: b0 + (b1 - b0) * t }
}

/** Hull half-width at height y on the station at z (walks the profile). */
function halfAt(z, y, k) {
  const { w, s, b } = station(z, k)
  const f = THREE.MathUtils.clamp((y - b) / (s - b), 0, 1)
  for (let j = 0; j < PROF.length - 1; j++) {
    const [x0, y0] = PROF[j], [x1, y1] = PROF[j + 1]
    if (f <= y1) return w * (x0 + ((x1 - x0) * (f - y0)) / (y1 - y0))
  }
  return w
}

/** A rectangular bar from a to b: hw across (horizontal), hh up. No end caps. */
function bar(out, a, b, hw, hh) {
  const d = new THREE.Vector3().subVectors(b, a).normalize()
  const ref = Math.abs(d.y) > 0.95 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)
  const u = new THREE.Vector3().crossVectors(d, ref).normalize().multiplyScalar(hw)
  const v = new THREE.Vector3().crossVectors(u, d).normalize().multiplyScalar(hh)
  const c = (p, su, sv) => p.clone().addScaledVector(u, su).addScaledVector(v, sv)
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]]
  for (let k = 0; k < 4; k++) {
    const [a1, a2] = corners[k], [b1, b2] = corners[(k + 1) % 4]
    out.push(c(a, a1, a2), c(a, b1, b2), c(b, a1, a2), c(a, b1, b2), c(b, b1, b2), c(b, a1, a2))
  }
}

const fromPoints = (pts) => {
  const g = new THREE.BufferGeometry().setFromPoints(pts)
  g.computeVertexNormals()
  return g
}

export default function Rowboat({
  woodColor = '#9a6040', innerColor = '#c48d62', length = 3, oars = true, seed = 4, ...props
}) {
  const k = length / 3
  const geo = useGeometry(() => {
    const zs = ST.map(([z]) => z * k)
    // Point j on side sd (±1) of station i, pulled in by `inset` for the inner skin.
    const pt = (i, j, sd, inset = 0) => {
      const [, w, s, b] = ST[i]
      const [fx, fy] = PROF[j]
      return new THREE.Vector3(sd * Math.max(0, w * fx - inset), b + (s - b) * fy + (j === 0 ? inset : 0), zs[i])
    }
    const skin = (inset) => PROF.slice(0, -1).map((_, j) => {
      const tris = []
      for (const sd of [1, -1]) {
        for (let i = 0; i < ST.length - 1; i++) {
          const a = pt(i, j, sd, inset), b = pt(i, j + 1, sd, inset), c = pt(i + 1, j, sd, inset), d = pt(i + 1, j + 1, sd, inset)
          tris.push(a, c, b, b, c, d)
        }
      }
      return fromPoints(tris)
    })
    const strakes = skin(0)
    const inner = skin(0.018)

    // Transom: fan over the stern section.
    const tr = []
    const mid = new THREE.Vector3(0, (ST[0][2] + ST[0][3]) / 2, zs[0])
    const ring = [...PROF.map((_, j) => pt(0, j, 1)), ...PROF.map((_, j) => pt(0, PROF.length - 1 - j, -1))]
    for (let j = 0; j < ring.length - 1; j++) tr.push(mid, ring[j], ring[j + 1])
    tr.push(mid, ring[ring.length - 1], ring[0])
    const transom = fromPoints(tr)

    // Gunwale rails, transom cap, keel and stem.
    const trim = []
    for (const sd of [1, -1]) {
      for (let i = 0; i < ST.length - 1; i++) {
        bar(trim, pt(i, 4, sd).add(new THREE.Vector3(-sd * 0.01, 0.015, 0)), pt(i + 1, 4, sd).add(new THREE.Vector3(-sd * 0.01, 0.015, 0)), 0.035, 0.025)
      }
    }
    bar(trim, pt(0, 4, 1).setY(ST[0][2] + 0.015).setZ(zs[0] - 0.01), pt(0, 4, -1).setY(ST[0][2] + 0.015).setZ(zs[0] - 0.01), 0.03, 0.025)
    const keelEnd = ST[4][0] * k
    bar(trim, new THREE.Vector3(0, KEEL_H / 2, zs[0] - 0.02), new THREE.Vector3(0, KEEL_H / 2, keelEnd), 0.03, KEEL_H / 2)
    const stem = [[keelEnd - 0.02, KEEL_H / 2], ...ST.slice(5).map(([z, , , b]) => [z * k + 0.02, b]), [zs[7] + 0.03, ST[7][2] + 0.12]]
    for (let i = 0; i < stem.length - 1; i++) {
      bar(trim, new THREE.Vector3(0, stem[i][1], stem[i][0]), new THREE.Vector3(0, stem[i + 1][1], stem[i + 1][0]), 0.035, 0.035)
    }

    // Ribs: the inner profile at evenly spaced stations.
    const ribs = []
    for (const z of [-1.05, -0.65, -0.25, 0.15, 0.55, 0.9].map((v) => v * k)) {
      const { w, s, b } = station(z, k)
      const p = (j, sd) => new THREE.Vector3(sd * Math.max(0, w * PROF[j][0] - 0.03), b + (s - b) * PROF[j][1] + 0.02, z)
      for (const sd of [1, -1]) for (let j = 0; j < PROF.length - 1; j++) bar(ribs, p(j, sd), p(j + 1, sd), 0.022, 0.015)
    }

    // Floorboards: four strips with narrow gaps, following the hull bottom.
    const floor = []
    const fz = [-1.25, -0.8, -0.3, 0.2, 0.65, 0.95].map((v) => v * k)
    for (let n = 0; n < 4; n++) {
      for (let i = 0; i < fz.length - 1; i++) {
        const row = (z) => {
          const { w, s, b } = station(z, k)
          const y = b + (s - b) * 0.08 + 0.01
          const hw = w * 0.5
          const x0 = -hw + (2 * hw * n) / 4 + 0.004, x1 = -hw + (2 * hw * (n + 1)) / 4 - 0.004
          return [new THREE.Vector3(x0, y, z), new THREE.Vector3(x1, y, z)]
        }
        const [a, b] = row(fz[i]), [c, d] = row(fz[i + 1])
        floor.push(a, c, b, b, c, d)
      }
    }

    // Bow deck: a triangle plate under the gunwale at the bow.
    const zb = 1.08 * k, zt = 1.42 * k
    const yd = station(zb, k).s - 0.07
    const deckShape = new THREE.Shape([
      new THREE.Vector2(-halfAt(zb, yd, k), -zb), new THREE.Vector2(halfAt(zb, yd, k), -zb), new THREE.Vector2(0, -zt),
    ])
    const deck = new THREE.ExtrudeGeometry(deckShape, { depth: 0.03, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, yd - 0.03, 0)

    const shaft = new THREE.CylinderGeometry(0.02, 0.022, 1.75 * k, 6).rotateX(Math.PI / 2)
    return { strakes, inner, transom, trim: fromPoints(trim), ribs: fromPoints(ribs), floor: fromPoints(floor), deck, shaft }
  }, [k])

  // Seats: width read off the hull at seat height, at the narrower edge of the seat's depth,
  // so no corner pokes through the planking.
  const seat = (z, depth) => {
    const y = station(z, k).s - 0.16
    const w = 2 * Math.min(halfAt(z - depth / 2, y, k), halfAt(z + depth / 2, y, k)) - 0.03
    return { z, y, w, depth }
  }
  const seats = [seat(0.42 * k, 0.2), seat(-0.48 * k, 0.2), seat(-1.2 * k, 0.32)]
  const seatTop = Math.max(seats[0].y, seats[1].y) + 0.02
  const oarX = 0.3
  const lockZ = -0.05 * k
  const lockY = station(lockZ, k).s + 0.04
  const lockX = station(lockZ, k).w - 0.01
  const sh = tints(4, seed, 0.03)
  const trimColor = tint(woodColor, 0.04)
  return (
    <group {...props}>
      {geo.strakes.map((g, j) => (
        <Part key={j} geometry={g} color={tint(woodColor, sh[j] - 0.02 * j)} material={{ side: THREE.DoubleSide }} />
      ))}
      {geo.inner.map((g, j) => (
        <Part key={j} geometry={g} color={tint(innerColor, sh[j] * 0.6)} material={{ side: THREE.DoubleSide }} />
      ))}
      <Part geometry={geo.transom} color={tint(woodColor, 0.02)} material={{ side: THREE.DoubleSide }} />
      <Part geometry={geo.trim} color={trimColor} />
      <Part geometry={geo.ribs} color={tint(innerColor, -0.06)} />
      <Part geometry={geo.floor} color={tint(innerColor, 0.03)} material={{ side: THREE.DoubleSide }} />
      <Part geometry={geo.deck} color={tint(innerColor, 0.05)} />
      {seats.map((s, i) => (
        <Part key={i} color={tint(innerColor, 0.06)} position={[0, s.y, s.z]}><boxGeometry args={[s.w, 0.04, s.depth]} /></Part>
      ))}
      {[1, -1].map((sd) => (
        <group key={sd} position={[sd * lockX, lockY, lockZ]}>
          <Part color={tint(woodColor, 0.06)} position={[0, -0.02, 0]}><boxGeometry args={[0.05, 0.03, 0.08]} /></Part>
          {[1, -1].map((s) => (
            <Part key={s} color={tint(woodColor, 0.06)} position={[0, 0.03, s * 0.03]}><boxGeometry args={[0.03, 0.08, 0.018]} /></Part>
          ))}
        </group>
      ))}
      {oars && [1, -1].map((sd) => (
        <group key={sd} position={[sd * oarX, seatTop + 0.022, -0.05 * k]}>
          <Part geometry={geo.shaft} color={tint(innerColor, 0.08)} />
          <Part color={tint(innerColor, 0.08)} position={[0, 0, -0.875 * k - 0.2]}><boxGeometry args={[0.13, 0.016, 0.42]} /></Part>
        </group>
      ))}
    </group>
  )
}
