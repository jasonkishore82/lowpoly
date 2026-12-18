/**
 * Helpers for faceted creatures: lofts of rings along paths in the YZ plane
 * (the animal faces +Z, its spine runs along Z), painted per triangle.
 *
 * A section is { x?, y, z, a, b, sq? }: centre, half-width across (a, along X)
 * and half-height (b, along the section's "up", which is the path tangent
 * turned 90 degrees towards the back of the animal). sq < 1 squares it off.
 */
import * as THREE from 'three'
import { seeded } from './geometry'

/** Rings of points, one per section, oriented by the path. */
export function loftRings(sections, segs) {
  const n = sections.length
  return sections.map((s, i) => {
    const p = sections[Math.max(0, i - 1)], q = sections[Math.min(n - 1, i + 1)]
    let ty = q.y - p.y, tz = q.z - p.z
    const l = Math.hypot(ty, tz) || 1
    ty /= l; tz /= l
    const [uy, uz] = s.up ?? [tz, -ty]
    const e = s.sq ?? 1
    const ring = []
    for (let k = 0; k < segs; k++) {
      const f = (k / segs) * Math.PI * 2
      const c = Math.cos(f), sn = Math.sin(f)
      const cx = Math.sign(c) * Math.pow(Math.abs(c), e)
      const sy = Math.sign(sn) * Math.pow(Math.abs(sn), e)
      ring.push(new THREE.Vector3((s.x ?? 0) + cx * s.a, s.y + sy * s.b * uy, s.z + sy * s.b * uz))
    }
    ring.centre = new THREE.Vector3(s.x ?? 0, s.y, s.z)
    return ring
  })
}

/** Moves shared ring points by a seeded amount so the surface facets. Same point, same offset. */
export function jitterRings(rings, amount, seed, skipEnds = false) {
  const rand = seeded(seed)
  rings.forEach((ring, i) => {
    if (skipEnds && (i === 0 || i === rings.length - 1)) return
    for (const v of ring) {
      v.x += (rand() - 0.5) * 2 * amount
      v.y += (rand() - 0.5) * 2 * amount
      v.z += (rand() - 0.5) * 2 * amount
    }
  })
  return rings
}

/**
 * Triangles of a lofted skin, with optional end caps. Each triangle is wound
 * to face away from its section centre, so no face is inside out.
 * tipStart / tipEnd: how far each cap's centre pokes out (0 = flat, e.g. a hoof on the ground).
 * Returns [{ v: [a, b, c], i, k, cap }] where i is the section strip and k the segment.
 */
export function skin(rings, { capStart = true, capEnd = true, tipStart = 0.25, tipEnd = 0.25 } = {}) {
  const tris = []
  const segs = rings[0].length
  const push = (a, b, c, centre, meta) => {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a))
    const mid = new THREE.Vector3().add(a).add(b).add(c).divideScalar(3)
    if (n.dot(mid.sub(centre)) < 0) [b, c] = [c, b]
    tris.push({ v: [a, b, c], ...meta })
  }
  for (let i = 0; i < rings.length - 1; i++) {
    const r0 = rings[i], r1 = rings[i + 1]
    const centre = new THREE.Vector3().addVectors(r0.centre, r1.centre).multiplyScalar(0.5)
    for (let k = 0; k < segs; k++) {
      const k1 = (k + 1) % segs
      push(r0[k], r0[k1], r1[k1], centre, { i, k })
      push(r0[k], r1[k1], r1[k], centre, { i, k })
    }
  }
  const cap = (ring, other, i, tipOut) => {
    const tip = ring.centre.clone().add(tipOut)
    const inside = other.centre
    for (let k = 0; k < segs; k++) push(ring[k], ring[(k + 1) % segs], tip, inside, { i, k, cap: true })
  }
  if (capStart) cap(rings[0], rings[1], 0, new THREE.Vector3().subVectors(rings[0].centre, rings[1].centre).multiplyScalar(tipStart))
  if (capEnd) {
    const L = rings.length
    cap(rings[L - 1], rings[L - 2], L - 2, new THREE.Vector3().subVectors(rings[L - 1].centre, rings[L - 2].centre).multiplyScalar(tipEnd))
  }
  return tris
}

/**
 * Non-indexed geometry with one flat colour per triangle. `paint(tri)` returns
 * a colour; `tone` adds a small seeded lightness change per face, like hand-
 * painted facets.
 */
export function paintedGeometry(tris, paint, { tone = 0.05, seed = 1 } = {}) {
  const rand = seeded(seed)
  const pos = new Float32Array(tris.length * 9)
  const col = new Float32Array(tris.length * 9)
  const c = new THREE.Color()
  tris.forEach((t, n) => {
    c.set(paint(t))
    const f = 1 + (rand() - 0.5) * 2 * tone
    c.r = Math.min(1, c.r * f); c.g = Math.min(1, c.g * f); c.b = Math.min(1, c.b * f)
    t.v.forEach((v, j) => {
      pos.set([v.x, v.y, v.z], n * 9 + j * 3)
      col.set([c.r, c.g, c.b], n * 9 + j * 3)
    })
  })
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.computeVertexNormals()
  g.computeBoundingSphere()
  return g
}

/** Centroid of a triangle record. */
export const centroid = (t) => new THREE.Vector3().add(t.v[0]).add(t.v[1]).add(t.v[2]).divideScalar(3)

/** Triangle records ({ v: [a, b, c] }) of any geometry, for `paintedGeometry()`. */
export function trisOf(geometry) {
  const g = geometry.index ? geometry.toNonIndexed() : geometry
  const p = g.attributes.position
  const out = []
  for (let i = 0; i < p.count; i += 3) out.push({ v: [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(p, i + j)) })
  return out
}
