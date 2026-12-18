/**
 * Kettle: a squat copper kettle turned on a lathe (flat base, round belly, sloping shoulder,
 * domed lid with a knob), a curved spout rising from the belly, and a dark arched handle over
 * the lid. The spout is a chain of tapering `limb()` prisms; the handle a half torus.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Kettle',
  category: 'Props',
  tags: ['kettle', 'teapot', 'copper', 'kitchen', 'camp', 'asset-ideas'],
  description: 'Squat copper kettle with a domed lid and knob, curved spout and dark arched handle.',
  reference: null,
  params: {
    color: { type: 'color', default: '#c8774a', label: 'Body' },
    handleColor: { type: 'color', default: '#3d3f44', label: 'Handle and knob' },
    size: { type: 'number', min: 0.15, max: 0.8, step: 0.01, default: 0.32, label: 'Height' },
  },
}

const SEG = 10
// Body [radius, height] fractions of the height: base, belly, shoulder, lid seat.
const BODY = [[0, 0], [0.42, 0], [0.5, 0.06], [0.56, 0.24], [0.52, 0.44], [0.36, 0.58], [0.3, 0.6]]
const LID = [[0.31, 0.6], [0.26, 0.66], [0.14, 0.71], [0.07, 0.72], [0, 0.72]]

export default function Kettle({ color = '#c8774a', handleColor = '#3d3f44', size = 0.32, ...props }) {
  const H = size
  const geo = useGeometry(() => {
    const lathe = (p) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(Math.max(r * H, 1e-4), y * H)), SEG)
    const V = (x, y, z) => new THREE.Vector3(x * H, y * H, z * H)
    const sp = []
    // Spout: from inside the belly out and up, narrowing to the tip.
    limb(sp, V(0, 0.22, 0.3), V(0, 0.3, 0.6), 0.1 * H, 0.075 * H, { sides: 6 })
    limb(sp, V(0, 0.3, 0.6), V(0, 0.46, 0.78), 0.075 * H, 0.05 * H, { sides: 6 })
    limb(sp, V(0, 0.46, 0.78), V(0, 0.54, 0.86), 0.05 * H, 0.045 * H, { sides: 6 })
    const knob = new THREE.SphereGeometry(0.07 * H, 6, 4).scale(1, 0.8, 1).translate(0, 0.76 * H, 0)
    // Handle: an upright half ring across X, its feet on the shoulder.
    const handle = new THREE.TorusGeometry(0.4 * H, 0.03 * H, 4, 10, Math.PI).translate(0, 0.56 * H, 0)
    return { body: lathe(BODY), lid: lathe(LID), spout: trisGeometry(sp), knob, handle }
  }, [H])

  return (
    <group {...props}>
      <Part color={color} geometry={geo.body} />
      <Part color={color} geometry={geo.lid} />
      <Part color={color} geometry={geo.spout} />
      <Part color={handleColor} geometry={geo.knob} />
      <Part color={handleColor} geometry={geo.handle} />
    </group>
  )
}
