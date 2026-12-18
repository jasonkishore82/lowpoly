/**
 * Floating Rock Chunk: a lump of rock torn out of the ground and hanging in the air: a flat
 * grassy top over a soil rim, a jagged rock body tapering to a point below, and three small
 * fragments floating beside it. Optional crystals (the Crystal Cluster model) grow on top.
 * Like the Sky Islet, the lowest point sits on y = 0. The body is a hull over jittered rings;
 * upward facets are painted grass, the steep ones just under them soil, the rest rock.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull } from '@/lib/rock'
import { paintedGeometry, trisOf } from '@/lib/creature'
import GrassTuft from '@/models/nature/GrassTuft'
import CrystalCluster from '@/models/nature/CrystalCluster'

export const meta = {
  name: 'Floating Rock Chunk',
  category: 'Nature',
  tags: ['floating', 'rock', 'island', 'sky', 'fantasy', 'grass', 'asset-ideas'],
  description: 'Floating lump of rock with a grassy top, a pointed jagged underside and small fragments beside it.',
  reference: null,
  params: {
    grassColor: { type: 'color', default: '#9ad43a', label: 'Grass' },
    rockColor: { type: 'color', default: '#9a98a2', label: 'Rock' },
    size: { type: 'number', min: 0.4, max: 3, step: 0.05, default: 1, label: 'Size' },
    grass: { type: 'boolean', default: true, label: 'Grass top' },
    crystals: { type: 'boolean', default: false, label: 'Crystals' },
    fragments: { type: 'int', min: 0, max: 5, default: 3, label: 'Fragments' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const SOIL = '#7a4a2e'

export default function FloatingRockChunk({
  grassColor = '#9ad43a', rockColor = '#9a98a2', size = 1, grass = true, crystals = false, fragments = 3, seed = 4,
  ...props
}) {
  const S = size
  const R = S * 0.55, Ht = S * 1.1 // top radius, height from tip to top
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const pts = []
    // [radius fraction, height fraction, jitter] from the top down; the tip is off-centre.
    const rings = [[1, 1, 0.03], [0.97, 0.88, 0.08], [0.72, 0.6, 0.14], [0.42, 0.3, 0.18]]
    for (const [f, h, j] of rings) {
      const off = rand() * 6.3
      for (let k = 0; k < 9; k++) {
        const a = off + (k / 9) * Math.PI * 2
        const r = R * f * range(rand, 1 - j, 1 + j)
        pts.push(new THREE.Vector3(Math.cos(a) * r, Ht * h + range(rand, -1, 1) * j * Ht * 0.15 * (h < 1 ? 1 : 0.2), Math.sin(a) * r))
      }
    }
    pts.push(new THREE.Vector3(range(rand, -0.1, 0.1) * R, 0, range(rand, -0.1, 0.1) * R)) // the tip
    pts.push(new THREE.Vector3(R * 0.3, Ht * 1.03, -R * 0.2), new THREE.Vector3(-R * 0.25, Ht * 1.035, R * 0.15)) // a slight dome on top
    const body = hull(pts, { ground: false })
    const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
    const g = paintedGeometry(trisOf(body), (t) => {
      n.crossVectors(e1.subVectors(t.v[1], t.v[0]), e2.subVectors(t.v[2], t.v[0])).normalize()
      const y = (t.v[0].y + t.v[1].y + t.v[2].y) / 3
      if (grass && n.y > 0.6) return grassColor
      if (grass && y > Ht * 0.86) return SOIL
      return rockColor
    }, { tone: 0.05, seed })
    body.dispose()
    // Fragments: small rocks floating beside the lower half, never below y = 0.
    const bits = []
    for (let i = 0; i < fragments; i++) {
      const a = (i / Math.max(1, fragments)) * Math.PI * 2 + range(rand, -0.4, 0.4)
      const r = S * range(rand, 0.06, 0.11)
      const d = R * range(rand, 0.95, 1.3)
      const y = Math.max(r, Ht * range(rand, 0.15, 0.55))
      bits.push(hull(blobPoints(rand, [Math.cos(a) * d, y, Math.sin(a) * d], [r, r * 0.8, r], 10, 0.3), { ground: false }))
    }
    return { g, bits: merge(bits) }
  }, [S, R, Ht, grass, fragments, seed, grassColor, rockColor])

  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo.g} material={{ vertexColors: true }} />
      <Part color={rockColor} geometry={geo.bits} />
      {grass && <GrassTuft position={[R * 0.4, Ht * 1.0, -R * 0.2]} height={S * 0.16} seed={seed} />}
      {grass && <GrassTuft position={[-R * 0.45, Ht * 1.0, R * 0.25]} height={S * 0.12} blades={7} seed={seed + 1} />}
      {crystals && <CrystalCluster position={[0, Ht * 1.0, 0]} height={S * 0.45} count={5} seed={seed} />}
    </group>
  )
}
