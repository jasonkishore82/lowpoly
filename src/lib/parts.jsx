import * as THREE from 'three'
import { Part } from './materials'

/**
 * A box-shaped <Part>: <Box a={[w, h, d]} color=… position=… />.
 * Saves a useGeometry() for the many plain planks, posts and rails in built structures.
 */
export function Box({ a, ...props }) {
  return (
    <Part {...props}>
      <boxGeometry args={a} />
    </Part>
  )
}

const UP = new THREE.Vector3(0, 1, 0)

/**
 * A box running from point `from` to point `to` (braces, ladder rails, leaning legs), with
 * cross-section `a = [w, d]` (local X and Z). Placing a member by its two end points avoids
 * guessing the sign of a rotation: both ends land exactly where they are asked to.
 */
export function Beam({ from, to, a = [0.06, 0.06], ...props }) {
  const f = new THREE.Vector3(...from)
  const d = new THREE.Vector3(...to).sub(f)
  const len = d.length()
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())
  const mid = f.addScaledVector(d, 0.5)
  return <Box a={[a[0], len, a[1]]} position={[mid.x, mid.y, mid.z]} quaternion={[q.x, q.y, q.z, q.w]} {...props} />
}
