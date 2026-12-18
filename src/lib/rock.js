import * as THREE from 'three'
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js'

/**
 * Faceted solids from point clouds: rocks, boulders, slabs and foliage clumps.
 *
 * A convex hull over a few jittered points gives the flat-faceted low-poly look with no
 * holes and no inside-out faces. Points below the ground are lifted to y = 0 first, so every
 * hull that reaches the ground stands on a flat base (no part ever sinks under y = 0).
 * Concave shapes (crags, mountains, clusters) are several overlapping hulls.
 */

/** Convex hull of points as flat-shaded non-indexed geometry. Points with y < 0 go to y = 0. */
export function hull(points, { ground = true } = {}) {
  const pts = points.map((p) => (ground && p.y < 0 ? new THREE.Vector3(p.x, 0, p.z) : p))
  const g = new ConvexGeometry(pts)
  const ng = g.index ? g.toNonIndexed() : g
  ng.computeVertexNormals()
  return ng
}

/** Jittered points on an ellipsoid (Fibonacci spiral), centre c, radii [rx, ry, rz]. */
export function blobPoints(rand, c, [rx, ry, rz], n = 18, rough = 0.18) {
  const out = []
  const ga = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n
    const r = Math.sqrt(1 - y * y)
    const t = i * ga + rand() * 0.6
    const k = 1 + (rand() - 0.5) * 2 * rough
    out.push(new THREE.Vector3(c[0] + Math.cos(t) * r * rx * k, c[1] + y * ry * k, c[2] + Math.sin(t) * r * rz * k))
  }
  return out
}

/**
 * Points of a chamfered box between min and max, each corner cut by `cut` (fraction of the
 * smallest side) and jittered by `jit` (fraction of each side). Blocky stones, slabs, bricks.
 */
export function boxPoints(rand, min, max, { cut = 0.18, jit = 0.06, flatBottom = true } = {}) {
  const size = [0, 1, 2].map((i) => max[i] - min[i])
  const c = Math.min(...size) * cut
  const out = []
  for (const sx of [0, 1]) for (const sy of [0, 1]) for (const sz of [0, 1]) {
    const corner = [sx ? max[0] : min[0], sy ? max[1] : min[1], sz ? max[2] : min[2]]
    const inward = [sx ? -1 : 1, sy ? -1 : 1, sz ? -1 : 1]
    for (let a = 0; a < 3; a++) {
      const p = corner.slice()
      p[a] += inward[a] * c
      for (let k = 0; k < 3; k++) {
        if (flatBottom && k === 1 && !sy) continue // keep the base flat
        p[k] += (rand() - 0.5) * 2 * jit * size[k]
      }
      out.push(new THREE.Vector3(...p))
    }
  }
  return out
}

/** Triangle list (Vector3 triples) to flat-shaded geometry. */
export function trisGeometry(points) {
  const g = new THREE.BufferGeometry().setFromPoints(points)
  g.computeVertexNormals()
  return g
}

/**
 * A tapered `sides`-sided prism from a (radius ra) to b (radius rb), pushed as triangles into
 * `out`. Both ends run a little past the joint so bent chains never open a gap; the far end is
 * capped. Branches, twigs, roots.
 */
export function limb(out, a, b, ra, rb, { sides = 5, twist = 0, overrun = 0.9, capStart = false } = {}) {
  const dir = new THREE.Vector3().subVectors(b, a)
  const len = dir.length()
  if (len < 1e-6) return
  dir.divideScalar(len)
  const A = a.clone().addScaledVector(dir, -ra * overrun)
  const B = b.clone().addScaledVector(dir, rb * overrun)
  const side = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
  const u = new THREE.Vector3().crossVectors(dir, side).normalize()
  const v = new THREE.Vector3().crossVectors(dir, u)
  const ring = (p, r) => Array.from({ length: sides }, (_, k) => {
    const t = (k / sides) * Math.PI * 2 + twist
    return p.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(v, Math.sin(t) * r)
  })
  const P = ring(A, ra), Q = ring(B, rb)
  for (let k = 0; k < sides; k++) {
    const k2 = (k + 1) % sides
    out.push(P[k], P[k2], Q[k], P[k2], Q[k2], Q[k])
  }
  for (let k = 1; k < sides - 1; k++) out.push(Q[0], Q[k], Q[k + 1])
  if (capStart) for (let k = 1; k < sides - 1; k++) out.push(P[0], P[k + 1], P[k])
}

/** Clamp every vertex of a geometry to y >= 0 (after baking parts to world space). */
export function clampGround(g) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, 0)
  p.needsUpdate = true
  g.computeVertexNormals()
  return g
}

/**
 * Faceted mound over a lobed outline: rings at radius fractions `fracs` (0 < f <= 1, the last
 * one is the ground ring at y = 0) around a centre point, closed by a fan at the centre.
 * `outline(a)` gives the ground radius at angle a; `height(f, a, x, z)` the height of a ring
 * point. Points are jittered (`jr` of the radius, `jy` of the height) except the ground ring,
 * which stays flat on y = 0. Rings are staggered half a step, so the facets do not line up.
 */
export function polarMound({ rand, seg = 24, fracs, outline, height, centre = [0, 0], apex, jr = 0.05, jy = 0.05 }) {
  const rings = fracs.map((f, k) => {
    const last = k === fracs.length - 1
    return Array.from({ length: seg }, (_, i) => {
      const a = ((i + (k % 2) * 0.5) / seg) * Math.PI * 2
      const r = outline(a) * f * (last ? 1 : 1 + (rand() - 0.5) * 2 * jr)
      const x = centre[0] + Math.cos(a) * r, z = centre[1] + Math.sin(a) * r
      const h = last ? 0 : height(f, a, x, z)
      return new THREE.Vector3(x, last ? 0 : Math.max(0, h * (1 + (rand() - 0.5) * 2 * jy)), z)
    })
  })
  const top = new THREE.Vector3(centre[0], apex, centre[1])
  const tris = []
  for (let i = 0; i < seg; i++) tris.push(top, rings[0][(i + 1) % seg], rings[0][i])
  for (let k = 0; k < rings.length - 1; k++) {
    const A = rings[k], B = rings[k + 1]
    for (let i = 0; i < seg; i++) {
      const j = (i + 1) % seg
      // Rings are staggered by half a step: on even k, B[i] sits between A[i] and A[j];
      // on odd k, A[i] sits between B[i] and B[j].
      if (k % 2 === 0) tris.push(A[i], A[j], B[i], A[j], B[j], B[i])
      else tris.push(A[i], B[j], B[i], A[i], A[j], B[j])
    }
  }
  // Base, so the solid is closed from below.
  const L = rings[rings.length - 1]
  const c = new THREE.Vector3(centre[0], 0, centre[1])
  for (let i = 0; i < seg; i++) tris.push(c, L[i], L[(i + 1) % seg])
  return trisGeometry(tris)
}

/**
 * Where a ray from a point inside a convex hull (from `hull()`) leaves it: { point, normal }.
 * Used to sit things exactly on a faceted surface (berries on a bush, snow on a rock).
 */
export function hullRay(geo, origin, dir) {
  const p = geo.attributes.position
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  const n = new THREE.Vector3()
  let best = Infinity, bestN = null
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2)
    n.subVectors(b, a).cross(c.clone().sub(a))
    if (n.lengthSq() < 1e-12) continue
    n.normalize()
    const den = n.dot(dir)
    if (den <= 1e-9) continue
    const t = n.dot(a.clone().sub(origin)) / den
    if (t >= 0 && t < best) { best = t; bestN = n.clone() }
  }
  if (!bestN) return null
  return { point: origin.clone().addScaledVector(dir, best), normal: bestN }
}

/** True when point q is inside a convex hull (from `hull()`), with `margin` of slack. */
export function insideHull(geo, q, margin = 0) {
  const p = geo.attributes.position
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3()
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2)
    const n = new THREE.Vector3().subVectors(b, a).cross(c.clone().sub(a))
    if (n.lengthSq() < 1e-12) continue
    if (n.normalize().dot(q.clone().sub(a)) > margin) return false
  }
  return true
}

/**
 * Flat strokes along a 2D path [[x, y], ...] in the plane z, `w` wide, pushed as triangles into
 * `out`. Each stroke overlaps the next a little so bends never show a gap. Carvings and runes
 * (Rune Stone, Rune Pillar). Corner vectors are shared between triangles: clone them before
 * moving them one by one, or the shared ones move twice.
 */
export function strokeTris(out, path, w, z = 0) {
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, y0] = path[i], [x1, y1] = path[i + 1]
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1
    const nx = (-dy / L) * w / 2, ny = (dx / L) * w / 2
    const ext = w * 0.4, ux = (dx / L) * ext, uy = (dy / L) * ext // overlap the next stroke
    const a = new THREE.Vector3(x0 - ux + nx, y0 - uy + ny, z), b = new THREE.Vector3(x0 - ux - nx, y0 - uy - ny, z)
    const c = new THREE.Vector3(x1 + ux - nx, y1 + uy - ny, z), d = new THREE.Vector3(x1 + ux + nx, y1 + uy + ny, z)
    out.push(a, b, c, a, c, d)
  }
  return out
}

/** Rune glyphs as stroke paths in a 0.5 x 1 box. */
export const GLYPHS = [
  [[[0, 0], [0, 1]], [[0, 1], [0.5, 0.7]], [[0, 0.7], [0.5, 0.4]]],
  [[[0, 0], [0, 1]], [[0, 0.5], [0.5, 1]], [[0, 0.5], [0.5, 0]]],
  [[[0.25, 0], [0.25, 1]], [[0, 0.8], [0.5, 0.55]]],
  [[[0, 0], [0.5, 1]], [[0.5, 0], [0, 1]]],
  [[[0, 0], [0, 1]], [[0.5, 0], [0.5, 1]], [[0, 0.62], [0.5, 0.38]]],
  [[[0.25, 0], [0.25, 0.7]], [[0, 1], [0.25, 0.7], [0.5, 1]]],
  [[[0, 0], [0.25, 1], [0.5, 0]]],
  [[[0.25, 0], [0, 0.5], [0.25, 1], [0.5, 0.5], [0.25, 0]]],
]

/**
 * One rune glyph as stroke triangles in the XY plane, centred on the origin, gw wide and gh
 * tall, strokes gw * 0.16 thick. Corner vectors are shared: clone before transforming.
 */
export function glyphTris(glyph, gw, gh) {
  const out = []
  glyph.forEach((path) => strokeTris(out, path.map(([x, y]) => [(x - 0.25) * gw * 2, (y - 0.5) * gh]), gw * 0.16, 0))
  return out
}
