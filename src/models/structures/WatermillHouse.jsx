/**
 * Watermill House: a timber mill cabin of vertical yellow boards on a grey stone plinth, under
 * a steep gable roof of scalloped raspberry shingles with a yellow ridge beam and dark barge
 * boards. The gable end faces the front (+Z) with a door and a window; a porch deck with
 * railings and two block steps at its left corner runs along that front. The Water Wheel
 * (its own model) stands beside the right (+X) long wall, its axle going into the wall.
 *
 * Every piece is a solid built from its corners and collected into a few colour buckets, so
 * the house is a handful of meshes. Shingles are thin pentagons laid in staggered rows from
 * the ridge down; each row overlaps the one below and lifts at its point so the rows read.
 * Gable boards are boxes whose tops follow the roof line. Built from the watermill-island sheet.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import WaterWheel from '@/models/structures/WaterWheel'

export const meta = {
  name: 'Watermill House',
  category: 'Structures',
  tags: ['watermill', 'mill', 'house', 'cabin', 'wood', 'shingle', 'porch', 'watermill-island'],
  description: 'Yellow board mill cabin with a scalloped shingle gable roof, stone plinth, front porch and an optional water wheel.',
  reference: '/references/watermill-island.png',
  params: {
    wallColor: { type: 'color', default: '#f6c233', label: 'Walls' },
    trimColor: { type: 'color', default: '#e08a22', label: 'Trim' },
    roofColor: { type: 'color', default: '#9a3a5e', label: 'Shingles' },
    stoneColor: { type: 'color', default: '#a9abb0', label: 'Stone plinth' },
    doorColor: { type: 'color', default: '#8a5632', label: 'Door' },
    width: { type: 'number', min: 2.4, max: 4, step: 0.1, default: 3.2, label: 'Width (gable)' },
    length: { type: 'number', min: 3, max: 5.2, step: 0.1, default: 4.2, label: 'Length' },
    height: { type: 'number', min: 1.9, max: 3, step: 0.05, default: 2.4, label: 'Wall height' },
    porch: { type: 'boolean', default: true, label: 'Porch' },
    wheel: { type: 'boolean', default: true, label: 'Water wheel' },
    wheelColor: { type: 'color', default: '#b85c3a', label: 'Wheel wood' },
    spin: { type: 'boolean', default: true, label: 'Wheel spins' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const PL = 0.32 // stone plinth height = floor level
const PITCH = (42 * Math.PI) / 180
const OH = 0.35 // eave overhang (along X)
const OHG = 0.3 // gable overhang (along Z)
const SLAB = 0.08 // roof deck under the shingles
const TT = 0.035 // shingle thickness
const BT = 0.06 // wall board thickness
const PORCH_D = 1.3
const STEP_W = 0.85

/**
 * Collects closed convex solids as triangles in colour buckets. Each face is wound outwards
 * by checking it against the solid's centre, so corners can be given in any consistent order.
 */
function builder() {
  const buckets = {}
  const tri = (key, a, b, c, inside) => {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a))
    const m = new THREE.Vector3().add(a).add(b).add(c).multiplyScalar(1 / 3).sub(inside)
    ;(buckets[key] ||= []).push(...(n.dot(m) < 0 ? [a, c, b] : [a, b, c]))
  }
  // Hexahedron from 8 corners: bottom 0-3, top 4-7, both going round the same way.
  const FACES = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
  const hex = (key, c, skip = []) => {
    const inside = c.reduce((s, p) => s.add(p), new THREE.Vector3()).multiplyScalar(1 / 8)
    FACES.forEach((f, i) => {
      if (skip.includes(i)) return
      tri(key, c[f[0]], c[f[1]], c[f[2]], inside)
      tri(key, c[f[0]], c[f[2]], c[f[3]], inside)
    })
  }
  // Axis-aligned box from min/max corners, with an optional per-corner y override for the top.
  const box = (key, [x0, y0, z0], [x1, y1, z1], topY, skip) => {
    const ty = topY || (() => y1)
    hex(key, [
      new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y0, z0), new THREE.Vector3(x1, y0, z1), new THREE.Vector3(x0, y0, z1),
      new THREE.Vector3(x0, ty(x0, z0), z0), new THREE.Vector3(x1, ty(x1, z0), z0), new THREE.Vector3(x1, ty(x1, z1), z1), new THREE.Vector3(x0, ty(x0, z1), z1),
    ], skip)
  }
  const build = () => Object.fromEntries(Object.entries(buckets).map(([k, pts]) => {
    const g = new THREE.BufferGeometry().setFromPoints(pts)
    g.computeVertexNormals()
    return [k, g]
  }))
  return { tri, hex, box, build }
}

/** Clip a convex 2D polygon [[u, v]] to u0 <= u <= u1. */
function clipU(poly, u0, u1) {
  const side = (pts, inside, cut) => {
    const out = []
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length]
      const pi = inside(p), qi = inside(q)
      if (pi) out.push(p)
      if (pi !== qi) { const t = (cut - p[0]) / (q[0] - p[0]); out.push([cut, p[1] + t * (q[1] - p[1])]) }
    })
    return out
  }
  return side(side(poly, (p) => p[0] >= u0, u0), (p) => p[0] <= u1, u1)
}

export default function WatermillHouse({
  wallColor = '#f6c233', trimColor = '#e08a22', roofColor = '#9a3a5e', stoneColor = '#a9abb0',
  doorColor = '#8a5632', width = 3.2, length = 4.2, height = 2.4, porch = true, wheel = true,
  wheelColor = '#b85c3a', spin = true, seed = 3, ...props
}) {
  const W = width, D = length
  const EH = PL + height // eaves: top of the long walls
  const tanP = Math.tan(PITCH)
  const RH = EH + (W / 2) * tanP // ridge, on the roof's underside plane

  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const B = builder()
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    const shade = () => ['a', 'b', 'c'][Math.floor(rand() * 3)]

    // Stone plinth: straight sides, flat top.
    B.box('stone', [-W / 2 - 0.08, 0, -D / 2 - 0.08], [W / 2 + 0.08, PL, D / 2 + 0.08])
    // A course line of slightly proud blocks along the bottom, front and sides.
    for (let z = -D / 2; z < D / 2 - 0.05; z += 0.55 + rand() * 0.25) {
      const z1 = Math.min(D / 2, z + 0.45 + rand() * 0.2)
      for (const s of [-1, 1]) B.box('stoneD', [s > 0 ? W / 2 + 0.08 : -W / 2 - 0.11, 0, z], [s > 0 ? W / 2 + 0.11 : -W / 2 - 0.08, PL * (0.45 + rand() * 0.15), z1])
    }

    // Long walls (±X): vertical boards up to the eaves.
    const nL = Math.max(8, Math.round(D / 0.3))
    for (const s of [-1, 1]) {
      for (let i = 0; i < nL; i++) {
        const z0 = -D / 2 + (i * D) / nL, z1 = -D / 2 + ((i + 1) * D) / nL
        const x0 = s > 0 ? W / 2 - BT : -W / 2, x1 = s > 0 ? W / 2 : -W / 2 + BT
        B.box(`wall${shade()}`, [x0, PL, z0], [x1, EH, z1], null, [0])
      }
    }
    // Gable walls (±Z): an even count, so a seam sits under the ridge; tops follow the roof.
    const nG = Math.max(8, Math.round(W / 0.3 / 2) * 2)
    const topAt = (x) => EH + (W / 2 - Math.abs(x)) * tanP
    for (const s of [-1, 1]) {
      for (let i = 0; i < nG; i++) {
        const x0 = -W / 2 + BT + (i * (W - 2 * BT)) / nG, x1 = -W / 2 + BT + ((i + 1) * (W - 2 * BT)) / nG
        const z0 = s > 0 ? D / 2 - BT : -D / 2, z1 = s > 0 ? D / 2 : -D / 2 + BT
        B.box(`wall${shade()}`, [x0, PL, z0], [x1, EH, z1], (x) => topAt(x), [0])
      }
    }
    // Corner posts over the board ends.
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * (W / 2 - 0.05), z = sz * (D / 2 - 0.05)
      B.box('trim', [x - 0.08, PL, z - 0.08], [x + 0.08, EH, z + 0.08])
    }
    // Sill plate along the top of the plinth.
    B.box('trimD', [-W / 2 - 0.02, PL, -D / 2 - 0.02], [W / 2 + 0.02, PL + 0.08, D / 2 + 0.02], null, [0])

    // Door and windows: a panel proud of the boards with a frame round it.
    // Corners may come in any order: faces are wound against the solid's centre.
    const framed = (key, axis, s, c, w, h, y0, cross) => {
      // axis 'z': on a gable wall at z = s*D/2, centred at x = c; axis 'x': on a long wall at x = s*W/2.
      const face = s * (axis === 'z' ? D / 2 : W / 2)
      const put = (k, a0, a1, y_0, y_1, d0, d1) => axis === 'z'
        ? B.box(k, [a0, y_0, face + s * d0], [a1, y_1, face + s * d1])
        : B.box(k, [face + s * d0, y_0, a0], [face + s * d1, y_1, a1])
      const f = 0.08
      put(key, c - w / 2, c + w / 2, y0, y0 + h, -0.01, 0.02)
      put('trim', c - w / 2 - f, c - w / 2, y0, y0 + h + f, -0.01, 0.05)
      put('trim', c + w / 2, c + w / 2 + f, y0, y0 + h + f, -0.01, 0.05)
      put('trim', c - w / 2 - f, c + w / 2 + f, y0 + h, y0 + h + f, -0.01, 0.05)
      if (key !== 'door') put('trim', c - w / 2 - f, c + w / 2 + f, y0 - f, y0, -0.01, 0.09) // sill
      if (cross) {
        put('trim', c - 0.025, c + 0.025, y0, y0 + h, -0.01, 0.035)
        put('trim', c - w / 2, c + w / 2, y0 + h / 2 - 0.025, y0 + h / 2 + 0.025, -0.01, 0.035)
      }
    }
    framed('door', 'z', 1, -W * 0.22, 0.78, 1.72, PL + 0.08, false)
    framed('glass', 'z', 1, W * 0.24, 0.72, 0.68, PL + 0.95, true)
    framed('glass', 'z', 1, 0, 0.42, 0.42, EH + 0.22, true) // loft window in the gable
    framed('glass', 'x', 1, D * 0.34, 0.66, 0.66, PL + 1.0, true)
    framed('glass', 'x', -1, 0, 0.66, 0.66, PL + 1.0, true)
    framed('glass', 'z', -1, 0, 0.66, 0.66, PL + 1.0, true)

    // Roof: per slope, a deck slab from the ridge out over the eaves, then shingle rows.
    const cosP = Math.cos(PITCH), sinP = Math.sin(PITCH)
    const Ls = (W / 2 + OH) / cosP // slope length, ridge to eave edge
    const Zr = D / 2 + OHG
    const nR = Math.max(5, Math.round(Ls / 0.33))
    const s = (Ls + 0.03) / (nR + 0.45)
    const L = 1.45 * s, h0 = 1.05 * s, lift = TT * 1.3
    const nC = Math.max(5, Math.round((2 * Zr) / 0.5))
    const tw = (2 * Zr) / nC
    for (const sg of [-1, 1]) {
      const d = V(sg * cosP, -sinP, 0) // down the slope
      const n = V(sg * sinP, cosP, 0) // out of the roof
      const R0 = V(0, RH, 0)
      const P = (u, v, nn) => R0.clone().addScaledVector(d, v).addScaledVector(n, nn).setZ(u)
      // Deck slab (its ridge end is mitred to the vertical centre plane).
      const rid = (nn) => R0.clone().addScaledVector(n, nn).setX(0).setY(RH + nn / cosP)
      B.hex('slab', [
        rid(0).setZ(-Zr), P(-Zr, Ls, 0), P(Zr, Ls, 0), rid(0).setZ(Zr),
        rid(SLAB).setZ(-Zr), P(-Zr, Ls, SLAB), P(Zr, Ls, SLAB), rid(SLAB).setZ(Zr),
      ])
      for (let r = 0; r < nR; r++) {
        const v0 = r * s
        const off = r % 2 ? tw / 2 : 0
        for (let c = -1; c <= nC; c++) {
          const uc = -Zr + tw / 2 + c * tw + off
          const poly = clipU([[uc - tw / 2, 0], [uc + tw / 2, 0], [uc + tw / 2, h0], [uc, L], [uc - tw / 2, h0]], -Zr, Zr)
          if (poly.length < 3) continue
          const key = `roof${shade()}`
          const bot = poly.map(([u, v]) => P(u, v0 + v, SLAB + lift * (v / L)))
          const top = poly.map(([u, v]) => P(u, v0 + v, SLAB + TT + lift * (v / L)))
          const inside = top.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / top.length).addScaledVector(n, -TT / 2)
          for (let k = 1; k < top.length - 1; k++) B.tri(key, top[0], top[k], top[k + 1], inside)
          // Only the lower edges show: the top is under the row above, the sides butt neighbours.
          poly.forEach(([u, v], k) => {
            const k2 = (k + 1) % poly.length
            const [u2, v2] = poly[k2]
            if (Math.min(v, v2) < h0 - 1e-6 || Math.abs(u - u2) < 1e-6) return
            B.tri(key, bot[k], bot[k2], top[k2], inside)
            B.tri(key, bot[k], top[k2], top[k], inside)
          })
        }
      }
      // Barge boards along both gable edges, standing proud of the shingles.
      for (const sz of [-1, 1]) {
        const z0 = sz * Zr - (sz > 0 ? 0 : 0.07), z1 = z0 + 0.07
        B.hex('barge', [
          rid(-0.06).setZ(z0), P(z0, Ls + 0.02, -0.06), P(z1, Ls + 0.02, -0.06), rid(-0.06).setZ(z1),
          rid(SLAB + TT + 0.09).setZ(z0), P(z0, Ls + 0.02, SLAB + TT + 0.09), P(z1, Ls + 0.02, SLAB + TT + 0.09), rid(SLAB + TT + 0.09).setZ(z1),
        ])
      }
    }
    // Ridge beam: a square log turned 45 degrees, capping both slopes.
    {
      const yc = RH + (SLAB + TT) / cosP + 0.03, r = 0.15, z0 = -Zr - 0.1, z1 = Zr + 0.1
      const sq = [[0, r], [r, 0], [0, -r], [-r, 0]]
      B.hex('ridge', [...sq.map(([x, y]) => V(x, yc + y, z0)), ...sq.map(([x, y]) => V(x, yc + y, z1))])
    }

    // Porch: deck boards across the front, joists and posts, railings, two block steps.
    if (porch) {
      const zf = D / 2 + PORCH_D, xl = -W / 2 - 0.12, xr = W / 2 + 0.12
      const nb = 6
      for (let i = 0; i < nb; i++) {
        const z0 = D / 2 + 0.02 + (i * (PORCH_D - 0.02)) / nb, z1 = D / 2 + 0.02 + ((i + 1) * (PORCH_D - 0.02)) / nb - 0.015
        B.box(i % 2 ? 'deck' : 'deckB', [xl, PL - 0.05, z0], [xr, PL, z1], null, [0])
      }
      B.box('trimD', [xl, PL - 0.2, zf - 0.08], [xr, PL - 0.05, zf], null, [0]) // front joist
      for (const x of [xl, xr - 0.08]) B.box('trimD', [x, PL - 0.2, D / 2], [x + 0.08, PL - 0.05, zf], null, [0])
      const RAIL = 0.78
      const post = (x, z) => B.box('trim', [x - 0.055, 0, z - 0.055], [x + 0.055, PL + RAIL + 0.06, z + 0.055], null, [0])
      const xs = xl + STEP_W // the step opening runs from xl to xs along the front
      ;[[xl + 0.055, zf - 0.055], [xs, zf - 0.055], [xr - 0.055, zf - 0.055], [xl + 0.055, D / 2 + 0.08], [xr - 0.055, D / 2 + 0.08], [(xs + xr) / 2, zf - 0.055]].forEach(([x, z]) => post(x, z))
      const rail = (a, b, y, h) => B.box('trim', [Math.min(a[0], b[0]) - 0.035, y, Math.min(a[1], b[1]) - 0.035], [Math.max(a[0], b[0]) + 0.035, y + h, Math.max(a[1], b[1]) + 0.035], null)
      const runs = [[[xs, zf - 0.055], [xr - 0.055, zf - 0.055]], [[xl + 0.055, D / 2 + 0.08], [xl + 0.055, zf - 0.055]], [[xr - 0.055, D / 2 + 0.08], [xr - 0.055, zf - 0.055]]]
      for (const [a, b] of runs) {
        rail(a, b, PL + RAIL, 0.07) // hand rail
        rail(a, b, PL + 0.3, 0.05) // mid rail
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nB = Math.max(1, Math.floor(len / 0.32))
        for (let i = 1; i < nB; i++) { // balusters
          const t = i / nB, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t
          B.box('trim', [x - 0.022, PL, z - 0.022], [x + 0.022, PL + RAIL, z + 0.022], null, [0, 1])
        }
      }
      // Two steps down from the opening.
      B.box('deck', [xl + 0.11, 0, zf], [xs - 0.055, PL * 0.66, zf + 0.3], null, [0])
      B.box('deckB', [xl + 0.11, 0, zf + 0.3], [xs - 0.055, PL * 0.33, zf + 0.6], null, [0])
    }
    return B.build()
  }, [W, D, height, porch, seed])

  const wallTints = { walla: tint(wallColor, 0.05), wallb: wallColor, wallc: tint(wallColor, -0.07) }
  const colors = {
    ...wallTints,
    trim: trimColor, trimD: tint(trimColor, -0.06), ridge: tint(trimColor, 0.04),
    deck: tint(trimColor, 0.05), deckB: tint(trimColor, 0.01),
    roofa: tint(roofColor, 0.04), roofb: roofColor, roofc: tint(roofColor, -0.04),
    slab: tint(roofColor, -0.12), barge: tint(roofColor, -0.09),
    stone: stoneColor, stoneD: tint(stoneColor, -0.07),
    door: doorColor, glass: '#3b2a24',
  }
  const wallX = W / 2 + 0.8
  return (
    <group {...props}>
      {Object.entries(geo).map(([k, g]) => <Part key={k} color={colors[k]} geometry={g} />)}
      {wheel && (
        <WaterWheel woodColor={wheelColor} spin={spin} position={[wallX, 0, -D * 0.08]} rotation={[0, Math.PI / 2, 0]} />
      )}
    </group>
  )
}
