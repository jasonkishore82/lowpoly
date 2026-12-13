/**
 * Dock Platform: a square deck of hand-hewn planks (running along X) on a beam frame, carried
 * by four octagonal log posts whose pale chamfered tops stand above the deck, with a short
 * flight of steps centred on the front (+Z): two solid stringers with a flat foot on the
 * ground and wavy-fronted treads housed between them. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { board, roundPost, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Dock Platform',
  category: 'Structures',
  tags: ['dock', 'deck', 'pier', 'platform', 'water', 'countryside'],
  description: 'Square plank deck on four log posts with pale cut tops, and steps down the front.',
  reference: '/references/countryside/dock-platform.png',
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    cutColor: { type: 'color', default: '#e6b899', label: 'Post tops' },
    width: { type: 'number', min: 1, max: 3, step: 0.1, default: 1.7, label: 'Width' },
    depth: { type: 'number', min: 1, max: 3, step: 0.1, default: 1.6, label: 'Depth' },
    height: { type: 'number', min: 0.4, max: 1.2, step: 0.05, default: 0.75, label: 'Deck height' },
    steps: { type: 'boolean', default: true, label: 'Steps' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const POST_R = 0.12
const RISE = 0.38 // post top above the deck
const BEAM = 0.12
const PLANK_T = 0.055
const GAP = 0.028
const STR_T = 0.06 // stringer thickness
const STR_D = 0.17 // stringer depth, square to its slope

/** Stringer profile in (z, y): top edge from the deck to the ground, cut flat at both ends. */
function stringer(top, run) {
  const h0 = STR_D * Math.hypot(top, run) / run // vertical depth of the board
  const s = new THREE.Shape()
  s.moveTo(0, top)
  s.lineTo(run, 0)
  s.lineTo(run - (h0 * run) / top, 0)
  s.lineTo(0, top - h0)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: STR_T, bevelEnabled: false })
  g.rotateY(-Math.PI / 2) // shape x -> world z, extrusion -> world -x
  g.translate(STR_T / 2, 0, 0)
  return g
}

export default function DockPlatform({
  woodColor = '#a7714f', cutColor = '#e6b899', width = 1.7, depth = 1.6, height = 0.75, steps = true, seed = 4, ...props
}) {
  const W = width, D = depth, H = height
  const top = H + PLANK_T // walking surface
  const n = Math.max(4, Math.round(D / 0.23))
  const pd = (D - (n - 1) * GAP) / n
  const px = W / 2 - POST_R * 0.35, pz = D / 2 - POST_R * 0.35
  const stepW = Math.min(W * 0.52, 1.1)
  const run = top * 0.85
  const treads = Math.max(2, Math.round(top / 0.2))

  const geo = useGeometry(() => ({
    posts: [0, 1, 2, 3].map((i) => roundPost(POST_R, H + RISE, { seed: seed * 11 + i })),
    planks: Array.from({ length: n }, (_, i) => board([W - 0.04, PLANK_T, pd], { seed: seed * 23 + i, wobble: [0, 0.12, 0.1], segs: 3 })),
    beamX: board([W - 2 * POST_R, BEAM, BEAM * 0.8], { seed: seed + 3, wobble: 0.05, segs: 2 }),
    beamZ: board([BEAM * 0.8, BEAM, D - 2 * POST_R], { seed: seed + 5, wobble: 0.05, segs: 2 }),
    stringer: stringer(top, run),
    tread: Array.from({ length: treads }, (_, i) => board([stepW - STR_T, 0.045, 0.17], { seed: seed * 7 + i, wobble: [0, 0.1, 0.18], segs: 3 })),
  }), [W, D, H, n, pd, top, run, stepW, treads, seed])

  const shades = tints(n + treads + 4, seed)
  const wood = woodColor
  const dark = tint(wood, -0.05)

  return (
    <group {...props}>
      {geo.posts.map((g, i) => (
        <group key={i} position={[(i % 2 ? 1 : -1) * px, 0, (i < 2 ? 1 : -1) * pz]}>
          <Part color={tint(wood, shades[n + treads + i] - 0.02)} geometry={g.body} />
          <Part color={cutColor} geometry={g.cap} />
        </group>
      ))}
      {/* Beam frame under the planks */}
      {[1, -1].map((s) => <Part key={`x${s}`} color={dark} geometry={geo.beamX} position={[0, H - BEAM / 2, s * (pz - 0.01)]} />)}
      {[1, -1].map((s) => <Part key={`z${s}`} color={dark} geometry={geo.beamZ} position={[s * (px - 0.01), H - BEAM / 2, 0]} />)}
      {/* Deck planks across (along X) */}
      {geo.planks.map((g, i) => (
        <Part key={i} color={tint(wood, shades[i])} geometry={g} position={[0, H + PLANK_T / 2, -D / 2 + pd / 2 + i * (pd + GAP)]} />
      ))}
      {steps && (
        <group position={[0, 0, D / 2]}>
          {[-1, 1].map((s) => <Part key={s} color={dark} geometry={geo.stringer} position={[s * (stepW / 2), 0, 0]} />)}
          {geo.tread.map((g, i) => {
            const y = top * (1 - (i + 1) / (treads + 1)) // tread top
            const z = run * (1 - y / top) - 0.09 // tucked under the stringer's top edge
            return <Part key={i} color={tint(wood, shades[n + i])} geometry={g} position={[0, y - 0.0225, z]} />
          })}
        </group>
      )}
    </group>
  )
}
