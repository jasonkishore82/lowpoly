/**
 * Flag on a Pole: a tall log pole (`roundPost`) with a gold ball on top, set in a chamfered
 * stone block, flying a two-colour flag that ripples in the wind. The flag is a `ribbon`
 * (cloth.js) whose points are moved every frame.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, seeded, useGeometry } from '@/lib/geometry'
import { ribbon } from '@/lib/cloth'
import { boxPoints, hull } from '@/lib/rock'
import { roundPost } from '@/lib/wood'

export const meta = {
  name: 'Flag on a Pole',
  category: 'Structures',
  tags: ['flag', 'pole', 'banner', 'wind', 'castle', 'camp', 'asset-ideas'],
  description: 'Tall pole in a stone block flying a rippling two-colour flag, a gold ball on top.',
  reference: null,
  params: {
    flagColor: { type: 'color', default: '#d23c3c', label: 'Flag' },
    stripeColor: { type: 'color', default: '#f2e6c8', label: 'Stripe' },
    poleColor: { type: 'color', default: '#8a5a3c', label: 'Pole' },
    stoneColor: { type: 'color', default: '#a8a6a0', label: 'Stone' },
    height: { type: 'number', min: 1.2, max: 4, step: 0.1, default: 2.4, label: 'Height' },
    wind: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.5, label: 'Wind' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const COLS = 7, ROWS = 4 // flag grid: along the fly, and down the hoist

/** Flag cloth: ribbon down a vertical path, spanning x0..x1 out from the pole. */
function cloth(len, h, y0) {
  const path = Array.from({ length: ROWS + 1 }, (_, k) => [0, y0 - (k / ROWS) * h])
  return ribbon(path, 0, len, { sub: COLS })
}

/** Ripple: z grows from nothing at the pole to `amp` at the free edge. */
function ripple(geo, base, len, amp, t) {
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = base[i * 3], y = base[i * 3 + 1]
    const f = x / len
    p.setXYZ(i, x - f * f * amp * 0.25, y - f * amp * 0.12, Math.sin(x * 9 - t * 5 + y * 2) * amp * 0.35 * f)
  }
  p.needsUpdate = true
  geo.computeVertexNormals()
}

export default function FlagPole({
  flagColor = '#d23c3c', stripeColor = '#f2e6c8', poleColor = '#8a5a3c', stoneColor = '#a8a6a0',
  height = 2.4, wind = 0.5, seed = 2, ...props
}) {
  const H = height
  const fl = H * 0.36, fh = H * 0.23 // flag length and height
  const top = H - 0.08
  const geo = useGeometry(() => {
    const p = roundPost(0.035, H, { seed, sides: 7, taper: 1.15 })
    const a = cloth(fl, fh / 2, top), b = cloth(fl, fh / 2, top - fh / 2)
    return {
      pole: merge([p.body, p.cap]),
      ball: new THREE.SphereGeometry(0.055, 7, 5).translate(0, H + 0.04, 0),
      block: hull(boxPoints(seeded(seed), [-0.2, 0, -0.2], [0.2, 0.22, 0.2], { cut: 0.2, jit: 0.04 })),
      flags: [a, b], bases: [a, b].map((g) => g.attributes.position.array.slice()),
    }
  }, [H, fl, fh, top, seed])

  const amp = wind * fl * 0.35
  const last = useRef(-1)
  useFrame(({ clock }) => {
    if (wind === 0 && last.current === 0) return
    geo.flags.forEach((g, i) => ripple(g, geo.bases[i], fl, amp, clock.elapsedTime))
    last.current = wind
  })
  // Still frame for first render (and the offline preview).
  if (last.current === -1) geo.flags.forEach((g, i) => ripple(g, geo.bases[i], fl, amp, 0))

  const cloth2 = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={stoneColor} geometry={geo.block} />
      <Part color={poleColor} geometry={geo.pole} />
      <Part color="#d4a83a" geometry={geo.ball} material={{ metalness: 0.4, roughness: 0.4 }} />
      <group position={[0.03, 0, 0]}>
        <Part color={flagColor} geometry={geo.flags[0]} material={cloth2} />
        <Part color={stripeColor} geometry={geo.flags[1]} material={cloth2} />
      </group>
    </group>
  )
}
