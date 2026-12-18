/**
 * Seashells and Starfish: beach finds on a low patch of sand: two five-armed starfish with a
 * raised ridge down each arm, three ribbed scallop shells, a little spiral shell and a few
 * pebbles (a Rock Scatter). The sand is a very low `polarMound()`.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { polarMound, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'
import RockScatter from '@/models/nature/RockScatter'

export const meta = {
  name: 'Seashells and Starfish',
  category: 'Nature',
  tags: ['seashell', 'shell', 'starfish', 'beach', 'sand', 'sea', 'asset-ideas'],
  description: 'Starfish, ribbed scallop shells and a spiral shell on a low patch of sand.',
  reference: null,
  params: {
    starColor: { type: 'color', default: '#f08a4b', label: 'Starfish' },
    shellColor: { type: 'color', default: '#f4d6c8', label: 'Shells' },
    sandColor: { type: 'color', default: '#ecd9a6', label: 'Sand' },
    sand: { type: 'boolean', default: true, label: 'Sand' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const SAND_H = 0.03 // height of the sand patch's middle

/** Starfish of radius r: five arms with a raised ridge, flat underneath. */
function starfish(r, h) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const c = V(0, h, 0), cb = V(0, 0.002, 0)
  const tris = []
  const at = (a, rr, y) => V(Math.cos(a) * rr, y, Math.sin(a) * rr)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2, step = Math.PI / 5
    const tip = at(a, r, 0.004), ridge = at(a, r * 0.5, h * 0.7)
    const v0 = at(a - step, r * 0.32, 0.003), v1 = at(a + step, r * 0.32, 0.003)
    tris.push(c, ridge, v0, c, v1, ridge, v0, ridge, tip, ridge, v1, tip)
    tris.push(cb, v0, tip, cb, tip, v1) // underside
  }
  return trisGeometry(tris)
}

/** Scallop shell of radius r: a fan of ribs from the hinge, domed, with two small ears. */
function scallop(r, h) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z)
  const K = 10, spread = 1.25
  const hinge = V(0, 0.004, 0), base = V(0, 0.002, r * 0.4)
  const mid = [], edge = []
  for (let k = 0; k <= K; k++) {
    const a = -spread + (k / K) * spread * 2
    const rib = k % 2 ? 0.22 : 0
    const dome = Math.cos((a / spread) * Math.PI / 2)
    mid.push(V(Math.sin(a) * r * 0.55, h * (0.55 + 0.45 * dome + rib * 0.6), Math.cos(a) * r * 0.55))
    edge.push(V(Math.sin(a) * r, h * (0.1 + 0.3 * dome + rib), Math.cos(a) * r))
  }
  const tris = []
  for (let k = 0; k < K; k++) {
    tris.push(hinge, mid[k + 1], mid[k], mid[k], mid[k + 1], edge[k + 1], mid[k], edge[k + 1], edge[k])
    tris.push(base, V(edge[k].x, 0.002, edge[k].z), V(edge[k + 1].x, 0.002, edge[k + 1].z)) // underside
  }
  // Ears at the hinge.
  tris.push(hinge, V(-r * 0.25, 0.004, -r * 0.05), V(-r * 0.12, h * 0.3, r * 0.15))
  tris.push(hinge, V(r * 0.12, h * 0.3, r * 0.15), V(r * 0.25, 0.004, -r * 0.05))
  return trisGeometry(tris)
}

/** Small spiral shell: shrinking faceted whorls rising along a turning spiral. */
function spiral(r) {
  const parts = []
  for (let i = 0; i < 5; i++) {
    const s = r * Math.pow(0.72, i)
    const a = i * 1.3
    parts.push(new THREE.IcosahedronGeometry(s, 0).scale(1.15, 0.8, 1).translate(Math.cos(a) * r * 0.25 * (1 - i / 5), s * 0.75 + i * r * 0.32, Math.sin(a) * r * 0.25 * (1 - i / 5)))
  }
  return merge(parts)
}

export default function SeashellsStarfish({
  starColor = '#f08a4b', shellColor = '#f4d6c8', sandColor = '#ecd9a6', sand = true, seed = 2, ...props
}) {
  const lift = sand ? SAND_H : 0
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const patch = polarMound({
      rand, seg: 18, fracs: [0.4, 0.8, 1], outline: (a) => 0.55 * (1 + 0.1 * Math.sin(3 * a + 1)), height: (f) => SAND_H * (1 - f * f) + 0.004, apex: SAND_H + 0.004, jr: 0.06, jy: 0.1,
    })
    const place = (i, n) => {
      const a = (i / n) * Math.PI * 2 + range(rand, -0.4, 0.4)
      const d = range(rand, 0.12, 0.34)
      return [Math.cos(a) * d, Math.sin(a) * d, rand() * Math.PI * 2]
    }
    const items = []
    for (let i = 0; i < 6; i++) items.push(place(i, 6))
    // Sink each item into the sand by the patch's height under it, so none float.
    const yAt = (x, z) => lift * Math.max(0, 1 - (Math.hypot(x, z) / 0.55) ** 2) * 0.85
    const put = (g, [x, z, yaw], tilt = 0) => {
      g.rotateX(tilt).rotateY(yaw).computeBoundingBox()
      return g.translate(x, yAt(x, z) - Math.min(0, g.boundingBox.min.y), z) // lowest point on the sand
    }
    return {
      patch,
      stars: merge([put(starfish(0.16, 0.032), items[0]), put(starfish(0.12, 0.026), items[3])]),
      shells: [put(scallop(0.12, 0.05), items[1]), put(scallop(0.095, 0.042), items[2]), put(scallop(0.105, 0.045), items[4])],
      conch: put(spiral(0.05), items[5], 1.2),
      pebbles: [Math.cos(rand() * 6.3) * 0.3, Math.sin(rand() * 6.3) * 0.3],
    }
  }, [seed, lift])

  return (
    <group {...props}>
      {sand && <Part color={sandColor} geometry={geo.patch} />}
      <Part color={starColor} geometry={geo.stars} />
      {geo.shells.map((g, i) => <Part key={i} color={tint(shellColor, [0, -0.06, 0.04][i])} geometry={g} material={{ side: THREE.DoubleSide }} />)}
      <Part color="#f2e3c9" geometry={geo.conch} />
      <RockScatter position={[geo.pebbles[0], lift * 0.5, geo.pebbles[1]]} count={3} size={0.05} colour="custom" color="#c8c2b6" seed={seed} />
    </group>
  )
}
