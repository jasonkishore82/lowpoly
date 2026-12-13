/**
 * TEMPLATE: copy this file to src/models/<category>/<ModelName>.jsx and
 * remove the leading underscore. It appears in the gallery automatically.
 *
 * Conventions
 *  - Build from low-segment primitives (4-8 radial segments).
 *  - Use <Part> / <Flat> so wireframe & shading stay consistent.
 *  - Sit the model on y = 0, roughly 1-3 units tall (the viewer auto-frames).
 *  - Every visual choice worth tweaking becomes a param in `meta.params`.
 */
import { Part } from '../lib/materials'
import { jitter, useGeometry } from '../lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Template',
  category: 'Misc',
  tags: [],
  description: 'Describe the model.',
  reference: null, // e.g. '/references/my-model.png'
  params: {
    color: { type: 'color', default: '#88aaff', label: 'Color' },
    size: { type: 'number', min: 0.5, max: 2, step: 0.05, default: 1, label: 'Size' },
    seed: { type: 'seed', default: 1, label: 'Seed' },
  },
}

export default function Template({ color = '#88aaff', size = 1, seed = 1, ...props }) {
  const geo = useGeometry(() => jitter(new THREE.IcosahedronGeometry(size, 0), 0.1 * size, seed), [size, seed])
  return (
    <group {...props}>
      <Part color={color} geometry={geo} position={[0, size, 0]} />
    </group>
  )
}
