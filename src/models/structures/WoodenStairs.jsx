/**
 * Wooden Stairs: open plank treads between two side boards with a curved underside, and
 * sloping handrails on both sides (or one). Climbs from the front (+Z) toward the back (-Z).
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Wooden Stairs',
  category: 'Structures',
  tags: ['stairs', 'steps', 'wood', 'medieval-market'],
  description: 'Short wooden staircase with plank treads, curved side boards and a handrail.',
  reference: '/references/medieval-market/wooden-stairs.png',
  params: {
    woodColor: { type: 'color', default: '#9a6a48', label: 'Wood' },
    steps: { type: 'int', min: 3, max: 8, default: 5, label: 'Steps' },
    width: { type: 'number', min: 0.6, max: 2, step: 0.05, default: 1.0, label: 'Width' },
    handrail: { type: 'boolean', default: true, label: 'Handrail' },
    railSide: { type: 'select', options: ['both', 'right', 'left'], default: 'both', label: 'Handrail side' },
  },
}

const RISE = 0.18, RUN = 0.26
const TREAD_T = 0.06
const BOARD_T = 0.07 // side board thickness
const POST = 0.08, RAIL_H = 0.9

/**
 * Side board profile in (forward distance, height), extruded sideways. Flat front foot and
 * a back leg both on the ground, with a concave arch cut out of the underside between them.
 */
function sideBoard(n) {
  const D = n * RUN, Htop = n * RISE
  const foot = 0.3, leg = 0.22
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.lineTo(0, RISE + 0.1)
  s.lineTo(D, Htop + 0.1)
  s.lineTo(D, 0)
  s.lineTo(D - leg, 0)
  // Arch: rises from the back leg, peaks toward the back, comes down onto the front foot.
  const k = 6, span = D - leg - foot, A = Htop * 0.45
  for (let i = k - 1; i >= 1; i--) {
    const t = i / k
    s.lineTo(foot + t * span, A * Math.sin(Math.PI * t) * (0.55 + 0.45 * t))
  }
  s.lineTo(foot, 0)
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: BOARD_T, bevelEnabled: false })
  g.rotateY(Math.PI / 2) // forward distance now runs toward -Z, thickness along +X
  g.translate(-BOARD_T / 2, 0, 0)
  return g
}

export default function WoodenStairs({
  woodColor = '#9a6a48', steps = 5, width = 1.0, handrail = true, railSide = 'both', ...props
}) {
  const n = steps
  const D = n * RUN, Htop = n * RISE
  const boardX = width / 2 - BOARD_T / 2 // side boards; treads span between their inner faces
  const treadW = width - 2 * BOARD_T

  // Handrail posts stand on the top and the first tread, outside the side boards.
  const sides = railSide === 'both' ? [-1, 1] : railSide === 'left' ? [-1] : [1]
  const postOffset = boardX + BOARD_T / 2 + POST / 2
  const topPost = { y: Htop, z: -D + POST }
  const lowPost = { y: RISE, z: -RUN * 0.5 }
  const railLen = Math.hypot(topPost.z - lowPost.z, topPost.y - lowPost.y)
  const railPitch = Math.atan2(topPost.y - lowPost.y, -(topPost.z - lowPost.z))

  const geo = useGeometry(() => ({
    tread: new THREE.BoxGeometry(treadW, TREAD_T, RUN * 1.08),
    board: sideBoard(n),
    post: new THREE.BoxGeometry(POST, RAIL_H, POST),
    rail: new THREE.BoxGeometry(POST * 0.8, POST * 1.1, railLen + POST),
  }), [treadW, n, railLen])

  return (
    <group {...props}>
      {Array.from({ length: n }, (_, i) => (
        <Part key={i} color={woodColor} geometry={geo.tread}
          position={[0, (i + 1) * RISE - TREAD_T / 2, -(i + 0.5) * RUN]} />
      ))}
      <Part color={woodColor} geometry={geo.board} position={[-boardX, 0, 0]} />
      <Part color={woodColor} geometry={geo.board} position={[boardX, 0, 0]} />
      {handrail && sides.map((side) => {
        const postX = side * postOffset
        return (
          <group key={side}>
            <Part color={woodColor} geometry={geo.post} position={[postX, topPost.y + RAIL_H / 2, topPost.z]} />
            <Part color={woodColor} geometry={geo.post} position={[postX, lowPost.y + RAIL_H / 2, lowPost.z]} />
            <Part color={woodColor} geometry={geo.rail}
              position={[postX, (topPost.y + lowPost.y) / 2 + RAIL_H, (topPost.z + lowPost.z) / 2]}
              rotation={[railPitch, 0, 0]} />
          </group>
        )
      })}
    </group>
  )
}
