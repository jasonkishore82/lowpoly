/**
 * Clay Pot: an eight-sided lathe-turned vessel with a dark open mouth. Three shapes (round
 * pot, slim jug, wide low pot) and a count of one to three pots grouped together, as on the
 * sheet. Built from the medieval-market sheet.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Clay Pot',
  category: 'Containers',
  tags: ['pot', 'clay', 'pottery', 'jug', 'vase', 'market', 'medieval-market'],
  description: 'Eight-sided clay vessel: round pot, slim jug or wide low pot, alone or in a group of up to three.',
  reference: '/references/medieval-market.png',
  params: {
    shape: { type: 'select', options: ['round', 'jug', 'wide'], default: 'round', label: 'Shape' },
    clayColor: { type: 'color', default: '#d08a72', label: 'Clay' },
    secondColor: { type: 'color', default: '#b57a66', label: 'Other pots' },
    count: { type: 'int', min: 1, max: 3, step: 1, default: 1, label: 'Pots' },
    height: { type: 'number', min: 0.15, max: 0.6, step: 0.01, default: 0.32, label: 'Height' },
    seed: { type: 'seed', default: 1, label: 'Seed' },
  },
}

const SEG = 8
// Profiles as [radius, height] fractions, foot to lip. The last radius is the lip.
const SHAPES = {
  round: { r: 0.56, pts: [[0, 0], [0.45, 0], [0.88, 0.22], [1, 0.48], [0.82, 0.74], [0.5, 0.86], [0.44, 0.94], [0.52, 1]] },
  jug: { r: 0.3, pts: [[0, 0], [0.42, 0], [0.86, 0.18], [1, 0.38], [0.72, 0.58], [0.3, 0.7], [0.27, 0.9], [0.36, 1]] },
  wide: { r: 0.8, pts: [[0, 0], [0.55, 0], [0.96, 0.25], [1, 0.5], [0.82, 0.78], [0.58, 0.9], [0.62, 1]] },
}

// Where the extra pots stand, relative to the first (fractions of the first pot's height).
const SPOTS = [[0, 0, 1], [0.72, 0.12, 0.8], [-0.5, 0.6, 0.7]]

export default function ClayPot({
  shape = 'round', clayColor = '#d08a72', secondColor = '#b57a66', count = 1, height = 0.32, seed = 1, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const { r, pts } = SHAPES[shape] ?? SHAPES.round
    const R = r * H
    const body = new THREE.LatheGeometry(pts.map(([pr, py]) => new THREE.Vector2(Math.max(pr * R, 0.0001), py * H)), SEG)
    const lipR = pts[pts.length - 1][0] * R
    const mouth = new THREE.CylinderGeometry(lipR * 0.8, lipR * 0.8, 0.01, SEG)
    return { body, mouth }
  }, [shape, H])

  const rand = seeded(seed)
  const pots = SPOTS.slice(0, Math.max(1, Math.min(3, count))).map(([dx, dz, s], i) => ({
    pos: [dx * H + (rand() - 0.5) * 0.02, 0, dz * H + (rand() - 0.5) * 0.02],
    scale: s,
    rot: rand() * Math.PI,
    color: i === 0 ? clayColor : secondColor,
  }))

  return (
    <group {...props}>
      {pots.map((p, i) => (
        <group key={i} position={p.pos} scale={p.scale} rotation={[0, p.rot, 0]}>
          <Part color={p.color} geometry={geo.body} material={{ side: THREE.DoubleSide }} />
          <Part color="#3a2a26" geometry={geo.mouth} position={[0, H * 0.96, 0]} />
        </group>
      ))}
    </group>
  )
}
