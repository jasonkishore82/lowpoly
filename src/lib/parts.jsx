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
