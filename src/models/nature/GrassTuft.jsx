/**
 * Grass Tuft: eight to twelve thin pointed blades fanning upward and outward from one point.
 * Each blade is three triangles (base, a bend, the tip), leaning out and curving over a
 * little, double-sided. Built from the Countryside sheets (sheet 5, the small tufts).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Grass Tuft',
  category: 'Nature',
  tags: ['grass', 'tuft', 'plant', 'ground cover', 'countryside'],
  description: 'Small tuft of thin pointed grass blades fanning out from one point.',
  reference: '/references/countryside-5.png',
  params: {
    color: { type: 'color', default: '#5cbf4a', label: 'Grass' },
    blades: { type: 'int', min: 4, max: 16, default: 10, label: 'Blades' },
    height: { type: 'number', min: 0.1, max: 0.8, step: 0.01, default: 0.3, label: 'Height' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

export default function GrassTuft({ color = '#5cbf4a', blades = 10, height = 0.3, seed = 6, ...props }) {
  const n = Math.max(1, Math.round(blades))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const out = [[], []]
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.8
      const lean = 0.25 + rand() * 0.45 // how far the blade leans out
      const h = height * (0.65 + rand() * 0.45)
      const w = height * 0.07
      const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx
      const r0 = height * 0.03
      const at = (t, r, y, ww) => [V(dx * r + px * ww, y, dz * r + pz * ww), V(dx * r - px * ww, y, dz * r - pz * ww)]
      const [a0, b0] = at(0, r0, 0, w / 2)
      const [a1, b1] = at(0.55, r0 + h * lean * 0.45, h * 0.55, w * 0.4)
      const tip = V(dx * (r0 + h * lean * 1.1), h * (0.92 - lean * 0.15), dz * (r0 + h * lean * 1.1))
      out[i % 2].push(a0, a1, b0, b0, a1, b1, a1, tip, b1)
    }
    return { a: trisGeometry(out[0]), b: trisGeometry(out[1]) }
  }, [n, height, seed])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={color} geometry={geo.a} material={ds} />
      <Part color={tint(color, -0.05)} geometry={geo.b} material={ds} />
    </group>
  )
}
