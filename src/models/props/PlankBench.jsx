/**
 * Plank Bench: a low backless bench. Four planks laid lengthwise with small gaps rest on
 * three cross battens and two long aprons, carried by four square legs set in from the ends.
 * Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Plank Bench',
  category: 'Props',
  tags: ['bench', 'seat', 'furniture', 'wood', 'countryside'],
  description: 'Low backless bench of lengthwise planks on battens, aprons and four square legs.',
  reference: '/references/countryside/plank-bench.png',
  params: {
    woodColor: { type: 'color', default: '#9c5c3b', label: 'Wood' },
    length: { type: 'number', min: 0.8, max: 3, step: 0.05, default: 1.6, label: 'Length' },
    height: { type: 'number', min: 0.3, max: 0.7, step: 0.01, default: 0.42, label: 'Height' },
    planks: { type: 'int', min: 2, max: 6, default: 4, label: 'Planks' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const DEPTH = 0.5
const TOP = 0.05 // plank thickness
const GAP = 0.018
const LEG = 0.085
const INSET_X = 0.11 // leg centre from the bench end
const INSET_Z = 0.075 // leg centre from the long edge

export default function PlankBench({
  woodColor = '#9c5c3b', length = 1.6, height = 0.42, planks = 4, seed = 3, ...props
}) {
  const L = length
  const H = height
  const n = Math.max(1, Math.round(planks))
  const pw = (DEPTH - (n - 1) * GAP) / n
  const lx = L / 2 - INSET_X
  const lz = DEPTH / 2 - INSET_Z
  const legH = H - TOP

  const geo = useGeometry(() => ({
    planks: Array.from({ length: n }, (_, i) => board([L, TOP, pw], { seed: seed * 31 + i, wobble: 0.08, segs: 3 })),
    legs: [0, 1, 2, 3].map((i) => board([LEG, legH, LEG], { seed: seed * 17 + i, wobble: 0.1, segs: 2 })),
    apron: board([2 * lx + LEG, 0.07, 0.035], { seed: seed + 5, wobble: 0.06 }),
    batten: board([0.07, 0.04, DEPTH - 0.06], { seed: seed + 9, wobble: 0.06, segs: 1 }),
  }), [n, L, pw, legH, lx, seed])

  const shades = tints(n + 4, seed)
  return (
    <group {...props}>
      {geo.planks.map((g, i) => (
        <Part key={i} geometry={g} color={tint(woodColor, shades[i])}
          position={[0, H - TOP / 2, -DEPTH / 2 + pw / 2 + i * (pw + GAP)]} />
      ))}
      {geo.legs.map((g, i) => (
        <Part key={i} geometry={g} color={tint(woodColor, shades[n + i] - 0.03)}
          position={[(i % 2 ? 1 : -1) * lx, legH / 2, (i < 2 ? 1 : -1) * lz]} />
      ))}
      {[1, -1].map((s) => (
        <Part key={s} geometry={geo.apron} color={tint(woodColor, -0.04)} position={[0, legH - 0.035, s * lz]} />
      ))}
      {[-lx, 0, lx].map((x) => (
        <Part key={x} geometry={geo.batten} color={tint(woodColor, -0.05)} position={[x, legH - 0.02, 0]} />
      ))}
    </group>
  )
}
