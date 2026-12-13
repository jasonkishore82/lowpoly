/**
 * Dock Platform: a square plank deck on four round posts whose pale cut tops stand above the
 * deck, with a short flight of steps at the front (+Z). Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Box } from '@/lib/parts'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Dock Platform',
  category: 'Structures',
  tags: ['dock', 'deck', 'pier', 'platform', 'water', 'countryside'],
  description: 'Square plank deck on four round posts with pale cut tops, and steps down the front.',
  reference: '/references/countryside/dock-platform.png',
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    cutColor: { type: 'color', default: '#e6b899', label: 'Post tops' },
    width: { type: 'number', min: 1, max: 3, step: 0.1, default: 1.7, label: 'Width' },
    depth: { type: 'number', min: 1, max: 3, step: 0.1, default: 1.5, label: 'Depth' },
    height: { type: 'number', min: 0.4, max: 1.2, step: 0.05, default: 0.75, label: 'Deck height' },
    steps: { type: 'boolean', default: true, label: 'Steps' },
  },
}

const POST_R = 0.11
const BEAM = 0.1
const PLANK_T = 0.05

export default function DockPlatform({
  woodColor = '#a7714f', cutColor = '#e6b899', width = 1.7, depth = 1.5, height = 0.75, steps = true, ...props
}) {
  const W = width, D = depth, H = height
  const postH = H + 0.3
  const geo = useGeometry(() => {
    const post = new THREE.CylinderGeometry(POST_R, POST_R * 1.05, postH, 8)
    post.translate(0, postH / 2, 0)
    const cap = new THREE.CylinderGeometry(POST_R * 0.98, POST_R * 0.98, 0.02, 8)
    return { post, cap }
  }, [postH])

  const wood = woodColor
  const deckY = H // top of beams, underside of planks
  const planks = Math.max(4, Math.round(D / 0.22))
  const plankD = (D / planks) * 0.86

  // Steps: stringers from the deck front edge down to the ground, treads between them.
  const stepRun = H * 0.9
  const stepN = Math.max(2, Math.round(H / 0.2))
  const strLen = Math.hypot(H, stepRun)
  const strAngle = Math.atan2(stepRun, H)
  const stepW = 0.6

  return (
    <group {...props}>
      {[-1, 1].map((sx) => [-1, 1].map((sz) => (
        <group key={`p${sx}${sz}`} position={[sx * (W / 2 - POST_R * 0.6), 0, sz * (D / 2 - POST_R * 0.6)]}>
          <Part color={wood} geometry={geo.post} />
          <Part color={cutColor} geometry={geo.cap} position={[0, postH, 0]} />
        </group>
      )))}
      {/* Frame beams */}
      <Box a={[W - 2 * POST_R, BEAM, BEAM]} color={wood} position={[0, deckY - BEAM / 2, D / 2 - BEAM / 2]} />
      <Box a={[W - 2 * POST_R, BEAM, BEAM]} color={wood} position={[0, deckY - BEAM / 2, -D / 2 + BEAM / 2]} />
      <Box a={[BEAM, BEAM, D]} color={wood} position={[W / 2 - BEAM / 2 - POST_R * 0.2, deckY - BEAM / 2, 0]} />
      <Box a={[BEAM, BEAM, D]} color={wood} position={[-W / 2 + BEAM / 2 + POST_R * 0.2, deckY - BEAM / 2, 0]} />
      {/* Deck planks running across (along X) */}
      {Array.from({ length: planks }, (_, i) => (
        <Box key={i} a={[W, PLANK_T, plankD]} color={wood} position={[0, deckY + PLANK_T / 2, (i / (planks - 1) - 0.5) * (D - plankD)]} />
      ))}
      {steps && (
        <group position={[0, 0, D / 2]}>
          {[-1, 1].map((s) => (
            <Box key={s} a={[0.06, strLen, 0.14]} color={wood}
              position={[s * stepW / 2, H / 2, stepRun / 2]} rotation={[-strAngle, 0, 0]} />
          ))}
          {Array.from({ length: stepN }, (_, i) => {
            const f = (i + 0.5) / stepN
            return <Box key={i} a={[stepW - 0.06, 0.04, 0.16]} color={wood} position={[0, H * (1 - f), stepRun * f]} />
          })}
        </group>
      )}
    </group>
  )
}
