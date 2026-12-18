/**
 * Portal Ring: an upright ring of wedge-shaped stones standing on a stone plinth, filled with
 * a glowing swirl, with sparkles floating round it. The stones are hulls over jittered
 * wedges; the swirl is a glowing disc with spiral strokes (`strokeTris()`) on both faces; the
 * sparkles are the Sparkle model.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, merge, range, seeded, useGeometry } from '@/lib/geometry'
import { clampGround, hull, strokeTris, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'
import Sparkle from '@/models/props/Sparkle'

export const meta = {
  name: 'Portal Ring',
  category: 'Structures',
  tags: ['portal', 'gate', 'ring', 'magic', 'stone', 'glow', 'fantasy', 'asset-ideas'],
  description: 'Upright ring of wedge stones on a plinth, filled with a glowing swirl, sparkles round it.',
  reference: null,
  params: {
    stoneColor: { type: 'color', default: '#9d9aa6', label: 'Stone' },
    portalColor: { type: 'color', default: '#9b6bff', label: 'Portal' },
    radius: { type: 'number', min: 0.5, max: 3, step: 0.05, default: 1, label: 'Radius' },
    stones: { type: 'int', min: 7, max: 17, default: 11, label: 'Stones' },
    glow: { type: 'number', min: 0, max: 3, step: 0.05, default: 1.2, label: 'Glow' },
    sparkles: { type: 'boolean', default: true, label: 'Sparkles' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

export default function PortalRing({
  stoneColor = '#9d9aa6', portalColor = '#9b6bff', radius = 1, stones = 11, glow = 1.2, sparkles = true, seed = 2,
  ...props
}) {
  const Ro = radius, Ri = radius * 0.76, D = radius * 0.3
  const baseH = radius * 0.16
  const cy = baseH + Ro * 0.94 // ring centre: the bottom stone sinks a little into the plinth
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const n = Math.round(stones)
    const lists = [[], []]
    const step = (Math.PI * 2) / n
    for (let i = 0; i < n; i++) {
      const a0 = Math.PI / 2 - step / 2 + i * step + 0.02, a1 = a0 + step - 0.04 // first stone is the keystone at the top
      const key = i === 0
      const ro = Ro * (key ? 1.06 : 1), ri = Ri * (key ? 0.97 : 1)
      const pts = []
      for (const a of [a0, (a0 + a1) / 2, a1]) {
        for (const r of [ri, ro]) {
          for (const z of [-D / 2, D / 2]) {
            pts.push(new THREE.Vector3(Math.cos(a) * r * range(rand, 0.98, 1.02), cy + Math.sin(a) * r * range(rand, 0.98, 1.02), z * range(rand, 0.92, 1.05) * (key ? 1.1 : 1)))
          }
        }
      }
      lists[i % 2].push(hull(pts, { ground: false }))
    }
    // Plinth: two stepped slabs under the ring.
    const slab = (w, h, d, y, sd) => clampGround(jitter(new THREE.BoxGeometry(w, h, d, 1, 1, 1), h * 0.12, sd, [1, 0.3, 1]).translate(0, y + h / 2, 0))
    const plinth = merge([slab(Ro * 1.5, baseH * 0.55, D * 2.2, 0, seed), slab(Ro * 1.1, baseH * 0.5, D * 1.6, baseH * 0.5, seed + 1)])
    // Swirl: three spiral arms on each face of the glowing disc.
    const swirl = []
    for (const z of [0.004, -0.004]) {
      for (let arm = 0; arm < 3; arm++) {
        const path = []
        for (let k = 0; k <= 14; k++) {
          const t = k / 14
          const a = (arm / 3) * Math.PI * 2 + t * Math.PI * 1.4 * Math.sign(z)
          const r = Ri * (0.12 + t * 0.78)
          path.push([Math.cos(a) * r, cy + Math.sin(a) * r])
        }
        strokeTris(swirl, path, Ri * 0.05, z)
      }
    }
    return {
      a: merge(lists[0]), b: merge(lists[1]), plinth,
      disc: new THREE.CircleGeometry(Ri * 1.01, 18).translate(0, cy, 0),
      swirl: trisGeometry(swirl),
    }
  }, [Ro, Ri, D, cy, baseH, stones, seed])

  const ds = THREE.DoubleSide
  return (
    <group {...props}>
      <Part color={stoneColor} geometry={geo.a} />
      <Part color={tint(stoneColor, -0.05)} geometry={geo.b} />
      <Part color={tint(stoneColor, -0.09)} geometry={geo.plinth} />
      <Part color={portalColor} geometry={geo.disc} material={{ emissive: portalColor, emissiveIntensity: glow * 0.6, side: ds }} />
      <Part color={tint(portalColor, 0.2)} geometry={geo.swirl} material={{ emissive: tint(portalColor, 0.2), emissiveIntensity: glow, side: ds }} />
      {sparkles && (
        <>
          <Sparkle size={Ro * 0.12} color="#f6e37a" position={[-Ro * 1.15, cy + Ro * 0.55, D]} />
          <Sparkle size={Ro * 0.09} color="#f6e37a" position={[Ro * 1.2, cy + Ro * 0.1, -D * 0.5]} />
          <Sparkle size={Ro * 0.07} color="#f6e37a" position={[Ro * 0.5, cy + Ro * 1.05, D * 1.2]} />
        </>
      )}
    </group>
  )
}
