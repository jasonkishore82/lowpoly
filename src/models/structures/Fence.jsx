/**
 * Fence section: two square posts with pyramid tops and two slightly kinked rails fixed to
 * the front face of the posts. Can be broken (lower rail dropped at one end).
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Fence',
  category: 'Structures',
  tags: ['fence', 'wood', 'rail', 'medieval-market'],
  description: 'Rustic two-rail fence section with pointed square posts; optional broken rail.',
  reference: '/references/medieval-market/fence.png',
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Wood' },
    length: { type: 'number', min: 1, max: 4, step: 0.1, default: 2.2, label: 'Length' },
    postHeight: { type: 'number', min: 0.7, max: 1.6, step: 0.05, default: 1.1, label: 'Post height' },
    broken: { type: 'boolean', default: false, label: 'Broken rail' },
  },
}

export const POST = 0.14 // post side
const RAIL_H = 0.11, RAIL_T = 0.05
const RAILS = [0.74, 0.44] // rail centres as a fraction of post height

/** A fence post standing on y = 0 (height H): square body and a pyramid cap on top. */
export function fencePost(H, side = POST) {
  const cap = side * 0.6
  return {
    post: new THREE.BoxGeometry(side, H - cap, side).translate(0, (H - cap) / 2, 0),
    cap: new THREE.ConeGeometry(side / Math.SQRT2, cap, 4, 1, true).rotateY(Math.PI / 4).translate(0, H - cap / 2, 0),
  }
}

/** Rail with one extra segment along its length, kinked a little so it reads hand-hewn. */
function kinkedRail(len) {
  const g = new THREE.BoxGeometry(len, RAIL_H, RAIL_T, 2, 1, 1)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(p.getX(i)) < 1e-6) p.setY(i, p.getY(i) + (p.getY(i) > 0 ? 0.012 : -0.008))
  }
  g.computeVertexNormals()
  return g
}

export default function Fence({
  woodColor = '#8a5a3c', length = 2.2, postHeight = 1.1, broken = false, ...props
}) {
  const H = postHeight
  const cap = POST * 0.6 // pyramid top height
  const postX = length / 2 - POST / 2 // post centres; rails span the full outer length
  const railZ = POST / 2 + RAIL_T / 2 // rails sit on the front (+Z) face of the posts

  const geo = useGeometry(() => ({
    ...fencePost(H),
    rail: kinkedRail(length),
  }), [H, cap, length])

  return (
    <group {...props}>
      {[-postX, postX].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <Part color={woodColor} geometry={geo.post} />
          <Part color={woodColor} geometry={geo.cap} />
        </group>
      ))}
      <Part color={woodColor} geometry={geo.rail} position={[0, RAILS[0] * H, railZ]} />
      {broken ? (
        // Lower rail slipped off the right post and rests on the ground at that end.
        <Part color={woodColor} geometry={geo.rail}
          position={[0.08, (RAILS[1] * H + RAIL_H / 2) / 2, railZ + RAIL_T * 0.6]}
          rotation={[0, 0.08, -Math.atan2(RAILS[1] * H - RAIL_H / 2, length)]} />
      ) : (
        <Part color={woodColor} geometry={geo.rail} position={[0, RAILS[1] * H, railZ]} />
      )}
    </group>
  )
}
