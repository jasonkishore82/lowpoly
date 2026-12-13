/**
 * Fishing Net: a net heaped into a lumpy mound with a skirt that spreads on the ground. A
 * seeded grid of thin cords drapes over two humps; the outer cords run to a rim rope that
 * lies on the ground threaded through red floats, and a few more floats sit on the heap.
 * Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Fishing Net',
  category: 'Props',
  tags: ['net', 'fishing', 'rope', 'floats', 'dock', 'countryside'],
  description: 'Heaped fishing net: a draped cord lattice on a rim rope threaded with red floats.',
  reference: '/references/countryside/fishing-net.png',
  params: {
    cordColor: { type: 'color', default: '#d8c38c', label: 'Cord' },
    floatColor: { type: 'color', default: '#d4554e', label: 'Floats' },
    size: { type: 'number', min: 0.8, max: 2.5, step: 0.05, default: 1.6, label: 'Size' },
    height: { type: 'number', min: 0.15, max: 0.9, step: 0.01, default: 0.62, label: 'Heap height' },
    cells: { type: 'int', min: 6, max: 18, default: 16, label: 'Mesh cells' },
    floats: { type: 'boolean', default: true, label: 'Floats' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

const CORD = 0.009 // cord radius
const FLOAT_R = 0.065
const RIM_Y = FLOAT_R // the rim rope runs through the floats' centres

/** Append a three-sided cord between a and b to `out` (6 triangles, no caps). */
function cord(out, a, b, r) {
  const dir = new THREE.Vector3().subVectors(b, a)
  if (dir.lengthSq() < 1e-8) return
  dir.normalize()
  const side = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
  const u = new THREE.Vector3().crossVectors(dir, side).normalize()
  const v = new THREE.Vector3().crossVectors(dir, u)
  const ring = (p) => [0, 1, 2].map((k) => {
    const t = (k / 3) * Math.PI * 2
    return p.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(v, Math.sin(t) * r)
  })
  const A = ring(a), B = ring(b)
  for (let k = 0; k < 3; k++) {
    const k2 = (k + 1) % 3
    out.push(A[k], B[k], A[k2], A[k2], B[k], B[k2])
  }
}

export default function FishingNet({
  cordColor = '#d8c38c', floatColor = '#d4554e', size = 1.6, height = 0.62, cells = 16, floats = true,
  seed = 7, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const n = Math.max(2, Math.round(cells))
    const half = size / 2
    const ph = [rand() * 6.28, rand() * 6.28, rand() * 6.28]
    // Wavy outline of the net on the ground, as a radius per angle.
    const rimR = (a) => half * (0.93 + 0.05 * Math.sin(3 * a + ph[0]) + 0.035 * Math.cos(5 * a + ph[1]))
    // Two humps and a falling skirt; q = 0 at the centre, 1 on the rim.
    const lump = (x, z, cx, cz, h, w) => h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / (w * size * size))
    const surface = (x, z) => {
      const q = Math.min(1, Math.hypot(x, z) / rimR(Math.atan2(z, x)))
      const dome = (1 - THREE.MathUtils.smoothstep(q, 0.1, 0.9)) * height * 0.78
      const humps = lump(x, z, -0.16 * size, 0.02 * size, height * 0.3, 0.035) + lump(x, z, 0.18 * size, -0.08 * size, height * 0.24, 0.03)
      const ripple = 0.02 * (1 + Math.sin(x * 9 + ph[2]) * Math.cos(z * 7)) * q
      return RIM_Y * 0.6 + dome + humps * (1 - q) + ripple
    }

    // Grid of knots; knots outside the outline are dropped, edge knots snap onto the rim rope.
    const step = size / n
    const knots = []
    const inside = []
    for (let i = 0; i <= n; i++) {
      knots.push([]); inside.push([])
      for (let j = 0; j <= n; j++) {
        const x = -half + i * step + (rand() - 0.5) * step * 0.35
        const z = -half + j * step + (rand() - 0.5) * step * 0.35
        inside[i].push(Math.hypot(x, z) < rimR(Math.atan2(z, x)))
        knots[i].push(new THREE.Vector3(x, 0, z))
      }
    }
    const isIn = (i, j) => i >= 0 && j >= 0 && i <= n && j <= n && inside[i][j]
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        if (!inside[i][j]) continue
        const k = knots[i][j]
        const edge = !isIn(i + 1, j) || !isIn(i - 1, j) || !isIn(i, j + 1) || !isIn(i, j - 1)
        if (edge) {
          const a = Math.atan2(k.z, k.x)
          k.set(Math.cos(a) * rimR(a), RIM_Y, Math.sin(a) * rimR(a))
        } else {
          k.y = surface(k.x, k.z) + (rand() - 0.5) * 0.03
        }
      }
    }
    const tris = []
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        if (!inside[i][j]) continue
        if (isIn(i + 1, j)) cord(tris, knots[i][j], knots[i + 1][j], CORD)
        if (isIn(i, j + 1)) cord(tris, knots[i][j], knots[i][j + 1], CORD)
      }
    }
    // Rim rope, a little thicker.
    const RIM = 28
    const rim = Array.from({ length: RIM }, (_, k) => {
      const a = (k / RIM) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * rimR(a), RIM_Y, Math.sin(a) * rimR(a))
    })
    rim.forEach((p, k) => cord(tris, p, rim[(k + 1) % RIM], CORD * 1.5))
    const net = new THREE.BufferGeometry().setFromPoints(tris)
    net.computeVertexNormals()

    // Floats: evenly round the rim (threaded on the rope), plus a few resting on the heap.
    const spots = []
    const RIM_FLOATS = 10
    for (let k = 0; k < RIM_FLOATS; k++) {
      const a = ((k + 0.3 * (rand() - 0.5)) / RIM_FLOATS) * Math.PI * 2
      spots.push([Math.cos(a) * rimR(a), FLOAT_R, Math.sin(a) * rimR(a), rand()])
    }
    for (let k = 0; k < 5; k++) {
      const a = ((k + 0.4 * (rand() - 0.5)) / 5) * Math.PI * 2 + ph[0] // spread evenly, not in clumps
      const d = (0.3 + 0.25 * rand()) * half
      const x = Math.cos(a) * d, z = Math.sin(a) * d
      spots.push([x, surface(x, z) + FLOAT_R * 0.55, z, rand()])
    }
    const ball = new THREE.IcosahedronGeometry(FLOAT_R, 0)
    return { net, ball, spots }
  }, [size, height, cells, seed])

  return (
    <group {...props}>
      <Part color={cordColor} geometry={geo.net} material={{ side: THREE.DoubleSide }} />
      {floats && geo.spots.map(([x, y, z, r], i) => (
        <Part key={i} color={floatColor} geometry={geo.ball} position={[x, y, z]} rotation={[r * 3, r * 5, 0]} />
      ))}
    </group>
  )
}
