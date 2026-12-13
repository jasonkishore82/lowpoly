/**
 * Signpost: octagonal post on a round base with up to three arrow boards at different
 * heights, each clamped by a collar and pointing its own way. Built from its turnaround.
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Signpost',
  category: 'Structures',
  tags: ['signpost', 'sign', 'arrow', 'direction', 'medieval-market'],
  description: 'Octagonal wooden post with three arrow sign boards pointing in different directions.',
  reference: '/references/medieval-market/signpost.png',
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Wood' },
    arrow1Color: { type: 'color', default: '#4a9ee0', label: 'Top arrow' },
    arrow2Color: { type: 'color', default: '#d9534f', label: 'Middle arrow' },
    arrow3Color: { type: 'color', default: '#e8e8e8', label: 'Bottom arrow' },
    arrows: { type: 'int', min: 1, max: 3, default: 3, label: 'Arrows' },
    height: { type: 'number', min: 1.2, max: 2.6, step: 0.1, default: 1.8, label: 'Height' },
  },
}

const SEG = 8
const POST_R = 0.075
const BASE_R = 0.3, BASE_H = 0.1
const ARROW_L = 0.62, ARROW_H = 0.17, ARROW_T = 0.045
// Height fraction and yaw of each arrow. Yaw 0 points +X (to the right in the front view);
// the bottom arrow points toward the front-right, as in the top-down view.
const ARROWS = [
  { f: 0.86, yaw: 0 },
  { f: 0.66, yaw: Math.PI },
  { f: 0.47, yaw: -Math.PI * 0.32 },
]

export default function Signpost({
  woodColor = '#8a5a3c', arrow1Color = '#4a9ee0', arrow2Color = '#d9534f', arrow3Color = '#e8e8e8',
  arrows = 3, height = 1.8, ...props
}) {
  const H = height
  const colors = [arrow1Color, arrow2Color, arrow3Color]

  const geo = useGeometry(() => {
    const post = new THREE.CylinderGeometry(POST_R, POST_R, H - BASE_H, SEG, 1, true)
    const top = new THREE.CircleGeometry(POST_R, SEG).rotateX(-Math.PI / 2)
    const base = new THREE.CylinderGeometry(BASE_R, BASE_R, BASE_H, SEG, 1, true)
    const baseTop = new THREE.CircleGeometry(BASE_R, SEG).rotateX(-Math.PI / 2)
    const collar = new THREE.CylinderGeometry(POST_R * 1.25, POST_R * 1.25, ARROW_H * 1.25, SEG, 1, true)
    // Arrow board: a rectangle with a pointed tip, drawn in XY and extruded in Z.
    const s = new THREE.Shape()
    const tip = ARROW_H * 0.55
    s.moveTo(0, -ARROW_H / 2); s.lineTo(ARROW_L - tip, -ARROW_H / 2); s.lineTo(ARROW_L, 0)
    s.lineTo(ARROW_L - tip, ARROW_H / 2); s.lineTo(0, ARROW_H / 2); s.closePath()
    const arrow = new THREE.ExtrudeGeometry(s, { depth: ARROW_T, bevelEnabled: false })
    arrow.translate(0, 0, -ARROW_T / 2)
    return { post, top, base, baseTop, collar, arrow }
  }, [H])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={woodColor} geometry={geo.base} position={[0, BASE_H / 2, 0]} material={ds} />
      <Part color={woodColor} geometry={geo.baseTop} position={[0, BASE_H, 0]} />
      <Part color={woodColor} geometry={geo.post} position={[0, (H + BASE_H) / 2, 0]} material={ds} />
      <Part color={woodColor} geometry={geo.top} position={[0, H, 0]} />
      {ARROWS.slice(0, arrows).map(({ f, yaw }, i) => (
        <group key={i} position={[0, f * H, 0]} rotation={[0, yaw, 0]}>
          <Part color={woodColor} geometry={geo.collar} material={ds} />
          <Part color={colors[i]} geometry={geo.arrow} position={[POST_R * 1.1, 0, 0]} />
        </group>
      ))}
    </group>
  )
}
