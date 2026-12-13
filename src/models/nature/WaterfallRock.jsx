/**
 * Waterfall Rock: two big faceted rock domes pressed together. A stream runs out of the
 * saddle between them at the back, down the crevice and over the front into a shallow pool
 * with a ripple ring. The stream is laid onto the actual (jittered) rock surface by casting
 * rays down the crevice, so it never floats or sinks out of sight. Built from its turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Waterfall Rock',
  category: 'Nature',
  tags: ['rock', 'waterfall', 'water', 'stream', 'pool', 'terrain', 'countryside'],
  description: 'Two faceted rock domes with a stream running down the crevice between them into a pool.',
  reference: '/references/countryside/waterfall-rock.png',
  params: {
    rockColor: { type: 'color', default: '#9d9d9f', label: 'Rock' },
    waterColor: { type: 'color', default: '#62cddd', label: 'Water' },
    foamColor: { type: 'color', default: '#b6ebf2', label: 'Foam' },
    water: { type: 'boolean', default: true, label: 'Water' },
    scale: { type: 'number', min: 0.3, max: 3, step: 0.05, default: 1, label: 'Scale' },
    seed: { type: 'seed', default: 8, label: 'Seed' },
  },
}

// Dome profile [radius, height] as fractions: steep lower walls, rounded crown.
const PROFILE = [[0, 0], [1, 0], [0.98, 0.26], [0.91, 0.5], [0.76, 0.7], [0.52, 0.87], [0.24, 0.98], [0, 1]]
const ROCKS = [
  { x: -0.74, r: 1.0, h: 1.8, depth: 1.08, spin: 0.3 },
  { x: 0.76, r: 0.95, h: 1.62, depth: 1.05, spin: 1.1 },
]
const SEG = 11
const STREAM_W = 0.34

function rockGeometry({ r, h, depth, spin }, seed) {
  const g = new THREE.LatheGeometry(PROFILE.map(([pr, py]) => new THREE.Vector2(pr, py)), SEG)
  g.rotateY(spin)
  g.scale(r, h, r * depth)
  const ground = Array.from({ length: g.attributes.position.count }, (_, i) => g.attributes.position.getY(i) < 1e-5)
  jitter(g, 0.07 * r, seed, [1, 0.8, 1])
  const p = g.attributes.position
  ground.forEach((onGround, i) => onGround && p.setY(i, 0)) // keep the base flat on y = 0
  p.needsUpdate = true
  g.computeVertexNormals()
  return g
}

/** Water ribbon along points with a raised middle; offsets go along the path's outward normal. */
function streamGeometry(pts, width) {
  const pos = []
  const idx = []
  pts.forEach((p, k) => {
    const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)]
    const t = new THREE.Vector2(b.z - a.z, b.y - a.y).normalize() // (dz, dy)
    const ny = t.x, nz = -t.y // outward: up on flat runs, forward on the drop
    const w = width * (0.75 + 0.25 * Math.min(1, k / 4))
    pos.push(-w / 2, p.y, p.z, 0, p.y + ny * 0.07, p.z + nz * 0.07, w / 2, p.y, p.z)
  })
  for (let k = 0; k < pts.length - 1; k++) {
    const a = k * 3
    idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

export default function WaterfallRock({
  rockColor = '#9d9d9f', waterColor = '#62cddd', foamColor = '#b6ebf2', water = true, scale = 1,
  seed = 8, ...props
}) {
  const geo = useGeometry(() => {
    const rocks = ROCKS.map((r, i) => rockGeometry(r, seed * 3 + i))
    const meshes = rocks.map((g, i) => {
      const m = new THREE.Mesh(g)
      m.position.x = ROCKS[i].x
      m.updateMatrixWorld()
      return m
    })
    // Sample the crevice line (x = 0) from the back saddle to where the rocks end.
    const ray = new THREE.Raycaster()
    const down = new THREE.Vector3(0, -1, 0)
    const crevice = []
    for (let z = -0.45; z < 1.3; z += 0.045) {
      ray.set(new THREE.Vector3(0, 10, z), down)
      const hit = ray.intersectObjects(meshes, false)[0]
      if (!hit) break
      crevice.push(new THREE.Vector3(0, hit.point.y + 0.04, z))
    }
    // Drop to the ground in front of the last sample, then thin out flat stretches.
    const last = crevice[crevice.length - 1]
    crevice.push(new THREE.Vector3(0, 0.03, last.z + 0.06))
    const pts = crevice.filter((p, k) => k === 0 || k === crevice.length - 1 || k % 2 === 0 || p.y < 0.5)
    const stream = streamGeometry(pts, STREAM_W)

    const rand = seeded(seed + 77)
    const foot = last.z + 0.06
    const pool = new THREE.CylinderGeometry(0.56, 0.58, 0.035, 9).scale(1.45, 1, 1)
    jitter(pool, 0.05, seed + 5, [1, 0, 1])
    const ripple = new THREE.RingGeometry(0.12, 0.2, 9).rotateX(-Math.PI / 2)
    const splash = new THREE.ConeGeometry(0.11, 0.08, 6)
    return { rocks, stream, pool, ripple, splash, foot, poolSpin: rand() * 0.6 }
  }, [seed])

  return (
    <group {...props}>
      <group scale={scale}>
        {geo.rocks.map((g, i) => <Part key={i} color={rockColor} geometry={g} position={[ROCKS[i].x, 0, 0]} />)}
        {water && (
          <>
            <Part color={waterColor} geometry={geo.stream} material={{ side: THREE.DoubleSide, emissive: waterColor, emissiveIntensity: 0.12 }} />
            <Part color={waterColor} geometry={geo.pool} position={[0, 0.0175, geo.foot + 0.34]} rotation={[0, geo.poolSpin, 0]} />
            <Part color={foamColor} geometry={geo.ripple} position={[0, 0.037, geo.foot + 0.1]} />
            <Part color={foamColor} geometry={geo.splash} position={[0, 0.06, geo.foot + 0.02]} />
          </>
        )}
      </group>
    </group>
  )
}
