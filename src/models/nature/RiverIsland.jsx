/**
 * River Island: the main island of the watermill-island sheet. A broad faceted grass top is
 * cut by a river that enters at the back-right edge, bends across the island and pours off the
 * front edge as a waterfall. The channel has a sunken bed, steep brown soil banks and a flat
 * water surface; a log lies in the water and pale stones are scattered on the grass. Below the
 * grass a bevelled lip and a thick soil band sit over a deep, lumpy grey rock underside.
 *
 * Construction: the river is a Catmull-Rom centreline; the terrain height is a gentle grass
 * dome carved by distance to that line (bed, bank, grass). The top is a Delaunay surface of a
 * jittered grid plus extra points along the banks, so the channel edges are crisp. Lip, soil
 * and rock rings share the rim outline. The waterfall is a lofted, flattened tube that leaves
 * the front notch, bows outward and narrows as it falls. The lowest point sits on y = 0.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { paintedGeometry, centroid } from '@/lib/creature'
import { topSurface, sideStrip } from '@/lib/terrain'

export const meta = {
  name: 'River Island',
  category: 'Nature',
  tags: ['island', 'floating', 'sky', 'river', 'waterfall', 'grass', 'terrain', 'watermill-island'],
  description: 'Large floating grass island cut by a river that pours off the front edge as a waterfall.',
  reference: '/references/watermill-island.png',
  params: {
    grassColor: { type: 'color', default: '#9ad43a', label: 'Grass' },
    soilColor: { type: 'color', default: '#7a4a2e', label: 'Soil' },
    rockColor: { type: 'color', default: '#c3c6cc', label: 'Rock' },
    waterColor: { type: 'color', default: '#2bb3d9', label: 'Water' },
    waterfall: { type: 'boolean', default: true, label: 'Waterfall' },
    fall: { type: 'number', min: 1, max: 6, step: 0.1, default: 3, label: 'Waterfall length' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const N = 44 // rim points
const RX = 4.5, RZ = 3.8 // half width / half depth of the top
const W = 0.55 // river half-width at the banks
const BED = -0.38 // river bed
const WATER_Y = -0.14 // water surface
const SPACING = 0.5
const UNDER = [[0.93, 0.85], [0.8, 1.55], [0.62, 2.25], [0.42, 2.85], [0.22, 3.3]] // [radius fraction, depth]
const TIP = 3.7
// River centreline control points (plan x, z); the ends are moved onto the rim.
const RIVER = [[4.6, -0.7], [2.1, 0.05], [0.5, 1.35], [-0.35, 4.2]]

const smooth = (t) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c) }

function buildIsland(seed, waterfallOn, fall, colors) {
  const rand = seeded(seed * 53 + 17)
  const jit = (a) => (rand() - 0.5) * 2 * a
  const raw = Array.from({ length: N }, () => jit(0.07))
  const outline = raw.map((v, i) => 1 + (v + raw[(i + 1) % N] + raw[(i + N - 1) % N]) / 3)
  const outlineAt = (ang) => { // interpolated outline factor at any angle
    const u = (((ang / (Math.PI * 2)) % 1) + 1) % 1 * N
    const i = Math.floor(u) % N, t = u - Math.floor(u)
    return outline[i] * (1 - t) + outline[(i + 1) % N] * t
  }
  const ring = (f, y, i, extra = 0) => {
    const a = ((i + extra) / N) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a) * RX * f * outline[i], y, Math.sin(a) * RZ * f * outline[i])
  }
  const onRim = ([x, z], f = 0.995) => {
    const a = Math.atan2(z / RZ, x / RX)
    const o = outlineAt(a)
    return [Math.cos(a) * RX * o * f, Math.sin(a) * RZ * o * f]
  }

  // River centreline, sampled.
  const ctrl = RIVER.map((p, k) => (k === 0 || k === RIVER.length - 1 ? onRim(p) : p))
  const curve = new THREE.CatmullRomCurve3(ctrl.map(([x, z]) => new THREE.Vector3(x, 0, z)))
  const path = curve.getSpacedPoints(28)
  const distRiver = (x, z) => {
    let best = Infinity
    for (let k = 0; k < path.length - 1; k++) {
      const a = path[k], b = path[k + 1]
      const dx = b.x - a.x, dz = b.z - a.z
      const t = Math.min(1, Math.max(0, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)))
      best = Math.min(best, Math.hypot(x - a.x - t * dx, z - a.z - t * dz))
    }
    return best
  }
  const grassAt = (x, z) => {
    const f = Math.min(1, Math.hypot(x / RX, z / RZ))
    return 0.28 * (1 - f * f) + 0.07 * Math.sin(x * 1.3 + seed) * Math.cos(z * 1.1 - seed)
  }
  const heightAt = (x, z) => {
    const d = distRiver(x, z)
    return BED + (grassAt(x, z) - BED) * smooth((d - 0.55 * W) / (0.75 * W))
  }

  // Top points: rim (in order), river lines, then a jittered grid away from the river.
  const pts = []
  for (let i = 0; i < N; i++) { const v = ring(1, 0, i); pts.push({ x: v.x, z: v.z, rim: true }) }
  const isIn = (x, z) => Math.hypot(x / RX, z / RZ) < 0.93 * outlineAt(Math.atan2(z / RZ, x / RX))
  for (let k = 0; k < path.length; k++) {
    const p = path[k], q = path[Math.min(path.length - 1, k + 1)], r = path[Math.max(0, k - 1)]
    const tx = q.x - r.x, tz = q.z - r.z, tl = Math.hypot(tx, tz) || 1
    const nx = -tz / tl, nz = tx / tl
    for (const off of [0, -0.5 * W, 0.5 * W, -W, W, -1.45 * W, 1.45 * W]) {
      if (off === 0 && k % 2) continue
      const x = p.x + nx * off + jit(0.04), z = p.z + nz * off + jit(0.04)
      if (isIn(x, z)) pts.push({ x, z })
    }
  }
  for (let gz = -RZ; gz <= RZ; gz += SPACING * 0.87) {
    const row = Math.round(gz / (SPACING * 0.87))
    for (let gx = -RX + (row & 1 ? SPACING / 2 : 0); gx <= RX; gx += SPACING) {
      const x = gx + jit(SPACING * 0.3), z = gz + jit(SPACING * 0.3)
      if (!isIn(x, z) || distRiver(x, z) < 1.75 * W) continue
      pts.push({ x, z })
    }
  }
  const topV = pts.map((p) => new THREE.Vector3(p.x, heightAt(p.x, p.z) + (p.rim ? jit(0.02) : jit(0.035)), p.z))
  const rim = topV.slice(0, N)

  // Bands: grass lip, soil, rock underside, tip.
  const lip = rim.map((v, i) => ring(1.025, v.y - 0.1 + jit(0.02), i))
  const soilTop = Math.min(...rim.map((v) => v.y))
  const soil = rim.map((_, i) => ring(1.0, soilTop - 0.5 + jit(0.07), i))
  const soilBase = rim.map((_, i) => ring(0.96, soilTop - 0.62 + jit(0.05), i))
  const under = UNDER.map(([f, d]) => Array.from({ length: N }, (_, i) =>
    ring(f * (1 + jit(0.1)), soilTop - 0.62 - d + jit(0.18), i, jit(0.3))))
  const tip = new THREE.Vector3(0.6, soilTop - 0.62 - TIP, -0.3)

  const tris = []
  for (const v of topSurface(pts, topV, N)) {
    const c = centroid({ v })
    tris.push({ v, kind: distRiver(c.x, c.z) < 1.02 * W ? 'bank' : 'grass' })
  }
  sideStrip(rim, lip, 'grass', rand, tris)
  sideStrip(lip, soil, 'soil', rand, tris)
  sideStrip(soil, soilBase, 'soil', rand, tris)
  sideStrip(soilBase, under[0], 'rock', rand, tris)
  for (let k = 0; k < under.length - 1; k++) sideStrip(under[k], under[k + 1], 'rock', rand, tris)
  const last = under[under.length - 1]
  for (let i = 0; i < N; i++) tris.push({ v: [last[i], last[(i + 1) % N], tip], kind: 'rock' })

  const rock = new THREE.Color(colors.rock), dark = rock.clone().multiplyScalar(0.7), tmp = new THREE.Color()
  const depthSpan = 0.62 + TIP
  const terrain = paintedGeometry(tris, (t) => {
    if (t.kind === 'grass') return colors.grass
    if (t.kind === 'soil' || t.kind === 'bank') return colors.soil
    const depth = Math.min(1, Math.max(0, (soilTop - centroid(t).y) / depthSpan))
    return tmp.copy(rock).lerp(dark, depth).getStyle()
  }, { tone: 0.06, seed })

  // Water: a flat ribbon along the centreline, its edges tucked under the banks.
  const wTris = []
  const side = path.map((p, k) => {
    const q = path[Math.min(path.length - 1, k + 1)], r = path[Math.max(0, k - 1)]
    const tx = q.x - r.x, tz = q.z - r.z, tl = Math.hypot(tx, tz) || 1
    const nx = -tz / tl, nz = tx / tl, hw = 0.9 * W
    return [new THREE.Vector3(p.x + nx * hw, WATER_Y, p.z + nz * hw), new THREE.Vector3(p.x - nx * hw, WATER_Y, p.z - nz * hw)]
  })
  for (let k = 0; k < side.length - 1; k++) {
    const [a, b] = side[k], [c, d] = side[k + 1]
    // wind so the normal faces up
    const up = (c.x - a.x) * (b.z - a.z) - (c.z - a.z) * (b.x - a.x)
    if (up > 0) wTris.push({ v: [a, c, b] }, { v: [b, c, d] })
    else wTris.push({ v: [a, b, c] }, { v: [b, d, c] })
  }

  // Waterfall: lofted flattened tube from the front notch, bowing out and narrowing.
  let lowest = tip.y
  if (waterfallOn) {
    const end = path[path.length - 1], prev = path[path.length - 3]
    const n = new THREE.Vector3(end.x - prev.x, 0, end.z - prev.z).normalize()
    const s = new THREE.Vector3(-n.z, 0, n.x)
    const K = 12, SEG = 6
    const rings = []
    for (let k = 0; k <= K; k++) {
      const t = k / K
      const c = end.clone().addScaledVector(n, -0.05 + 0.75 * Math.sin(t * Math.PI * 0.5) - 0.15 * t)
      c.y = WATER_Y - fall * Math.pow(t, 1.25)
      const a = 0.85 * W * (1 - 0.55 * t) + 0.05, b = 0.07 + 0.08 * t
      rings.push(Array.from({ length: SEG }, (_, j) => {
        const ph = (j / SEG) * Math.PI * 2
        return c.clone().addScaledVector(s, Math.cos(ph) * a).addScaledVector(n, Math.sin(ph) * b).setY(c.y + Math.sin(ph) * b * 0.3)
      }))
    }
    for (let k = 0; k < K; k++) {
      for (let j = 0; j < SEG; j++) {
        const j2 = (j + 1) % SEG
        wTris.push({ v: [rings[k][j], rings[k][j2], rings[k + 1][j]], t: k / K }, { v: [rings[k][j2], rings[k + 1][j2], rings[k + 1][j]], t: k / K })
      }
    }
    const bottom = new THREE.Vector3().addVectors(rings[K][0], rings[K][SEG / 2]).multiplyScalar(0.5)
    bottom.y -= 0.05
    for (let j = 0; j < SEG; j++) wTris.push({ v: [rings[K][j], rings[K][(j + 1) % SEG], bottom], t: 1 })
    lowest = Math.min(lowest, bottom.y)
  }
  const wc = new THREE.Color(colors.water), light = wc.clone().lerp(new THREE.Color('#ffffff'), 0.3)
  const water = paintedGeometry(wTris, (t) => (t.t === undefined ? colors.water : tmp.copy(wc).lerp(light, 1 - t.t).getStyle()), { tone: 0.02, seed })

  // Log in the river, and stones on the grass. [x, y, z, r, yaw]
  const lp = path[17], lq = path[19]
  const logYaw = -Math.atan2(lq.z - lp.z, lq.x - lp.x) + 1.25 // across the current, one end on the bank
  const log = { pos: [lp.x, WATER_Y + 0.03, lp.z], yaw: logYaw }
  const stones = []
  for (let tries = 0; stones.length < 7 && tries < 120; tries++) {
    const x = jit(RX), z = jit(RZ)
    if (!isIn(x, z) || distRiver(x, z) < 1.8 * W) continue
    if (x < 0.6 && z < 0.8) continue // keep the flat back-left clear for the mill house
    if (stones.some((st) => Math.hypot(st[0] - x, st[2] - z) < 0.6)) continue
    stones.push([x, heightAt(x, z) + 0.01, z, 0.07 + rand() * 0.06, rand() * 6])
  }
  return { terrain, water, log, stones, lift: -lowest }
}

export default function RiverIsland({
  grassColor = '#9ad43a', soilColor = '#7a4a2e', rockColor = '#c3c6cc', waterColor = '#2bb3d9',
  waterfall = true, fall = 3, seed = 3, ...props
}) {
  const isl = useGeometry(
    () => buildIsland(seed, waterfall, fall, { grass: grassColor, soil: soilColor, rock: rockColor, water: waterColor }),
    [seed, waterfall, fall, grassColor, soilColor, rockColor, waterColor],
  )
  return (
    <group {...props}>
      <group position={[0, isl.lift, 0]}>
        <Part color="#ffffff" geometry={isl.terrain} material={{ vertexColors: true }} />
        <Part color="#ffffff" geometry={isl.water} material={{ vertexColors: true, roughness: 0.3 }} />
        <group position={isl.log.pos} rotation={[0, isl.log.yaw, 0]}>
          <Part color="#7a4a2e" rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.1, 0.11, 1.2, 6]} />
          </Part>
        </group>
        {isl.stones.map(([x, y, z, r, yaw], i) => (
          <Part key={i} color="#e1e3e8" position={[x, y, z]} rotation={[0, yaw, 0]} scale={[1, 0.55, 1]}>
            <icosahedronGeometry args={[r, 0]} />
          </Part>
        ))}
      </group>
    </group>
  )
}
