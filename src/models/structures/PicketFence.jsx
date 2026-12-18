/**
 * Picket Fence: a painted Fence section (its two posts and two rails) with a row of pointed
 * pickets nailed to the front of the rails, each standing a hair off the ground and leaning
 * a touch so the row reads hand-built.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import Fence, { POST } from '@/models/structures/Fence'

export const meta = {
  name: 'Picket Fence',
  category: 'Structures',
  tags: ['fence', 'picket', 'white', 'garden', 'cottage', 'village', 'asset-ideas'],
  description: 'White painted fence section with a row of pointed pickets on two rails.',
  reference: null,
  params: {
    paintColor: { type: 'color', default: '#f2efe8', label: 'Paint' },
    length: { type: 'number', min: 1, max: 4, step: 0.1, default: 2.2, label: 'Length' },
    height: { type: 'number', min: 0.6, max: 1.4, step: 0.05, default: 0.95, label: 'Height' },
    spacing: { type: 'number', min: 0.1, max: 0.25, step: 0.01, default: 0.15, label: 'Picket spacing' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

const RAIL_FRONT = POST / 2 + 0.05 // Fence rails are 0.05 thick on the posts' front faces
const PW = 0.085, PT = 0.022

export default function PicketFence({
  paintColor = '#f2efe8', length = 2.2, height = 0.95, spacing = 0.15, seed = 5, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const ph = height * 0.98
    const s = new THREE.Shape()
    ;[[-PW / 2, 0], [PW / 2, 0], [PW / 2, ph - PW * 0.7], [0, ph], [-PW / 2, ph - PW * 0.7]].forEach(([x, y], k) => s[k ? 'lineTo' : 'moveTo'](x, y))
    const one = new THREE.ExtrudeGeometry(s, { depth: PT, bevelEnabled: false })
    const span = length - POST * 2 - PW
    const n = Math.max(2, Math.round(span / spacing) + 1)
    const list = Array.from({ length: n }, (_, i) => one.clone()
      .rotateZ(range(rand, -0.025, 0.025))
      .translate(-span / 2 + (span * i) / (n - 1), 0.03 + range(rand, 0, 0.015), RAIL_FRONT))
    return merge(list)
  }, [length, height, spacing, seed])

  return (
    <group {...props}>
      <Fence woodColor={tint(paintColor, -0.06)} length={length} postHeight={height * 1.02} />
      <Part color={paintColor} geometry={geo} />
    </group>
  )
}
