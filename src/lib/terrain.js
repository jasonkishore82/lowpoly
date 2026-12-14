/**
 * Terrain helpers shared by the island models: a 2D Delaunay triangulation for faceted ground
 * surfaces (irregular facets, no polar-grid star at the centre) and a point-in-polygon test.
 */

/** Bowyer-Watson Delaunay triangulation of 2D points [{x, z}]; returns index triples. */
export function delaunay(pts) {
  const big = 1e3
  const P = [...pts, { x: -big, z: -big }, { x: big, z: -big }, { x: 0, z: big }]
  const n = pts.length
  const circ = (a, b, c) => {
    const A = P[a], B = P[b], C = P[c]
    const d = 2 * (A.x * (B.z - C.z) + B.x * (C.z - A.z) + C.x * (A.z - B.z))
    const a2 = A.x * A.x + A.z * A.z, b2 = B.x * B.x + B.z * B.z, c2 = C.x * C.x + C.z * C.z
    const x = (a2 * (B.z - C.z) + b2 * (C.z - A.z) + c2 * (A.z - B.z)) / d
    const z = (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / d
    return { x, z, r2: (A.x - x) ** 2 + (A.z - z) ** 2 }
  }
  let tris = [{ t: [n, n + 1, n + 2], c: circ(n, n + 1, n + 2) }]
  for (let i = 0; i < n; i++) {
    const p = P[i]
    const bad = [], keep = []
    for (const tr of tris) ((p.x - tr.c.x) ** 2 + (p.z - tr.c.z) ** 2 < tr.c.r2 ? bad : keep).push(tr)
    const edges = new Map()
    for (const { t } of bad) {
      for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]]) {
        const k = a < b ? `${a},${b}` : `${b},${a}`
        edges.set(k, edges.has(k) ? null : [a, b])
      }
    }
    for (const e of edges.values()) if (e) keep.push({ t: [e[0], e[1], i], c: circ(e[0], e[1], i) })
    tris = keep
  }
  return tris.map((tr) => tr.t).filter((t) => t.every((k) => k < n))
}

/** Even-odd test: is (x, z) inside the closed polygon [{x, z}]? */
export function insidePolygon(poly, x, z) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j]
    if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) c = !c
  }
  return c
}

/**
 * Triangulate a top surface: `pts` are plan points whose first `rimCount` entries are the rim
 * polygon in order; `verts` are the matching 3D vertices. Triangles outside the rim are dropped
 * and every triangle is wound so its normal faces up. Returns arrays of 3 vertices.
 */
export function topSurface(pts, verts, rimCount) {
  const rim = pts.slice(0, rimCount)
  const out = []
  for (const [a, b, c] of delaunay(pts)) {
    if (a < rimCount && b < rimCount && c < rimCount &&
      !insidePolygon(rim, (pts[a].x + pts[b].x + pts[c].x) / 3, (pts[a].z + pts[b].z + pts[c].z) / 3)) continue
    const up = (pts[b].z - pts[a].z) * (pts[c].x - pts[a].x) - (pts[b].x - pts[a].x) * (pts[c].z - pts[a].z)
    out.push(up > 0 ? [verts[a], verts[b], verts[c]] : [verts[a], verts[c], verts[b]])
  }
  return out
}

/**
 * Join an upper ring A to a lower ring B (same length, same angular order) with outward-facing
 * triangles; diagonals alternate at random for irregular facets. Pushes {v, kind} records.
 */
export function sideStrip(A, B, kind, rand, out) {
  const N = A.length
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N
    if (rand() < 0.5) out.push({ v: [A[i], A[j], B[i]], kind }, { v: [A[j], B[j], B[i]], kind })
    else out.push({ v: [A[i], A[j], B[j]], kind }, { v: [A[i], B[j], B[i]], kind })
  }
}
