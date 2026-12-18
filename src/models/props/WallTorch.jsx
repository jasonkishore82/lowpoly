/**
 * Wall Torch: a wooden torch with a cloth-wrapped head bound by two cords and a faceted flame
 * (the shared `Fire`). Mounted in an iron ring bracket on a section of dressed stone wall
 * (blocks in running bond like Stone Wall Ruin, boxes with their corners nudged, but whole),
 * or the head set on top of a tall log pole (`roundPost`) stuck in the ground.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, merge, seeded, useGeometry } from '@/lib/geometry'
import { Fire, flameGeometry } from '@/lib/fire'
import { clampGround, limb, trisGeometry } from '@/lib/rock'
import { Beam, Box } from '@/lib/parts'
import { roundPost, tint } from '@/lib/wood'

export const meta = {
  name: 'Wall Torch',
  category: 'Props',
  tags: ['torch', 'fire', 'light', 'wall', 'bracket', 'dungeon', 'asset-ideas'],
  description: 'Cloth-wrapped burning torch in an iron bracket on a stone wall, or on a tall pole.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#7a4a2e', label: 'Wood' },
    clothColor: { type: 'color', default: '#5a4636', label: 'Cloth' },
    metalColor: { type: 'color', default: '#3d3f44', label: 'Iron' },
    stoneColor: { type: 'color', default: '#b9b4aa', label: 'Wall' },
    flameColor: { type: 'color', default: '#f08a3c', label: 'Flame' },
    mount: { type: 'select', options: ['wall', 'post'], default: 'wall', label: 'Mount' },
    lit: { type: 'boolean', default: true, label: 'Lit' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const WALL_FRONT = 0.1 // wall blocks are 0.2 deep, centred on z = 0
const WALL_W = 0.7, COURSES = 6, BH = 0.13
const TILT = 0.35 // torch leans out from the wall

/** Whole wall section: COURSES rows of blocks in running bond, half blocks at the ends. */
function wallBlocks(seed) {
  const rand = seeded(seed)
  const out = []
  const bl = WALL_W / 2.5
  for (let r = 0; r < COURSES; r++) {
    const xs = [-WALL_W / 2]
    for (let x = -WALL_W / 2 + (r % 2 ? bl / 2 : bl); x < WALL_W / 2 - 0.04; x += bl) xs.push(x)
    xs.push(WALL_W / 2)
    for (let i = 0; i < xs.length - 1; i++) {
      const w = xs[i + 1] - xs[i] - 0.008
      const g = jitter(new THREE.BoxGeometry(w, BH - 0.006, WALL_FRONT * 2), 0.006, seed * 31 + r * 7 + i)
        .translate((xs[i] + xs[i + 1]) / 2, r * BH + BH / 2, 0)
      out.push({ g: r === 0 ? clampGround(g) : g, shade: (rand() - 0.5) * 0.08 })
    }
  }
  return out
}

/** Cloth head (bottom at y = 0) with two cord bands, and its flames above it. */
function headParts(seed) {
  const cloth = new THREE.CylinderGeometry(0.044, 0.034, 0.09, 7).translate(0, 0.045, 0)
  const cord = merge([0.018, 0.07].map((y) => new THREE.TorusGeometry(0.043, 0.006, 3, 8).rotateX(Math.PI / 2).translate(0, y, 0)))
  const f = (r, hh, i) => flameGeometry(r, hh, seed * 7 + i)
  const flames = [
    { g: f(0.05, 0.22, 0), pos: [0, 0.08, 0] },
    { g: f(0.032, 0.13, 1), pos: [0.025, 0.08, 0.01], tz: -0.3 },
    { g: f(0.03, 0.12, 2), pos: [-0.022, 0.08, -0.01], tz: 0.3 },
    { g: f(0.028, 0.12, 3), pos: [0, 0.08, 0.02], tx: 0.2, inner: true },
  ]
  return { cloth, cord, flames }
}

export default function WallTorch({
  woodColor = '#7a4a2e', clothColor = '#5a4636', metalColor = '#3d3f44', flameColor = '#f08a3c',
  stoneColor = '#b9b4aa', mount = 'wall', lit = true, seed = 3, ...props
}) {
  const wall = mount !== 'post'
  const ringY = 0.45, ringZ = WALL_FRONT + 0.09
  const geo = useGeometry(() => {
    const h = []
    limb(h, new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.34, 0), 0.016, 0.024, { sides: 6, capStart: true })
    return { handle: trisGeometry(h), wall: wallBlocks(seed), post: roundPost(0.032, 1.1, { seed, sides: 7 }).body, ...headParts(seed) }
  }, [seed])

  // Wall: the torch passes through the ring a quarter of the way up, leaning out from the wall.
  const dir = new THREE.Vector3(0, Math.cos(TILT), Math.sin(TILT))
  const base = new THREE.Vector3(0, ringY, ringZ).addScaledVector(dir, -0.1)
  const head = (
    <>
      <Part color={clothColor} geometry={geo.cloth} />
      <Part color="#8a7a5c" geometry={geo.cord} />
      {lit && <Fire flames={geo.flames} color={flameColor} lightY={0.25} lightIntensity={1.8}
        embers={[{ x: 0.01, z: 0 }]} emberY={0.28} emberRise={0.3} />}
    </>
  )

  return (
    <group {...props}>
      {wall ? (
        <>
          {geo.wall.map((b, i) => <Part key={i} color={tint(stoneColor, b.shade)} geometry={b.g} />)}
          <Box a={[0.07, 0.13, 0.014]} color={metalColor} position={[0, ringY - 0.03, WALL_FRONT + 0.007]} />
          <Beam from={[0, ringY - 0.07, WALL_FRONT + 0.01]} to={[0, ringY - 0.012, ringZ]} a={[0.016, 0.016]} color={metalColor} />
          <Part color={metalColor} position={[0, ringY, ringZ]} rotation={[Math.PI / 2 - TILT, 0, 0]}>
            <torusGeometry args={[0.03, 0.007, 3, 8]} />
          </Part>
          <group position={base.toArray()} rotation={[TILT, 0, 0]}>
            <Part color={woodColor} geometry={geo.handle} />
            <group position={[0, 0.33, 0]}>{head}</group>
          </group>
        </>
      ) : (
        <>
          <Part color={woodColor} geometry={geo.post} />
          <group position={[0, 1.06, 0]}>{head}</group>
        </>
      )}
    </group>
  )
}
