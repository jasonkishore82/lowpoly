/**
 * Pond: a small pond with an irregular outline: a flat water surface sunk inside a muddy
 * shore that rises to a low grass bank, rounded stones set round the rim, reeds on one side,
 * lily pads on the water and grass tufts on the bank. The reeds, lily pads and tufts are the
 * Reeds, Lily Pads (without its water disc) and Grass Tuft models.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'
import GrassTuft from '@/models/nature/GrassTuft'
import LilyPads from '@/models/nature/LilyPads'
import Reeds from '@/models/nature/Reeds'

export const meta = {
  name: 'Pond',
  category: 'Nature',
  tags: ['pond', 'water', 'lake', 'reeds', 'lily pad', 'stones', 'asset-ideas'],
  description: 'Small irregular pond: water inside a muddy shore and grass bank, rim stones, reeds and lily pads.',
  reference: null,
  params: {
    waterColor: { type: 'color', default: '#2bb3d9', label: 'Water' },
    grassColor: { type: 'color', default: '#8fcf4a', label: 'Grass bank' },
    radius: { type: 'number', min: 0.5, max: 3, step: 0.05, default: 1, label: 'Radius' },
    stones: { type: 'int', min: 0, max: 14, default: 8, label: 'Rim stones' },
    reeds: { type: 'boolean', default: true, label: 'Reeds' },
    lilies: { type: 'boolean', default: true, label: 'Lily pads' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const N = 22 // points round the outline
const WATER_Y = 0.012

export default function Pond({
  waterColor = '#2bb3d9', grassColor = '#8fcf4a', radius = 1, stones = 8, reeds = true, lilies = true, seed = 3,
  ...props
}) {
  const R = radius
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const raw = Array.from({ length: N }, () => range(rand, -0.14, 0.14))
    const out = raw.map((v, i) => 1 + (v + raw[(i + 1) % N] + raw[(i + N - 1) % N]) / 3)
    const at = (i, f, y) => {
      const a = (i / N) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * R * f * out[i], y, Math.sin(a) * R * f * out[i])
    }
    const mud = [], grass = [], water = []
    const c = new THREE.Vector3(0, WATER_Y, 0)
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N
      // Rings: water edge (hidden under the mud), mud shore, bank top, grass foot.
      const A = [at(i, 0.88, 0.002), at(j, 0.88, 0.002)]
      const B = [at(i, 1.02, 0.04), at(j, 1.02, 0.04)]
      const C = [at(i, 1.32, 0), at(j, 1.32, 0)]
      water.push(c, at(j, 0.96, WATER_Y), at(i, 0.96, WATER_Y))
      mud.push(A[0], B[1], B[0], A[0], A[1], B[1])
      grass.push(B[0], C[1], C[0], B[0], B[1], C[1])
    }
    // Rim stones on the bank, spaced round it.
    const rocks = []
    const k = Math.round(stones)
    const off = rand() * N
    for (let s = 0; s < k; s++) {
      const i = Math.floor(off + (s / k) * N + range(rand, -0.4, 0.4)) % N
      const p = at(i, 1.05, 0)
      const r = R * range(rand, 0.06, 0.1)
      rocks.push(hull(blobPoints(rand, [p.x, r * 0.25, p.z], [r, r * 0.7, r * 0.85], 12, 0.2)))
    }
    const reedAt = at(Math.floor(off + N * 0.55) % N, 0.95, 0)
    const tufts = [0.2, 0.75].map((t, n) => ({ pos: at(Math.floor(off + N * t + 3) % N, 1.18, 0).toArray(), seed: seed + n }))
    return {
      water: trisGeometry(water), mud: trisGeometry(mud), grass: trisGeometry(grass),
      rocks: merge(rocks), reedAt: reedAt.toArray(), tufts,
    }
  }, [R, stones, seed])

  return (
    <group {...props}>
      <Part color={waterColor} geometry={geo.water} material={{ roughness: 0.3 }} />
      <Part color="#7a5a3a" geometry={geo.mud} />
      <Part color={grassColor} geometry={geo.grass} />
      <Part color="#a9a8ad" geometry={geo.rocks} />
      {reeds && <Reeds position={geo.reedAt} height={R * 0.8} cattails={3} seed={seed} />}
      {lilies && <LilyPads water={false} pads={3} flowers={1} seed={seed} position={[-R * 0.15, WATER_Y - 0.003, R * 0.1]} scale={R * 0.9} />}
      {geo.tufts.map((t, i) => <GrassTuft key={i} position={t.pos} height={R * 0.2} color={tint(grassColor, -0.08)} seed={t.seed} />)}
    </group>
  )
}
