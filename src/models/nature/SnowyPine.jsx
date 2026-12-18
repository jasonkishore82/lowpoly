/**
 * Snowy Pine: the Fir Tree (stacked eight-sided cones on a short trunk) with a white snow cap
 * over the visible band of every tier, its lower edge dripping in alternate points, and a low
 * drift of snow round the foot. The caps reuse `firTiers()`, so each one lines up with its
 * tier's facets.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull } from '@/lib/rock'
import FirTree, { firTiers } from '@/models/nature/FirTree'

export const meta = {
  name: 'Snowy Pine',
  category: 'Nature',
  tags: ['tree', 'pine', 'fir', 'conifer', 'snow', 'winter', 'asset-ideas'],
  description: 'Stacked-cone pine with dripping snow caps on every tier and a snow drift at its foot.',
  reference: null,
  params: {
    color: { type: 'color', default: '#2f7d5a', label: 'Needles' },
    snowColor: { type: 'color', default: '#f4f8fb', label: 'Snow' },
    trunkColor: { type: 'color', default: '#6a4630', label: 'Trunk' },
    height: { type: 'number', min: 0.8, max: 5, step: 0.05, default: 2.4, label: 'Height' },
    tiers: { type: 'int', min: 2, max: 9, default: 5, label: 'Tiers' },
    drift: { type: 'boolean', default: true, label: 'Snow drift' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const WIDTH = 0.3
const SEG = 8

/** A snow cap: the top `f` of a cone (r, h), a touch bigger, with alternate rim points dripping down. */
function snowCap({ r, h, rotY, y }, f) {
  const s = 1.06
  const hh = h * f
  const g = new THREE.ConeGeometry(r * f * s, hh, SEG, 1, true)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > -hh / 2 + 1e-6) continue
    const k = Math.round(Math.atan2(p.getX(i), p.getZ(i)) / ((Math.PI * 2) / SEG))
    if (((k % 2) + 2) % 2) continue
    // Slide this rim point further down the cone's slope.
    const top = new THREE.Vector3(0, hh / 2, 0)
    const q = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)).sub(top).multiplyScalar(1.18).add(top)
    p.setXYZ(i, q.x, q.y, q.z)
  }
  g.computeVertexNormals()
  // Apex a little above the tier's apex, so the cap never meets the needles.
  return g.rotateY(rotY).translate(0, y + h / 2 + h * 0.02 - hh / 2, 0)
}

export default function SnowyPine({
  color = '#2f7d5a', snowColor = '#f4f8fb', trunkColor = '#6a4630', height = 2.4, tiers = 5, drift = true, seed = 3,
  ...props
}) {
  const geo = useGeometry(() => {
    const { tiers: list } = firTiers({ height, tiers, width: WIDTH, seed })
    // Each tier shows only its lower part below the next tier's skirt, so the cap reaches 75% down.
    const caps = list.map((t) => snowCap(t, 0.75))
    const R = height * WIDTH * 1.05
    const mound = drift ? hull(blobPoints(seeded(seed + 5), [0, 0, 0], [R, R * 0.08, R], 18, 0.1)) : null
    return { caps, mound }
  }, [height, tiers, drift, seed])

  return (
    <group {...props}>
      <FirTree shade="custom" color={color} trunkColor={trunkColor} height={height} tiers={tiers} width={WIDTH} seed={seed} />
      {geo.caps.map((g, i) => <Part key={i} color={snowColor} geometry={g} />)}
      {geo.mound && <Part color={snowColor} geometry={geo.mound} />}
    </group>
  )
}
