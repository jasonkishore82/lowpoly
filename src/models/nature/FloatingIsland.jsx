/**
 * Floating Island: a sky island with a snowy mountain top and a rock underside that tapers
 * to a blunt point.
 *
 * Built as one closed polar mesh over an irregular oval outline:
 *  - Top: rings from the rim to the centre. Height is the highest of a low dome and one cone
 *    per peak (main peak just behind the centre, a second beside it, three low knolls), so
 *    ridges form where cones meet. The nearest grid point is snapped onto each apex to keep
 *    the peaks sharp; the rest is jittered, and quad diagonals alternate at random.
 *  - Rim: a short brown cliff band straight down from the edge.
 *  - Underside: five shrinking, jittered rings and an off-centre tip.
 * Each face is painted: snow on upward faces of the slopes (lavender where it faces away from
 * the light), rock on steep faces, summits and the rim zone, slate below getting darker with
 * depth. The tip sits on y = 0; the island faces +Z with its main peak towards the back.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { paintedGeometry, centroid } from '@/lib/creature'
import { topSurface, sideStrip } from '@/lib/terrain'

export const meta = {
  name: 'Floating Island',
  category: 'Nature',
  tags: ['island', 'floating', 'sky', 'mountain', 'snow', 'terrain', 'sky-island'],
  description: 'Faceted sky island with snowy peaks on top and a rock underside tapering to a point.',
  reference: '/references/sky-island.png',
  params: {
    rockColor: { type: 'color', default: '#b5715a', label: 'Rock' },
    snowColor: { type: 'color', default: '#ecebf3', label: 'Snow' },
    shadeColor: { type: 'color', default: '#b8b2d6', label: 'Snow shade' },
    undersideColor: { type: 'color', default: '#6f7d8a', label: 'Underside' },
    peakHeight: { type: 'number', min: 0.8, max: 3.5, step: 0.05, default: 2.6, label: 'Peak height' },
    snow: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.55, label: 'Snow cover' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const N = 40 // segments around
const RX = 4.3 // half width (X)
const RZ = 3.5 // half depth (Z)
const RIM = 0.3 // height of the rim edge
const CLIFF = -0.05 // mean bottom of the brown cliff band
const SPACING = 0.55 // interior point spacing of the top surface
// Underside rings: radius fraction and depth below the cliff band.
const UNDER = [[0.95, 0.4], [0.82, 1.05], [0.63, 1.7], [0.42, 2.3], [0.2, 2.8]]
const TIP = 3.2
const LIGHT = new THREE.Vector2(-0.77, 0.64) // light comes from the front-left

function islandTris(peakH, snowAmt, seed, colors) {
  const rand = seeded(seed * 97 + 11)
  const jit = (a) => (rand() - 0.5) * 2 * a
  // Irregular rim, smoothed so the outline stays convex enough for the triangulation.
  const raw = Array.from({ length: N }, () => jit(0.07))
  const outline = raw.map((v, i) => 1 + (v + raw[(i + 1) % N] + raw[(i + N - 1) % N]) / 3)

  const peaks = [
    [0.5, -0.8, 1, 2.9], [-1.4, -0.35, 0.74, 2.2], [1.9, 0.6, 0.4, 1.6], [-2.4, 1.2, 0.3, 1.4], [0.1, 1.7, 0.26, 1.3],
  ].map(([x, z, h, r]) => ({ x: x + jit(0.3), z: z + jit(0.3), h: RIM + peakH * h, r: r * (0.8 + 0.2 * peakH / 2.6) }))

  const heightAt = (x, z) => {
    const f = Math.min(1, Math.hypot(x / RX, z / RZ))
    let h = RIM + 0.5 * (1 - f * f) * (peakH / 2.6)
    for (const p of peaks) h = Math.max(h, p.h * (1 - Math.hypot(x - p.x, z - p.z) / p.r))
    return h
  }

  // Top surface: rim ring first (indices 0..N-1, in order), then the apexes, then a jittered grid.
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2
    return { x: Math.cos(a) * RX * outline[i], z: Math.sin(a) * RZ * outline[i], rim: true }
  })
  peaks.forEach((p) => pts.push({ x: p.x, z: p.z, apex: p.h }))
  for (let gz = -RZ; gz <= RZ; gz += SPACING * 0.87) {
    const row = Math.round(gz / (SPACING * 0.87))
    for (let gx = -RX + (row & 1 ? SPACING / 2 : 0); gx <= RX; gx += SPACING) {
      const x = gx + jit(SPACING * 0.3), z = gz + jit(SPACING * 0.3)
      if (Math.hypot(x / RX, z / RZ) > 0.93) continue
      if (peaks.some((p) => Math.hypot(x - p.x, z - p.z) < SPACING * 0.6)) continue
      pts.push({ x, z })
    }
  }
  const topV = pts.map((p) => {
    if (p.rim) return new THREE.Vector3(p.x, RIM + jit(0.08), p.z)
    if (p.apex) return new THREE.Vector3(p.x, p.apex, p.z)
    const h = heightAt(p.x, p.z)
    return new THREE.Vector3(p.x, h + jit(0.08 + 0.06 * (h - RIM)), p.z)
  })
  const rim = topV.slice(0, N)

  // Cliff band (uneven) and underside rings.
  const cliff = rim.map((v) => new THREE.Vector3(v.x * 1.01, CLIFF + jit(0.14), v.z * 1.01))
  const under = UNDER.map(([s, d]) => Array.from({ length: N }, (_, i) => {
    const a = ((i + jit(0.25)) / N) * Math.PI * 2
    const r = s * outline[i] * (1 + jit(0.1))
    return new THREE.Vector3(Math.cos(a) * RX * r, CLIFF - d + jit(0.16), Math.sin(a) * RZ * r)
  }))
  const tip = new THREE.Vector3(0.3, CLIFF - TIP, -0.2)

  const tris = []
  // Top: Delaunay over the plan (dropping triangles outside the rim), normals up.
  for (const v of topSurface(pts, topV, N)) tris.push({ v, kind: 'top' })
  // Sides: upper ring to lower ring, normals out.
  sideStrip(rim, cliff, 'cliff', rand, tris)
  sideStrip(cliff, under[0], 'under', rand, tris)
  for (let k = 0; k < under.length - 1; k++) sideStrip(under[k], under[k + 1], 'under', rand, tris)
  const last = under[under.length - 1]
  for (let i = 0; i < N; i++) tris.push({ v: [last[i], last[(i + 1) % N], tip], kind: 'under' })

  // Paint.
  const prand = seeded(seed * 5 + 3)
  const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
  const cliffColor = new THREE.Color(colors.rock).multiplyScalar(0.82).getStyle()
  const slate = new THREE.Color(colors.under)
  const dark = slate.clone().multiplyScalar(0.7)
  const tmp = new THREE.Color()
  const paint = (t) => {
    if (t.kind === 'cliff') return cliffColor
    const c = centroid(t)
    if (t.kind === 'under') {
      const depth = Math.min(1, Math.max(0, (CLIFF - c.y) / TIP))
      return tmp.copy(slate).lerp(dark, depth).getStyle()
    }
    n.crossVectors(e1.subVectors(t.v[1], t.v[0]), e2.subVectors(t.v[2], t.v[0])).normalize()
    const rel = (c.y - RIM) / peakH // 0 at the rim, 1 at the main summit
    const edge = Math.hypot(c.x / RX, c.z / RZ) // 0 centre, ~1 rim
    // Smooth patch noise so snow lies in connected fields, plus a little per-face variety.
    const patch = Math.sin(c.x * 1.1 + seed) * Math.cos(c.z * 1.3 - seed * 0.7) + 0.5 * Math.sin((c.x + c.z) * 2.1 + seed * 1.9)
    const thr = 0.9 - snowAmt * 0.45 - rel * 0.12 - patch * 0.12 + (prand() - 0.5) * 0.1
    const snowy = snowAmt > 0 && n.y > thr && rel > 0.06 + prand() * 0.12 && rel < 0.8 && edge < 0.84 + prand() * 0.06
    if (!snowy) return colors.rock
    const away = n.x * LIGHT.x + n.z * LIGHT.y
    return away < -0.1 ? colors.shade : colors.snow
  }
  return { tris, paint }
}

export default function FloatingIsland({
  rockColor = '#b5715a', snowColor = '#ecebf3', shadeColor = '#b8b2d6', undersideColor = '#6f7d8a',
  peakHeight = 2.6, snow = 0.55, seed = 4, ...props
}) {
  const geo = useGeometry(() => {
    const { tris, paint } = islandTris(peakHeight, snow, seed, {
      rock: rockColor, snow: snowColor, shade: shadeColor, under: undersideColor,
    })
    const g = paintedGeometry(tris, paint, { tone: 0.06, seed })
    g.computeBoundingBox()
    g.translate(0, -g.boundingBox.min.y, 0) // tip on the ground
    g.computeBoundingSphere()
    return g
  }, [peakHeight, snow, seed, rockColor, snowColor, shadeColor, undersideColor])
  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo} material={{ vertexColors: true }} />
    </group>
  )
}
