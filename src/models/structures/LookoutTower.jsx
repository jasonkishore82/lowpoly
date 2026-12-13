/**
 * Lookout Tower: four tall square posts carrying a railed upper platform and a low lower
 * deck, one diagonal brace on each side and a ladder leaning against the front (+Z).
 * Built from its 8-view turnaround.
 */
import { Box } from '@/lib/parts'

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
  },
}

const POST = 0.11
const BEAM = 0.1
const PLANK_T = 0.045
const RAIL = 0.055

export default function LookoutTower({ woodColor = '#9c6a48', height = 2.8, footprint = 1.4, ladder = true, ...props }) {
  const wood = woodColor
  const S = footprint
  const topDeck = height - 0.75 // upper platform surface
  const lowDeck = 0.45
  const railTop = height
  const c = S / 2 - POST / 2 // post centre offset

  const deck = (y, key) => {
    const planks = 7
    const pw = (S / planks) * 0.88
    return (
      <group key={key}>
        {[-1, 1].map((s) => <Box key={`fx${s}`} a={[S + 0.1, BEAM, BEAM]} color={wood} position={[0, y - BEAM / 2, s * c]} />)}
        {[-1, 1].map((s) => <Box key={`fz${s}`} a={[BEAM, BEAM, S + 0.1]} color={wood} position={[s * c, y - BEAM / 2, 0]} />)}
        {Array.from({ length: planks }, (_, i) => (
          <Box key={i} a={[pw, PLANK_T, S + 0.1]} color={wood} position={[(i / (planks - 1) - 0.5) * (S - pw), y + PLANK_T / 2, 0]} />
        ))}
      </group>
    )
  }

  // Diagonal brace across one face, from lower deck to upper deck.
  const braceLen = Math.hypot(S, topDeck - lowDeck)
  const braceAngle = Math.atan2(S, topDeck - lowDeck)
  const faces = [
    { pos: [0, 0, -c], ry: 0 }, // back
    { pos: [c, 0, 0], ry: Math.PI / 2 }, // right
    { pos: [-c, 0, 0], ry: -Math.PI / 2 }, // left
  ]

  // Ladder leaning against the front edge of the upper deck, left of centre.
  const ladX = -S * 0.22
  const ladTop = topDeck + 0.15
  const ladFoot = 0.9
  const ladLen = Math.hypot(ladTop, ladFoot)
  // A box standing along Y leans its top toward -Z for a negative X rotation, so the
  // foot ends up out at +Z where the rungs are.
  const ladAngle = Math.atan2(ladFoot, ladTop)
  const rungs = Math.round(ladLen / 0.28)

  return (
    <group {...props}>
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <Box key={`p${sx}${sz}`} a={[POST, railTop, POST]} color={wood} position={[sx * c, railTop / 2, sz * c]} />
      )))}
      {deck(lowDeck, 'low')}
      {deck(topDeck, 'top')}
      {/* Railing: two rails and a mid post on each side */}
      {[0, 1, 2, 3].map((i) => {
        const ry = (i * Math.PI) / 2
        return (
          <group key={`r${i}`} rotation={[0, ry, 0]}>
            {[0.4, 0.72].map((f) => (
              <Box key={f} a={[S + POST, RAIL, RAIL]} color={wood} position={[0, topDeck + (railTop - topDeck) * f, c + POST / 2 + RAIL / 2]} />
            ))}
            <Box a={[RAIL, railTop - topDeck - 0.1, RAIL]} color={wood} position={[0, topDeck + (railTop - topDeck) / 2, c + POST / 2 + RAIL / 2]} />
          </group>
        )
      })}
      {/* Braces */}
      {faces.map((f, i) => (
        <group key={`b${i}`} position={f.pos} rotation={[0, f.ry, 0]}>
          <Box a={[0.07, braceLen, 0.06]} color={wood} position={[0, (lowDeck + topDeck) / 2, -POST / 2 - 0.03]} rotation={[0, 0, (i % 2 ? -1 : 1) * braceAngle]} />
        </group>
      ))}
      {ladder && (
        <group position={[ladX, 0, c + POST / 2]}>
          {[-1, 1].map((s) => (
            <Box key={s} a={[0.05, ladLen, 0.07]} color={wood} position={[s * 0.22, ladTop / 2, ladFoot / 2]} rotation={[-ladAngle, 0, 0]} />
          ))}
          {Array.from({ length: rungs }, (_, i) => {
            const t = (i + 0.5) / rungs
            return <Box key={i} a={[0.44, 0.04, 0.05]} color={wood} position={[0, ladTop * t, ladFoot * (1 - t)]} rotation={[-ladAngle, 0, 0]} />
          })}
        </group>
      )}
    </group>
  )
}
