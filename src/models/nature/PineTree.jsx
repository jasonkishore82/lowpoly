/**
 * Pine Tree: a thin six-sided trunk carrying stacked tiers of separate flat needle blades.
 * Each blade leaves the trunk, droops outward and bends down again at its middle; blades get
 * wider towards their tips, so each tier reads as a skirt of overlapping planks. Tiers narrow
 * to a sharp tip. Built from the Countryside sheets (the drooping-blade pines on sheets 1, 2, 4).
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import { trisGeometry } from '@/lib/rock'

const SHADES = { light: '#5cc75a', mid: '#3fa46a', dark: '#2f7d4a' }

export const meta = {
  name: 'Pine Tree',
  category: 'Nature',
  tags: ['tree', 'pine', 'conifer', 'forest', 'countryside'],
  description: 'Tall pine with tiers of separate drooping needle blades narrowing to a sharp tip.',
  reference: '/references/countryside-1.png',
  params: {
    shade: { type: 'select', options: ['light', 'mid', 'dark', 'custom'], default: 'mid', label: 'Shade' },
    color: { type: 'color', default: '#3fa46a', label: 'Custom colour' },
    trunkColor: { type: 'color', default: '#8a5a3c', label: 'Trunk' },
    height: { type: 'number', min: 1, max: 6, step: 0.05, default: 3, label: 'Height' },
    tiers: { type: 'int', min: 4, max: 10, default: 7, label: 'Tiers' },
    width: { type: 'number', min: 0.2, max: 0.45, step: 0.01, default: 0.3, label: 'Width' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function PineTree({
  shade = 'mid', color = '#3fa46a', trunkColor = '#8a5a3c', height = 3, tiers = 7, width = 0.3, seed = 5, ...props
}) {
  const n = Math.max(2, Math.round(tiers))
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height
    const trunkH = H * 0.16
    const crown = H - trunkH
    const tr = H * 0.028
    const out = [[], []] // two tones, alternating by tier
    const V = (x, y, z) => new THREE.Vector3(x, y, z)
    for (let t = 0; t < n; t++) {
      const f = t / n // 0 at the bottom tier
      const y0 = trunkH + crown * f * 0.92 + crown * 0.08
      const L = H * width * (1 - f * 0.82) // blade reach
      const k = Math.max(6, Math.round(12 - f * 6)) // blades round this tier
      const off = rand() * Math.PI * 2
      for (let b = 0; b < k; b++) {
        const a = off + (b / k) * Math.PI * 2 + (rand() - 0.5) * 0.25
        const dx = Math.cos(a), dz = Math.sin(a)
        const px = -dz, pz = dx // across the blade
        const reach = L * (0.85 + rand() * 0.3)
        const w0 = tr * 0.9 + reach * 0.14, w1 = reach * 0.5, w2 = reach * 0.6 // widths at root, bend, tip
        const r0 = tr * 0.5
        const top = y0 + crown * 0.05
        const drop = Math.min(1, (top - H * 0.04) / (reach * 0.62)) // wide low tiers must not droop into the ground
        const r1 = r0 + reach * 0.5, d1 = reach * 0.22 * drop // first half droops gently
        const r2 = r0 + reach * 0.95, d2 = reach * 0.62 * drop // then bends down harder
        const P = (r, d, w) => [V(dx * r + px * w / 2, top - d, dz * r + pz * w / 2), V(dx * r - px * w / 2, top - d, dz * r - pz * w / 2)]
        const [a0, b0] = P(r0, 0, w0), [a1, b1] = P(r1, d1, w1), [a2, b2] = P(r2, d2, w2)
        out[t % 2].push(a0, a1, b0, b0, a1, b1, a1, a2, b1, b1, a2, b2)
      }
    }
    // The tip: a narrow six-sided spike above the last tier.
    const tip = new THREE.ConeGeometry(H * width * 0.12, crown * 0.22, 6).translate(0, H - crown * 0.11, 0)
    const trunk = new THREE.CylinderGeometry(tr * 0.8, tr, H * 0.9, 6).translate(0, H * 0.45, 0)
    return { a: trisGeometry(out[0]), b: trisGeometry(out[1]), tip, trunk }
  }, [n, height, width, seed])

  const leaf = shade === 'custom' ? color : SHADES[shade] ?? SHADES.mid
  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={trunkColor} geometry={geo.trunk} />
      <Part color={leaf} geometry={geo.a} material={ds} />
      <Part color={tint(leaf, 0.05)} geometry={geo.b} material={ds} />
      <Part color={tint(leaf, 0.05)} geometry={geo.tip} />
    </group>
  )
}
