/**
 * Crate: closed wooden box with a raised frame and either X-braces or horizontal planks.
 */
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Crate',
  category: 'Containers',
  tags: ['crate', 'box', 'wood', 'storage', 'medieval-market'],
  description: 'Wooden box with a frame of corner posts and rails, braced with an X or planked.',
  reference: '/references/medieval-market.png',
  params: {
    style: { type: 'select', options: ['x-brace', 'planked'], default: 'x-brace', label: 'Style' },
    panelColor: { type: 'color', default: '#c98a5e', label: 'Panels' },
    frameColor: { type: 'color', default: '#8a5a3c', label: 'Frame' },
    size: { type: 'number', min: 0.3, max: 1, step: 0.05, default: 0.5, label: 'Size' },
    frameWidth: { type: 'number', min: 0.08, max: 0.2, step: 0.01, default: 0.12, label: 'Frame width' },
  },
}

export default function Crate({
  style = 'x-brace',
  panelColor = '#c98a5e',
  frameColor = '#8a5a3c',
  size = 0.5,
  frameWidth = 0.12,
  ...props
}) {
  const s = size
  const fw = s * frameWidth // frame member thickness
  const half = s / 2

  const geo = useGeometry(() => {
    const body = new THREE.BoxGeometry(s - fw, s - fw, s - fw)
    const edgeX = new THREE.BoxGeometry(s, fw, fw)
    const edgeY = new THREE.BoxGeometry(fw, s, fw)
    const edgeZ = new THREE.BoxGeometry(fw, fw, s)
    // One diagonal brace spanning a face between its corner posts.
    const span = s - fw
    const brace = new THREE.BoxGeometry(Math.hypot(span, span) * 0.92, fw * 0.75, fw * 0.5)
    // Horizontal groove lines for the planked style.
    const groove = new THREE.BoxGeometry(span, fw * 0.25, fw * 0.3)
    return { body, edgeX, edgeY, edgeZ, brace, groove }
  }, [s, fw])

  const c = half - fw / 2 // centre line of edge members
  const faceZ = half - fw * 0.25 // braces sit just proud of the panel

  const edges = []
  for (const a of [-c, c])
    for (const b of [-c, c]) {
      edges.push(<Part key={`x${a}${b}`} color={frameColor} geometry={geo.edgeX} position={[0, a, b]} />)
      edges.push(<Part key={`y${a}${b}`} color={frameColor} geometry={geo.edgeY} position={[a, 0, b]} />)
      edges.push(<Part key={`z${a}${b}`} color={frameColor} geometry={geo.edgeZ} position={[a, b, 0]} />)
    }

  // Four side faces: [position, rotationY]
  const faces = [
    [[0, 0, faceZ], 0],
    [[0, 0, -faceZ], Math.PI],
    [[faceZ, 0, 0], Math.PI / 2],
    [[-faceZ, 0, 0], -Math.PI / 2],
  ]

  return (
    <group {...props}>
      <group position={[0, half, 0]}>
        <Part color={panelColor} geometry={geo.body} />
        {edges}
        {faces.map(([pos, ry], i) => (
          <group key={i} position={pos} rotation={[0, ry, 0]}>
            {style === 'x-brace' ? (
              <>
                <Part color={frameColor} geometry={geo.brace} rotation={[0, 0, Math.PI / 4]} />
                <Part color={frameColor} geometry={geo.brace} rotation={[0, 0, -Math.PI / 4]} />
              </>
            ) : (
              <>
                <Part color={frameColor} geometry={geo.groove} position={[0, (s - fw) / 6, 0]} />
                <Part color={frameColor} geometry={geo.groove} position={[0, -(s - fw) / 6, 0]} />
              </>
            )}
          </group>
        ))}
      </group>
    </group>
  )
}
