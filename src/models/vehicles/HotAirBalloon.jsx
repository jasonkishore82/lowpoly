/**
 * Hot Air Balloon: a faceted teardrop envelope over a small wicker basket.
 *
 * The envelope is a lathe of flat gores built by hand so every face can be painted: the
 * crown and the skirt alternate red and white gores, the widest part is a solid red belt
 * framed by two white rings, and a dark disc closes the crown. It is open at the mouth
 * (drawn double-sided). A red load frame stands on the basket corners with the burner on
 * top, and two ropes run from each frame corner up to the mouth ring.
 *
 * All heights come from the constants below, so ropes, frame and mouth always meet.
 * The basket floor sits on y = 0 and the passengers face +Z.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { paintedGeometry } from '@/lib/creature'
import { Box, Beam } from '@/lib/parts'

export const meta = {
  name: 'Hot Air Balloon',
  category: 'Vehicles',
  tags: ['balloon', 'hot air balloon', 'sky', 'aircraft', 'sky-island'],
  description: 'Striped faceted balloon envelope with a wicker basket and two passengers.',
  reference: '/references/sky-island.png',
  params: {
    mainColor: { type: 'color', default: '#e8321e', label: 'Envelope' },
    stripeColor: { type: 'color', default: '#f2f2f6', label: 'Stripes' },
    basketColor: { type: 'color', default: '#d9c3a0', label: 'Basket' },
    frameColor: { type: 'color', default: '#8a2a1c', label: 'Frame & rim' },
    gores: { type: 'int', min: 12, max: 20, step: 2, default: 16, label: 'Gores' },
    passengers: { type: 'boolean', default: true, label: 'Passengers' },
  },
}

// Basket and frame (y from the basket floor).
const BW = 0.6 // basket width
const BH = 0.43 // basket wall height
const WALL = 0.035
const FRAME_TOP = 0.85 // top of the load frame, burner sits here
const MOUTH_Y = 1.15 // envelope mouth
// Envelope.
const H = 3.5 // envelope height, mouth to crown
const R = 1.7 // widest radius
const R_MOUTH = 0.36
const Y_WIDE = 2.35 // height of the widest ring above the mouth

/** Envelope radius at height y above the mouth: sine flare below the belt, ellipse cap above. */
function radiusAt(y) {
  if (y <= Y_WIDE) return R_MOUTH + (R - R_MOUTH) * Math.sin((Math.PI / 2) * Math.min(1, y / Y_WIDE))
  const t = Math.min(1, (y - Y_WIDE) / (H - Y_WIDE))
  return R * Math.sqrt(Math.max(0, 1 - t * t))
}

// Ring heights as fractions of H; the colour bands start and end exactly on rings.
const RINGS = [0, 0.05, 0.11, 0.2, 0.31, 0.36, 0.46, 0.56, 0.66, 0.72, 0.8, 0.88, 0.94, 0.985, 0.997]
// Band of each strip between ring k and k+1: 's' = alternating gores, 'w' = white, 'r' = red.
const BANDS = ['s', 's', 's', 's', 'w', 'r', 'r', 'r', 'w', 's', 's', 's', 's', 's']

function envelopeTris(gores) {
  const rings = RINGS.map((f) => {
    const y = f * H
    const r = radiusAt(y)
    return Array.from({ length: gores }, (_, i) => {
      const a = (i / gores) * Math.PI * 2
      return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)
    })
  })
  const tris = []
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < gores; i++) {
      const j = (i + 1) % gores
      const a = rings[k][i], b = rings[k][j], c = rings[k + 1][i], d = rings[k + 1][j]
      const band = BANDS[k] === 's' ? (i % 2 ? 'w' : 'r') : BANDS[k]
      tris.push({ v: [a, c, b], band }, { v: [b, c, d], band })
    }
  }
  // Crown: a slightly domed dark disc closing the top ring.
  const top = rings[rings.length - 1]
  const apex = new THREE.Vector3(0, H, 0)
  for (let i = 0; i < gores; i++) tris.push({ v: [top[i], apex, top[(i + 1) % gores]], band: 'crown' })
  return tris
}

function Passenger({ x, shirt }) {
  return (
    <group position={[x, 0, 0.02]}>
      <Box a={[0.13, 0.26, 0.09]} position={[0, BH - 0.02, 0]} color={shirt} />
      <Part color="#e8b48a" position={[0, BH + 0.18, 0]}>
        <icosahedronGeometry args={[0.065, 0]} />
      </Part>
    </group>
  )
}

export default function HotAirBalloon({
  mainColor = '#e8321e', stripeColor = '#f2f2f6', basketColor = '#d9c3a0', frameColor = '#8a2a1c',
  gores = 16, passengers = true, ...props
}) {
  const n = Math.max(12, Math.round(gores / 2) * 2) // stripes need an even gore count
  const envelope = useGeometry(() => {
    const crown = new THREE.Color(mainColor).multiplyScalar(0.45).getStyle()
    const paint = { r: mainColor, w: stripeColor, crown }
    return paintedGeometry(envelopeTris(n), (t) => paint[t.band], { tone: 0.035, seed: n })
  }, [n, mainColor, stripeColor])

  // Frame corners and the mouth points each rope runs to (the two mouth vertices nearest the corner).
  const c = BW / 2 - WALL / 2
  const corners = [[c, c], [-c, c], [-c, -c], [c, -c]]
  const ropes = corners.flatMap(([x, z]) => {
    const a = Math.atan2(z, x)
    return [-1, 1].map((s) => {
      const b = a + (s * Math.PI) / n
      return { from: [x, FRAME_TOP, z], to: [Math.cos(b) * R_MOUTH * 0.97, MOUTH_Y + 0.01, Math.sin(b) * R_MOUTH * 0.97] }
    })
  })

  return (
    <group {...props}>
      {/* Envelope */}
      <group position={[0, MOUTH_Y, 0]}>
        <Part color="#ffffff" geometry={envelope} material={{ vertexColors: true, side: THREE.DoubleSide }} />
      </group>

      {/* Basket: floor, four walls, rim */}
      <Box a={[BW, WALL, BW]} position={[0, WALL / 2, 0]} color={basketColor} />
      <Box a={[BW, BH, WALL]} position={[0, BH / 2, BW / 2 - WALL / 2]} color={basketColor} />
      <Box a={[BW, BH, WALL]} position={[0, BH / 2, -BW / 2 + WALL / 2]} color={basketColor} />
      <Box a={[WALL, BH, BW - 2 * WALL]} position={[BW / 2 - WALL / 2, BH / 2, 0]} color={basketColor} />
      <Box a={[WALL, BH, BW - 2 * WALL]} position={[-BW / 2 + WALL / 2, BH / 2, 0]} color={basketColor} />
      {[1, -1].map((s) => (
        <Box key={`rz${s}`} a={[BW + 0.04, 0.05, 0.06]} position={[0, BH, s * (BW / 2 - 0.01)]} color={frameColor} />
      ))}
      {[1, -1].map((s) => (
        <Box key={`rx${s}`} a={[0.06, 0.05, BW + 0.04]} position={[s * (BW / 2 - 0.01), BH, 0]} color={frameColor} />
      ))}

      {/* Load frame: four uprights from the rim to a square top with the burner */}
      {corners.map(([x, z], i) => (
        <Beam key={`u${i}`} from={[x, BH, z]} to={[x, FRAME_TOP, z]} a={[0.025, 0.025]} color={frameColor} />
      ))}
      {corners.map(([x, z], i) => {
        const [x2, z2] = corners[(i + 1) % 4]
        return <Beam key={`t${i}`} from={[x, FRAME_TOP, z]} to={[x2, FRAME_TOP, z2]} a={[0.025, 0.025]} color={frameColor} />
      })}
      <Part color="#4a4f57" position={[0, FRAME_TOP + 0.05, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.12, 6]} />
      </Part>
      {corners.map(([x, z], i) => (
        <Beam key={`b${i}`} from={[x, FRAME_TOP, z]} to={[x * 0.25, FRAME_TOP + 0.03, z * 0.25]} a={[0.018, 0.018]} color="#4a4f57" />
      ))}

      {/* Ropes from the frame corners to the mouth */}
      {ropes.map((r, i) => (
        <Beam key={`r${i}`} {...r} a={[0.012, 0.012]} color="#4a4f57" />
      ))}

      {passengers && (
        <>
          <Passenger x={-0.12} shirt="#e0b030" />
          <Passenger x={0.12} shirt="#3b5fb0" />
        </>
      )}
    </group>
  )
}
