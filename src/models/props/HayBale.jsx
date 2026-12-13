/**
 * Hay Bale: an upright drum of straw with a rounded top edge, a bulge between two straw
 * bands that pinch it in, octagonal raised rings on the domed top and loose straws poking
 * out around the sides and lying across the top. Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Hay Bale',
  category: 'Props',
  tags: ['hay', 'straw', 'bale', 'farm', 'medieval-market'],
  description: 'Round straw bale bound by two bands, with a ringed top and loose straws sticking out.',
  reference: '/references/medieval-market/hay-bale.png',
  params: {
    strawColor: { type: 'color', default: '#e3d290', label: 'Straw' },
    bandColor: { type: 'color', default: '#d6c07a', label: 'Bands' },
    height: { type: 'number', min: 0.5, max: 1.4, step: 0.05, default: 0.9, label: 'Height' },
    bands: { type: 'boolean', default: true, label: 'Bands' },
    looseStraws: { type: 'int', min: 0, max: 40, default: 22, label: 'Loose straws' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

const SEG = 14
// Side profile as [radius factor, height factor], read off the front view. Radius 1 = widest.
const PROFILE = [
  [0, 0], [0.8, 0], [0.95, 0.06], [0.98, 0.15], [0.93, 0.28], [0.98, 0.4], [0.99, 0.55],
  [0.95, 0.71], [1, 0.82], [0.96, 0.92], [0.82, 0.985], [0.55, 1.01], [0.25, 1.025], [0, 1.03],
]
const BANDS = [0.28, 0.71] // band heights; they sit in the profile's two pinches
const RINGS = [0.32, 0.6] // top rings, as a fraction of the radius

/** Profile radius at height fraction f (straight-line interpolation of the side wall). */
function radiusAt(f) {
  for (let i = 2; i < PROFILE.length; i++) {
    const [r0, f0] = PROFILE[i - 1], [r1, f1] = PROFILE[i]
    if (f <= f1) return r0 + ((f - f0) / (f1 - f0 || 1)) * (r1 - r0)
  }
  return 0
}

export default function HayBale({
  strawColor = '#e3d290', bandColor = '#d6c07a', height = 0.9, bands = true,
  looseStraws = 22, seed = 5, ...props
}) {
  const H = height
  const R = H * 0.56 // widest radius: the bale is about 1.1 times as wide as it is tall

  const geo = useGeometry(() => {
    const body = jitter(
      new THREE.LatheGeometry(PROFILE.map(([r, f]) => new THREE.Vector2(r * R, f * H)), SEG),
      H * 0.018, seed, [1, 0.6, 1])
    // Keep the base flat on the ground: undo the vertical jitter on the bottom ring.
    const bp = body.attributes.position
    for (let i = 0; i < bp.count; i++) if (bp.getY(i) < H * 0.02) bp.setY(i, 0)
    bp.needsUpdate = true
    body.computeVertexNormals()
    const band = (f) => jitter(
      new THREE.TorusGeometry(radiusAt(f) * R + H * 0.006, H * 0.02, 3, SEG).rotateX(Math.PI / 2),
      H * 0.006, seed + Math.round(f * 100))
    const ring = (k) => new THREE.TorusGeometry(k * R, H * 0.018, 3, 8).rotateX(Math.PI / 2)
    const straw = new THREE.BoxGeometry(H * 0.014, H * 0.17, H * 0.014)

    // Loose straws: most poke out of the side near the bands, a few lie across the top.
    const rand = seeded(seed + 7)
    const side = Array.from({ length: looseStraws }, () => {
      const f = Math.min(0.9, Math.max(0.05, BANDS[rand() < 0.5 ? 0 : 1] + range(rand, -0.12, 0.12)))
      return {
        yaw: rand() * Math.PI * 2, y: f * H, r: radiusAt(f) * R + H * 0.012,
        tilt: range(rand, -0.6, 0.6), lean: range(rand, 0.1, 0.45),
      }
    })
    const top = Array.from({ length: Math.round(looseStraws / 3) }, () => ({
      yaw: rand() * Math.PI * 2, r: range(rand, 0.55, 0.85) * R, spin: range(rand, -0.5, 0.5),
    }))
    return { body, bands: BANDS.map(band), rings: RINGS.map(ring), straw, side, top }
  }, [H, R, seed, looseStraws])

  // Height of the domed top at a given radius fraction (for seating rings and top straws).
  const topY = (k) => H * (k < 0.55 ? 1.01 + (0.55 - k) * 0.05 : 0.985 + (0.82 - k) * 0.09)

  return (
    <group {...props}>
      <Part color={strawColor} geometry={geo.body} />
      {bands && geo.bands.map((g, i) => (
        <Part key={i} color={bandColor} geometry={g} position={[0, BANDS[i] * H, 0]} />
      ))}
      {geo.rings.map((g, i) => (
        <Part key={i} color={bandColor} geometry={g} position={[0, topY(RINGS[i]), 0]} rotation={[0, i * 0.4, 0]} />
      ))}
      {geo.side.map((s, i) => (
        <group key={i} rotation={[0, s.yaw, 0]}>
          <Part color={bandColor} geometry={geo.straw} position={[0, s.y, s.r]} rotation={[s.lean, 0, s.tilt]} />
        </group>
      ))}
      {geo.top.map((s, i) => (
        <group key={i} rotation={[0, s.yaw, 0]}>
          {/* Lying across the top, tangent to the rings, tipped up a little at the rim. */}
          <Part color={bandColor} geometry={geo.straw} position={[0, topY(s.r / R) + H * 0.012, s.r]}
            rotation={[0, 0, Math.PI / 2 + s.spin * 0.3]} />
        </group>
      ))}
    </group>
  )
}
