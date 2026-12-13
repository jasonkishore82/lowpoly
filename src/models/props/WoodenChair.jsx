/**
 * Wooden Chair: a plank seat on four square legs with aprons, and two back posts that rake
 * slightly backwards and carry two gently bowed back slats. Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Wooden Chair',
  category: 'Props',
  tags: ['chair', 'seat', 'furniture', 'wood', 'countryside'],
  description: 'Two-plank seat on square legs with aprons and a raked back of two bowed slats.',
  reference: '/references/countryside/wooden-chair.png',
  params: {
    woodColor: { type: 'color', default: '#a0603c', label: 'Wood' },
    seatHeight: { type: 'number', min: 0.35, max: 0.6, step: 0.01, default: 0.47, label: 'Seat height' },
    backHeight: { type: 'number', min: 0.75, max: 1.3, step: 0.01, default: 0.98, label: 'Back height' },
    rake: { type: 'number', min: 0, max: 0.2, step: 0.01, default: 0.07, label: 'Back rake' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const W = 0.5 // seat width (X)
const D = 0.45 // seat depth (Z)
const T = 0.05 // seat thickness
const LEG = 0.05
const LX = W / 2 - 0.045 // leg centres
const LZ = D / 2 - 0.045

/** A back slat bowed backwards in the middle, as in the top view. */
function slat(w, h, seed) {
  const g = board([w, h, 0.026], { seed, wobble: 0.04, segs: 2 })
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) < 1e-4) p.setZ(i, p.getZ(i) - 0.016)
  p.needsUpdate = true
  g.computeVertexNormals()
  return g
}

export default function WoodenChair({
  woodColor = '#a0603c', seatHeight = 0.47, backHeight = 0.98, rake = 0.07, seed = 4, ...props
}) {
  const S = seatHeight
  const legH = S - T
  const backLen = Math.max(backHeight - S, 0.2) // post length above the seat
  const slatW = 2 * LX - 0.02

  const geo = useGeometry(() => ({
    // The two seat planks meet edge to edge: no wobble across X, or the seam opens.
    seat: [0, 1].map((i) => board([W / 2 - 0.0005, T, D], { seed: seed * 7 + i, wobble: [0, 0.05, 0], segs: 2 })),
    front: [0, 1].map((i) => board([LEG, legH, LEG], { seed: seed * 11 + i, wobble: 0.08, segs: 2 })),
    post: [0, 1].map((i) => board([LEG, S + backLen, LEG * 1.05], { seed: seed * 13 + i, wobble: 0.06, segs: 3 })),
    apronX: board([2 * LX, 0.06, 0.025], { seed: seed + 3, wobble: 0.04, segs: 1 }),
    apronZ: board([0.025, 0.06, 2 * LZ], { seed: seed + 5, wobble: 0.04, segs: 1 }),
    slats: [slat(slatW, 0.09, seed + 21), slat(slatW, 0.075, seed + 23)],
  }), [legH, S, backLen, slatW, seed])

  const sh = tints(10, seed)
  const c = (i, d = 0) => tint(woodColor, sh[i] + d)
  return (
    <group {...props}>
      {geo.seat.map((g, i) => (
        <Part key={i} geometry={g} color={c(i, 0.02)} position={[(i ? 1 : -1) * (W / 4), S - T / 2, 0]} />
      ))}
      {geo.front.map((g, i) => (
        <Part key={i} geometry={g} color={c(2 + i, -0.03)} position={[(i ? 1 : -1) * LX, legH / 2, LZ]} />
      ))}
      <Part geometry={geo.apronX} color={c(4, -0.05)} position={[0, legH - 0.03, LZ]} />
      {[1, -1].map((s) => (
        <Part key={s} geometry={geo.apronZ} color={c(5, -0.05)} position={[s * LX, legH - 0.03, 0]} />
      ))}
      {/* Back frame: pivots at seat level so the posts rake back above it. */}
      <group position={[0, S, -LZ]} rotation={[-rake, 0, 0]}>
        {geo.post.map((g, i) => (
          <Part key={i} geometry={g} color={c(6 + i, -0.02)} position={[(i ? 1 : -1) * LX, (backLen - S) / 2, 0]} />
        ))}
        <Part geometry={geo.apronX} color={c(8, -0.05)} position={[0, -T - 0.03, 0]} />
        <Part geometry={geo.slats[0]} color={c(8)} position={[0, backLen - 0.08, 0]} />
        <Part geometry={geo.slats[1]} color={c(9)} position={[0, backLen - 0.25, 0]} />
      </group>
    </group>
  )
}
