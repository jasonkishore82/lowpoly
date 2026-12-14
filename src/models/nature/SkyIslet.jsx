/**
 * Sky Islet: a small floating island. A faceted grass cap (a slight dome over an irregular
 * outline) rolls over a bevelled lip into a brown soil band; below it a grey rock underside
 * tapers to a blunt point. A few flat pale stones lie in the grass. With `pond` on, the middle
 * dips into a bowl ringed by a raised bank of stones and holds a flat water surface: the islet
 * that catches the waterfall on the watermill-island sheet.
 *
 * The cap is a Delaunay triangulation of jittered points (src/lib/terrain.js); lip, soil and
 * rock rings share the rim's outline so the bands meet without seams. Stones and water use the
 * same height function as the cap. The rock tip sits on y = 0.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { paintedGeometry, centroid } from '@/lib/creature'
import { topSurface, sideStrip } from '@/lib/terrain'

export const meta = {
  name: 'Sky Islet',
  category: 'Nature',
  tags: ['island', 'islet', 'floating', 'sky', 'grass', 'pond', 'terrain', 'watermill-island'],
  description: 'Small floating islet: faceted grass cap, soil band and a pointed rock underside; optional stone-ringed pond.',
  reference: '/references/watermill-island.png',
  params: {
    grassColor: { type: 'color', default: '#9ad43a', label: 'Grass' },
    soilColor: { type: 'color', default: '#7a4a2e', label: 'Soil' },
    rockColor: { type: 'color', default: '#b9bcc2', label: 'Rock' },
    radius: { type: 'number', min: 0.6, max: 3, step: 0.05, default: 1.3, label: 'Radius' },
    pond: { type: 'boolean', default: false, label: 'Pond' },
    stones: { type: 'int', min: 0, max: 6, step: 1, default: 3, label: 'Stones' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

const N = 22 // points around the rim
const POND_EDGE = 0.6 // pond bank, as a fraction of the radius
const WATER = '#2bb3d9'
const STONE = '#d8dadf'

function buildIslet(R, pond, stoneCount, seed, colors) {
  const rand = seeded(seed * 41 + (pond ? 7 : 0))
  const jit = (a) => (rand() - 0.5) * 2 * a
  const raw = Array.from({ length: N }, () => jit(0.12))
  const outline = raw.map((v, i) => 1 + (v + raw[(i + 1) % N] + raw[(i + N - 1) % N]) / 3)
  const ring = (f, y, i, extra = 0) => {
    const a = ((i + extra) / N) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a) * R * f * outline[i], y, Math.sin(a) * R * f * outline[i])
  }
  const fAt = (x, z) => Math.hypot(x, z) / R
  // Cap height (y = 0 at the grass edge).
  const heightAt = (x, z) => {
    const f = Math.min(1, fAt(x, z))
    const dome = 0.14 * R * (1 - f * f)
    if (!pond) return dome
    if (f < POND_EDGE - 0.08) return -0.06 * R // pond floor
    if (f < POND_EDGE + 0.08) return dome + 0.035 * R // raised bank
    return dome
  }

  // Cap points: rim first (in order), then bank ring (pond), then a jittered grid.
  const pts = Array.from({ length: N }, (_, i) => {
    const v = ring(1, 0, i)
    return { x: v.x, z: v.z, y: jit(0.02 * R) }
  })
  if (pond) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + jit(0.15)
      for (const [f, y] of [[POND_EDGE, 0.14 * R * (1 - POND_EDGE ** 2) + 0.035 * R], [POND_EDGE - 0.12, -0.06 * R]]) {
        pts.push({ x: Math.cos(a) * R * f, z: Math.sin(a) * R * f, y: y + jit(0.012 * R) })
      }
    }
  }
  const sp = R * 0.27
  for (let gz = -R; gz <= R; gz += sp * 0.87) {
    const row = Math.round(gz / (sp * 0.87))
    for (let gx = -R + (row & 1 ? sp / 2 : 0); gx <= R; gx += sp) {
      const x = gx + jit(sp * 0.3), z = gz + jit(sp * 0.3)
      const f = fAt(x, z)
      if (f > 0.88) continue
      if (pond && Math.abs(f - POND_EDGE) < 0.14) continue // bank rings own this band
      pts.push({ x, z, y: heightAt(x, z) + jit(0.022 * R) })
    }
  }
  const capV = pts.map((p) => new THREE.Vector3(p.x, p.y, p.z))
  const rim = capV.slice(0, N)

  // Bands below the rim.
  const lip = rim.map((v, i) => ring(1.035, -0.07 * R + jit(0.015 * R), i))
  const soil = rim.map((_, i) => ring(1.0, -0.22 * R + jit(0.035 * R), i))
  const soilBase = rim.map((_, i) => ring(0.95, -0.28 * R + jit(0.03 * R), i))
  const under = [[0.84, 0.46], [0.62, 0.68], [0.36, 0.87]].map(([f, d]) =>
    Array.from({ length: N }, (_, i) => ring(f * (1 + jit(0.08)), -d * R + jit(0.05 * R), i, jit(0.25))))
  const tip = new THREE.Vector3(jit(0.12 * R), -1.02 * R, jit(0.12 * R))

  const tris = []
  for (const v of topSurface(pts, capV, N)) {
    const c = centroid({ v })
    tris.push({ v, kind: pond && fAt(c.x, c.z) < POND_EDGE - 0.05 ? 'pondfloor' : 'grass' })
  }
  sideStrip(rim, lip, 'grass', rand, tris)
  sideStrip(lip, soil, 'soil', rand, tris)
  sideStrip(soil, soilBase, 'soil', rand, tris)
  sideStrip(soilBase, under[0], 'rock', rand, tris)
  for (let k = 0; k < under.length - 1; k++) sideStrip(under[k], under[k + 1], 'rock', rand, tris)
  const last = under[under.length - 1]
  for (let i = 0; i < N; i++) tris.push({ v: [last[i], last[(i + 1) % N], tip], kind: 'rock' })

  const rock = new THREE.Color(colors.rock), dark = rock.clone().multiplyScalar(0.72), tmp = new THREE.Color()
  const paint = (t) => {
    if (t.kind === 'grass') return colors.grass
    if (t.kind === 'soil') return colors.soil
    if (t.kind === 'pondfloor') return tmp.copy(rock).multiplyScalar(0.85).getStyle()
    const depth = Math.min(1, Math.max(0, -centroid(t).y / R))
    return tmp.copy(rock).lerp(dark, depth).getStyle()
  }
  const geometry = paintedGeometry(tris, paint, { tone: 0.07, seed })

  // Stones: pond bank ring, then loose ones in the grass. [x, y, z, r, yaw]
  const stones = []
  if (pond) {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + jit(0.2)
      const f = POND_EDGE - 0.04 + jit(0.03)
      const x = Math.cos(a) * R * f, z = Math.sin(a) * R * f
      stones.push([x, heightAt(x, z) + 0.01 * R, z, R * (0.07 + rand() * 0.04), rand() * 6])
    }
    // A few stones standing in the water, their tops breaking the surface.
    for (let i = 0; i < 4; i++) {
      const a = rand() * Math.PI * 2, f = 0.12 + rand() * (POND_EDGE - 0.32)
      stones.push([Math.cos(a) * R * f, 0.01 * R, Math.sin(a) * R * f, R * (0.07 + rand() * 0.04), rand() * 6])
    }
  }
  for (let k = 0, tries = 0; k < stoneCount && tries < 50; tries++) {
    const a = rand() * Math.PI * 2, f = (pond ? 0.68 : 0.15) + rand() * (pond ? 0.16 : 0.65)
    const x = Math.cos(a) * R * f, z = Math.sin(a) * R * f
    if (stones.some((s) => Math.hypot(s[0] - x, s[2] - z) < 0.2 * R)) continue
    stones.push([x, heightAt(x, z) + 0.005 * R, z, R * (0.045 + rand() * 0.04), rand() * 6])
    k++
  }
  // Water: a flat polygon just inside the bank, above the pond floor.
  let water = null
  if (pond) {
    const shape = new THREE.Shape()
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const r = R * (POND_EDGE - 0.06)
      if (i === 0) shape.moveTo(Math.cos(a) * r, -Math.sin(a) * r)
      else shape.lineTo(Math.cos(a) * r, -Math.sin(a) * r)
    }
    water = new THREE.ShapeGeometry(shape)
    water.rotateX(-Math.PI / 2) // shape Y -> world -Z, so the -sin above lands on +sin in Z
    water.translate(0, 0.01 * R, 0)
  }
  return { geometry, stones, water, lift: -tip.y }
}

export default function SkyIslet({
  grassColor = '#9ad43a', soilColor = '#7a4a2e', rockColor = '#b9bcc2', radius = 1.3, pond = false,
  stones = 3, seed = 5, ...props
}) {
  const islet = useGeometry(
    () => buildIslet(radius, pond, Math.round(stones), seed, { grass: grassColor, soil: soilColor, rock: rockColor }),
    [radius, pond, stones, seed, grassColor, soilColor, rockColor],
  )
  return (
    <group {...props}>
      <group position={[0, islet.lift, 0]}>
        <Part color="#ffffff" geometry={islet.geometry} material={{ vertexColors: true }} />
        {islet.water && <Part color={WATER} geometry={islet.water} material={{ roughness: 0.3 }} />}
        {islet.stones.map(([x, y, z, r, yaw], i) => (
          <Part key={i} color={STONE} position={[x, y, z]} rotation={[0, yaw, 0]} scale={[1, 0.55, 1]}>
            <icosahedronGeometry args={[r, 0]} />
          </Part>
        ))}
      </group>
    </group>
  )
}
