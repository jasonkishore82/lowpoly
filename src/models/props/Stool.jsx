/**
 * Stool: a round wooden seat on three or four splayed legs joined by thin rungs, or a square
 * seat of two planks on four legs (the Wooden Chair's seat). Leg feet are cut flat on the ground.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import { clampGround, limb, trisGeometry } from '@/lib/rock'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Stool',
  category: 'Props',
  tags: ['stool', 'seat', 'furniture', 'wood', 'tavern', 'asset-ideas'],
  description: 'Wooden stool with a round or square seat on splayed legs joined by rungs.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#a0603c', label: 'Wood' },
    height: { type: 'number', min: 0.25, max: 0.8, step: 0.01, default: 0.45, label: 'Seat height' },
    legs: { type: 'int', min: 3, max: 4, default: 3, label: 'Legs (round seat)' },
    shape: { type: 'select', options: ['round', 'square'], default: 'round', label: 'Seat' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const R = 0.17, T = 0.045

export default function Stool({ woodColor = '#a0603c', height = 0.45, legs = 3, shape = 'round', seed = 4, ...props }) {
  const H = height
  const square = shape === 'square'
  const n = square ? 4 : Math.round(legs)

  const geo = useGeometry(() => {
    const t = []
    const ang = (i) => (i / n) * Math.PI * 2 + (square ? Math.PI / 4 : Math.PI / 2)
    const at = (i, r, y) => new THREE.Vector3(Math.cos(ang(i)) * r, y, Math.sin(ang(i)) * r)
    const top = square ? R * 0.95 : R * 0.62
    const foot = top + H * 0.16
    // Feet start a little under the ground and are clamped flat to it.
    for (let i = 0; i < n; i++) limb(t, at(i, foot, -0.02), at(i, top, H - T), 0.022, 0.019, { sides: 6 })
    const lerp = (i, f) => at(i, foot + (top - foot) * f, H * f)
    const rungs = []
    for (let i = 0; i < n; i++) limb(rungs, lerp(i, 0.38), lerp((i + 1) % n, 0.38), 0.011, 0.011, { sides: 5 })
    const seat = square
      ? [0, 1].map((i) => board([R * 1.25 - 0.0005, T, R * 2.5], { seed: seed * 7 + i, wobble: [0, 0.05, 0], segs: 2 })
        .translate((i ? 1 : -1) * R * 0.625, H - T / 2, 0))
      : [jitter(new THREE.CylinderGeometry(R, R * 0.97, T, 10), 0.006, seed, [1, 0, 1]).translate(0, H - T / 2, 0)]
    return { legs: clampGround(trisGeometry(t)), rungs: trisGeometry(rungs), seat }
  }, [H, n, square, seed])

  const sh = tints(4, seed)
  return (
    <group {...props}>
      {geo.seat.map((g, i) => <Part key={i} color={tint(woodColor, sh[i] + 0.03)} geometry={g} />)}
      <Part color={tint(woodColor, sh[2] - 0.02)} geometry={geo.legs} />
      <Part color={tint(woodColor, sh[3] - 0.05)} geometry={geo.rungs} />
    </group>
  )
}
