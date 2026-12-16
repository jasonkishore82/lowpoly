/**
 * Dead Tree: a bare, crooked trunk that splits into a few thin angular branches, which fork
 * again into twigs. Every member is a tapered five-sided prism that runs a little past its
 * joint, so bends never open a gap; a flared base keeps it on the ground. Built from the
 * Countryside sheets (sheet 3, the bare trees between the broadleaf ones).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { clampGround, limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Dead Tree',
  category: 'Nature',
  tags: ['tree', 'dead', 'bare', 'branches', 'forest', 'countryside'],
  description: 'Bare crooked trunk splitting into thin angular branches and twigs.',
  reference: '/references/countryside-3.png',
  params: {
    barkColor: { type: 'color', default: '#7a4b3a', label: 'Bark' },
    height: { type: 'number', min: 0.8, max: 4, step: 0.05, default: 2, label: 'Height' },
    branches: { type: 'int', min: 2, max: 6, default: 4, label: 'Branches' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function DeadTree({ barkColor = '#7a4b3a', height = 2, branches = 4, seed = 3, ...props }) {
  const nb = Math.max(2, Math.round(branches))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height
    const r0 = H * 0.045
    const out = []
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    // Crooked trunk: three segments with a kink at each joint.
    const pts = [V(0, 0, 0)]
    for (let i = 1; i <= 3; i++) {
      const p = pts[i - 1].clone().add(V((rand() - 0.5) * H * 0.12, H * 0.2, (rand() - 0.5) * H * 0.12))
      pts.push(p)
    }
    for (let i = 0; i < 3; i++) limb(out, pts[i], pts[i + 1], r0 * (1 - i * 0.22), r0 * (1 - (i + 1) * 0.22))
    // A branch: two angular segments, forking once into twigs at its end.
    const grow = (from, dir, len, r, depth) => {
      const kink = dir.clone().add(V((rand() - 0.5) * 0.5, (rand() - 0.2) * 0.4, (rand() - 0.5) * 0.5)).normalize()
      const mid = from.clone().addScaledVector(dir, len * 0.5)
      const end = mid.clone().addScaledVector(kink, len * 0.5)
      limb(out, from, mid, r, r * 0.75)
      limb(out, mid, end, r * 0.75, r * 0.45)
      if (depth > 0) {
        const forks = 2
        for (let f = 0; f < forks; f++) {
          const sideA = Math.atan2(kink.z, kink.x) + (f ? 1 : -1) * (0.5 + rand() * 0.4)
          const d = V(Math.cos(sideA), 0.6 + rand() * 0.6, Math.sin(sideA)).normalize()
          grow(end, d, len * 0.55, r * 0.45, depth - 1)
        }
      }
    }
    const top = pts[3]
    const off = rand() * 6.3
    for (let b = 0; b < nb; b++) {
      const t = 0.55 + (b / nb) * 0.45 // branches leave the upper trunk
      const from = pts[1].clone().lerp(top, t)
      const a = off + (b / nb) * Math.PI * 2 + (rand() - 0.5) * 0.6
      const d = V(Math.cos(a), 0.5 + rand() * 0.7, Math.sin(a)).normalize()
      grow(from, d, H * (0.32 + rand() * 0.12) * (1.1 - t * 0.4), r0 * 0.55, 1)
    }
    grow(top, V((rand() - 0.5) * 0.4, 1, (rand() - 0.5) * 0.4).normalize(), H * 0.28, r0 * 0.5, 1)
    const wood = clampGround(trisGeometry(out))
    const base = new THREE.CylinderGeometry(r0 * 0.9, r0 * 1.7, H * 0.08, 5).translate(0, H * 0.04, 0)
    return { wood, base }
  }, [height, nb, seed])

  return (
    <group {...props}>
      <Part color={barkColor} geometry={geo.wood} material={{ side: THREE.DoubleSide }} />
      <Part color={barkColor} geometry={geo.base} />
    </group>
  )
}
