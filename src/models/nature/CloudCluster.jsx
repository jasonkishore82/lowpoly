/**
 * Cloud Cluster: a puffy cloud made of overlapping faceted balls. One big ball sits in the
 * middle; the rest shrink as they spread out to both sides along X, each one overlapping a
 * ball already placed so the cluster never splits. Every ball is clipped at y = 0, which gives
 * the cloud the flat underside seen in the reference. Faces turned downward take the shade
 * colour, the rest the cloud colour. `seed` gives the different clusters of the sheet.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { paintedGeometry } from '@/lib/creature'

export const meta = {
  name: 'Cloud Cluster',
  category: 'Nature',
  tags: ['cloud', 'sky', 'weather', 'sky-island'],
  description: 'Puffy cloud of overlapping faceted balls with a flat, shaded underside.',
  reference: '/references/sky-island.png',
  params: {
    cloudColor: { type: 'color', default: '#e9eef6', label: 'Cloud' },
    shadeColor: { type: 'color', default: '#c9d3e2', label: 'Shade' },
    puffs: { type: 'int', min: 4, max: 10, step: 1, default: 7, label: 'Puffs' },
    size: { type: 'number', min: 0.5, max: 2, step: 0.05, default: 1, label: 'Size' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

// Radius of each puff relative to the central one, biggest first.
const RADII = [1, 0.8, 0.74, 0.6, 0.55, 0.46, 0.42, 0.36, 0.33, 0.3]

function cloudTris(puffs, size, seed) {
  const rand = seeded(seed * 31 + puffs)
  const placed = []
  for (let i = 0; i < puffs; i++) {
    const r = size * RADII[i] * (0.92 + rand() * 0.16)
    if (i === 0) { placed.push({ c: new THREE.Vector3(0, r * 0.72, 0), r }); continue }
    // Grow a compact heap: the first two flank the centre ball, later ones bud off any ball
    // already placed, in any direction around it and sometimes partly up its side.
    const host = i < 3 ? placed[0] : placed[Math.floor(rand() * placed.length)]
    const ang = i < 3 ? (i === 1 ? 0 : Math.PI) + (rand() - 0.5) * 0.6 : rand() * Math.PI * 2
    const dist = (host.r + r) * (0.5 + rand() * 0.12) // overlap, never just touching
    const x = host.c.x + Math.cos(ang) * dist
    const z = host.c.z + Math.sin(ang) * dist * 0.75 // a little shallower than wide
    const climb = i >= 3 && rand() < 0.45 ? host.c.y + host.r * 0.35 : r * 0.62
    placed.push({ c: new THREE.Vector3(x, Math.max(r * 0.62, climb), z), r })
  }
  return puffTris(placed, seed)
}

/**
 * Triangles of overlapping faceted puffs ({ c: centre, r: radius }), centred on X/Z, each
 * jittered and clipped flat at y = 0 (a hair apart per puff). With `top`, puffs are also
 * clipped flat at that height, giving a walkable top (Cloud Platform). Shared with Cloud Platform.
 */
export function puffTris(placed, seed, { top = Infinity } = {}) {
  // Centre the cluster on X/Z.
  const lo = new THREE.Vector3(Infinity, 0, Infinity), hi = new THREE.Vector3(-Infinity, 0, -Infinity)
  placed.forEach((p) => {
    lo.x = Math.min(lo.x, p.c.x - p.r); lo.z = Math.min(lo.z, p.c.z - p.r)
    hi.x = Math.max(hi.x, p.c.x + p.r); hi.z = Math.max(hi.z, p.c.z + p.r)
  })
  const mid = lo.add(hi).multiplyScalar(0.5)
  const tris = []
  placed.forEach((p, k) => {
    const g = new THREE.IcosahedronGeometry(p.r, 1) // already non-indexed
    const pos = g.attributes.position
    // Seeded jitter keyed on position, so shared corners move together (no cracks).
    const jr = seeded(seed * 7 + k * 101)
    const moved = new Map()
    const v = new THREE.Vector3()
    for (let n = 0; n < pos.count; n++) {
      v.fromBufferAttribute(pos, n)
      const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`
      if (!moved.has(key)) moved.set(key, 1 + (jr() - 0.5) * 0.12)
      v.multiplyScalar(moved.get(key))
      v.x += p.c.x - mid.x
      v.y = Math.min(top - k * 0.002, Math.max(k * 0.002, v.y + p.c.y)) // flat underside (and top); a hair apart per puff so they never z-fight
      v.z += p.c.z - mid.z
      pos.setXYZ(n, v.x, v.y, v.z)
    }
    for (let n = 0; n < pos.count; n += 3) {
      const t = { v: [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(pos, n + j)) }
      // Skip faces squashed to nothing by the clip.
      const area = new THREE.Vector3().subVectors(t.v[1], t.v[0]).cross(new THREE.Vector3().subVectors(t.v[2], t.v[0])).length()
      if (area > 1e-6) tris.push(t)
    }
    g.dispose()
  })
  return tris
}

export default function CloudCluster({ cloudColor = '#e9eef6', shadeColor = '#c9d3e2', puffs = 7, size = 1, seed = 3, ...props }) {
  const geo = useGeometry(() => {
    const tris = cloudTris(Math.round(puffs), size, seed)
    const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
    return paintedGeometry(tris, (t) => {
      n.crossVectors(e1.subVectors(t.v[1], t.v[0]), e2.subVectors(t.v[2], t.v[0])).normalize()
      return n.y < -0.25 ? shadeColor : cloudColor
    }, { tone: 0.025, seed })
  }, [puffs, size, seed, cloudColor, shadeColor])
  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo} material={{ vertexColors: true }} />
    </group>
  )
}
