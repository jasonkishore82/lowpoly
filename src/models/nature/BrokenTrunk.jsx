/**
 * Broken Trunk: a short trunk snapped off with a jagged, splintered top, a small side branch
 * stub and three or four roots flaring out over the ground. The body is a seven-sided lathe
 * whose top ring alternates high and low points; the top is closed by a fan dipping to a low
 * centre, so the break reads as splinters around a hollow. Roots are tapered prisms running
 * from inside the base down to the ground, clamped to y = 0. Built from the Countryside
 * sheets (sheet 3, the snapped trunks).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { clampGround, limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Broken Trunk',
  category: 'Nature',
  tags: ['tree', 'trunk', 'stump', 'snapped', 'dead', 'forest', 'countryside'],
  description: 'Snapped tree trunk with a jagged top, a side branch stub and flared roots.',
  reference: '/references/countryside-3.png',
  params: {
    barkColor: { type: 'color', default: '#8a5a44', label: 'Bark' },
    height: { type: 'number', min: 0.3, max: 1.8, step: 0.05, default: 0.9, label: 'Height (stub to tall)' },
    radius: { type: 'number', min: 0.08, max: 0.3, step: 0.01, default: 0.14, label: 'Radius' },
    roots: { type: 'int', min: 3, max: 5, default: 4, label: 'Roots' },
    stub: { type: 'boolean', default: true, label: 'Branch stub' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const SIDES = 7

export default function BrokenTrunk({
  barkColor = '#8a5a44', height = 0.9, radius = 0.14, roots = 4, stub = true, seed = 2, ...props
}) {
  const nr = Math.max(3, Math.round(roots))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height, R = radius
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    const ring = (r, y, jr, jy) => Array.from({ length: SIDES }, (_, i) => {
      const a = (i / SIDES) * Math.PI * 2
      const rr = r * (1 + (rand() - 0.5) * jr)
      return V(Math.cos(a) * rr, y + (rand() - 0.5) * jy, Math.sin(a) * rr)
    })
    const rings = [ring(R * 1.25, 0, 0.1, 0), ring(R * 1.02, H * 0.18, 0.1, H * 0.03), ring(R * 0.95, H * 0.6, 0.08, H * 0.04)]
    rings[0].forEach((p) => { p.y = 0 })
    // Jagged top: alternate tall splinters and low notches.
    const top = Array.from({ length: SIDES }, (_, i) => {
      const a = (i / SIDES) * Math.PI * 2
      const hi = i % 2 === 0
      const y = H * (hi ? 0.9 + rand() * 0.1 : 0.72 + rand() * 0.08)
      const r = R * (hi ? 0.8 : 0.9)
      return V(Math.cos(a) * r, y, Math.sin(a) * r)
    })
    rings.push(top)
    const bark = []
    for (let k = 0; k < rings.length - 1; k++) {
      const A = rings[k], B = rings[k + 1]
      for (let i = 0; i < SIDES; i++) {
        const j = (i + 1) % SIDES
        bark.push(A[i], A[j], B[i], A[j], B[j], B[i])
      }
    }
    // The break: a fan from each top point down to a low centre.
    const core = []
    const c = V(0, H * 0.66, 0)
    for (let i = 0; i < SIDES; i++) core.push(top[i], c, top[(i + 1) % SIDES])
    // Roots from inside the base out over the ground.
    const off = rand() * 6.3
    for (let i = 0; i < nr; i++) {
      const a = off + (i / nr) * Math.PI * 2 + (rand() - 0.5) * 0.4
      const len = R * (1.8 + rand() * 0.8)
      const from = V(Math.cos(a) * R * 0.3, H * 0.16, Math.sin(a) * R * 0.3)
      const mid = V(Math.cos(a) * (R + len * 0.4), H * 0.05, Math.sin(a) * (R + len * 0.4))
      const end = V(Math.cos(a + 0.15) * (R + len), 0, Math.sin(a + 0.15) * (R + len))
      limb(bark, from, mid, R * 0.42, R * 0.28)
      limb(bark, mid, end, R * 0.28, R * 0.08)
    }
    if (stub) {
      const a = rand() * 6.3, y = H * 0.48
      const from = V(Math.cos(a) * R * 0.4, y, Math.sin(a) * R * 0.4)
      const end = V(Math.cos(a) * R * 2.1, y + R * 0.9, Math.sin(a) * R * 2.1)
      limb(bark, from, end, R * 0.28, R * 0.18, { sides: 5 })
    }
    return { bark: clampGround(trisGeometry(bark)), core: trisGeometry(core) }
  }, [height, radius, nr, stub, seed])

  return (
    <group {...props}>
      <Part color={barkColor} geometry={geo.bark} material={{ side: THREE.DoubleSide }} />
      <Part color={tint(barkColor, 0.1)} geometry={geo.core} material={{ side: THREE.DoubleSide }} />
    </group>
  )
}
