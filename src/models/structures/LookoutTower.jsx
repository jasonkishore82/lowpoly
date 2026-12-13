/**
 * Lookout Tower: four tall hand-hewn square posts carrying a railed upper platform and a low
 * deck, one diagonal brace on every face, and a ladder centred on the front (+Z) that leans on
 * the upper deck edge and rises through a gap in the front railing. Rails run past the corner
 * posts, log-cabin style. Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { Beam, Box } from '@/lib/parts'
import { useGeometry } from '@/lib/geometry'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Lookout Tower',
  category: 'Structures',
  tags: ['tower', 'lookout', 'watchtower', 'platform', 'ladder', 'countryside'],
  description: 'Tall four-post wooden lookout with a railed top platform, a low deck, braces and a ladder.',
  reference: '/references/countryside/lookout-tower.png',
  params: {
    woodColor: { type: 'color', default: '#9c6a48', label: 'Wood' },
    height: { type: 'number', min: 2, max: 4, step: 0.1, default: 2.8, label: 'Height' },
    footprint: { type: 'number', min: 1, max: 2, step: 0.1, default: 1.4, label: 'Footprint' },
    ladder: { type: 'boolean', default: true, label: 'Ladder' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

const POST = 0.12
const BEAM = 0.11
const PLANK_T = 0.05
const GAP = 0.025
const RAIL = 0.07
const OVER = 0.09 // how far rails run past the corner posts
const LAD_W = 0.42

export default function LookoutTower({ woodColor = '#9c6a48', height = 2.8, footprint = 1.4, ladder = true, seed = 6, ...props }) {
  const wood = woodColor
  const H = height, S = footprint
  const c = S / 2 - POST / 2 // post centre offset
  const topDeck = H * 0.78 // upper walking surface
  const lowDeck = H * 0.21
  const rails = [H * 0.88, H * 0.965]
  const n = 7
  const deckD = S + 0.08
  const pd = (deckD - (n - 1) * GAP) / n
  const face = c + POST / 2 + 0.03 // outer face plane for braces
  const railOff = c + POST / 2 + RAIL / 2
  const gap = LAD_W + 0.12 // opening in the front railing

  const geo = useGeometry(() => ({
    post: [0, 1, 2, 3].map((i) => board([POST, H, POST], { seed: seed * 19 + i, wobble: 0.07, segs: 3 })),
    plank: Array.from({ length: n }, (_, i) => board([S + 0.08, PLANK_T, pd], { seed: seed * 31 + i, wobble: [0, 0.1, 0.1], segs: 2 })),
    beam: board([S + 0.12, BEAM, BEAM * 0.8], { seed: seed + 2, wobble: 0.05, segs: 2 }),
    rail: board([S + 2 * OVER + POST, RAIL, RAIL * 0.8], { seed: seed + 4, wobble: 0.08, segs: 3 }),
    half: board([(S + 2 * OVER + POST - gap) / 2, RAIL, RAIL * 0.8], { seed: seed + 8, wobble: 0.08, segs: 2 }),
  }), [H, S, pd, gap, seed])

  const shades = tints(n * 2 + 8, seed)
  const dark = tint(wood, -0.05)

  const deck = (y, key, k0) => (
    <group key={key}>
      {[0, Math.PI / 2, Math.PI, -Math.PI / 2].map((ry) => (
        <group key={ry} rotation={[0, ry, 0]}>
          <Part color={dark} geometry={geo.beam} position={[0, y - PLANK_T - BEAM / 2, c]} />
        </group>
      ))}
      {geo.plank.map((g, i) => (
        <Part key={i} color={tint(wood, shades[k0 + i])} geometry={g} position={[0, y - PLANK_T / 2, -deckD / 2 + pd / 2 + i * (pd + GAP)]} />
      ))}
    </group>
  )

  // Railing on one side, built facing +Z then turned into place. The front side has a gap.
  const railing = (ry, front) => {
    const halfLen = (S + 2 * OVER + POST - gap) / 2
    const balX = front ? [-gap / 2 - 0.02, gap / 2 + 0.02] : [-S / 4, 0, S / 4]
    return (
      <group key={ry} rotation={[0, ry, 0]}>
        {rails.map((y, k) => (front
          ? [-1, 1].map((s) => <Part key={`${k}${s}`} color={wood} geometry={geo.half} position={[s * (gap / 2 + halfLen / 2), y, railOff + k * 0.005]} />)
          : <Part key={k} color={wood} geometry={geo.rail} position={[0, y, railOff + (ry === 0 ? 0 : k * 0.005)]} />
        ))}
        {balX.map((x) => {
          const tall = x === 0 ? 0.1 : 0.03
          const h = rails[1] + RAIL / 2 + tall - topDeck
          return <Box key={x} a={[0.065, h, 0.06]} color={tint(wood, -0.02)} position={[x, topDeck + h / 2, railOff - RAIL / 2 - 0.03]} />
        })}
      </group>
    )
  }

  // Braces: one per face, by their end points. Seen from outside, front and back run up to
  // -X; both sides run up toward the front (+Z), as in the side views.
  const yb = lowDeck + 0.04, yt = topDeck - PLANK_T - BEAM - 0.02
  const braces = [
    [[c, yb, face], [-c, yt, face], [0.1, 0.055]],
    [[c, yb, -face], [-c, yt, -face], [0.1, 0.055]],
    [[-face, yb, -c], [-face, yt, c], [0.055, 0.1]],
    [[face, yb, -c], [face, yt, c], [0.055, 0.1]],
  ]

  // Ladder: leans on the front edge of the upper deck and rises to the lower rail.
  const edgeZ = deckD / 2 + 0.04
  const out = topDeck * 0.3 // foot distance in front of the deck edge
  const zAt = (y) => edgeZ + out * (1 - y / topDeck)
  const ladTop = rails[0] + 0.04
  const rungs = []
  for (let y = 0.3; y < topDeck - 0.05; y += 0.27) rungs.push(y)

  return (
    <group {...props}>
      {geo.post.map((g, i) => (
        <Part key={i} color={tint(wood, shades[n * 2 + i] - 0.02)} geometry={g} position={[(i % 2 ? 1 : -1) * c, H / 2, (i < 2 ? 1 : -1) * c]} />
      ))}
      {deck(lowDeck, 'low', 0)}
      {deck(topDeck, 'top', n)}
      {railing(0, true)}
      {railing(Math.PI / 2, false)}
      {railing(Math.PI, false)}
      {railing(-Math.PI / 2, false)}
      {braces.map(([a, b, s], i) => <Beam key={i} from={a} to={b} a={s} color={dark} />)}
      {ladder && (
        <group>
          {[-1, 1].map((s) => (
            <Beam key={s} from={[s * LAD_W / 2, 0.012, zAt(0.012)]} to={[s * LAD_W / 2, ladTop, zAt(ladTop)]} a={[0.055, 0.075]} color={wood} />
          ))}
          {rungs.map((y) => (
            <Box key={y} a={[LAD_W + 0.05, 0.045, 0.05]} color={tint(wood, 0.03)} position={[0, y, zAt(y) + 0.01]} />
          ))}
        </group>
      )}
    </group>
  )
}
