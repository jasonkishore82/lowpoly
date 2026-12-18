/**
 * Sack of Grain: a plump cloth sack, open with its rim rolled down and heaped with grain, or
 * tied at the neck with a rope and a flared tuft. Built with the shared sack in `@/lib/sack`.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import { sack } from '@/lib/sack'

export const meta = {
  name: 'Sack of Grain',
  category: 'Containers',
  tags: ['sack', 'bag', 'grain', 'wheat', 'farm', 'food', 'storage', 'asset-ideas'],
  description: 'Plump cloth sack, open and heaped with grain or tied at the neck with rope.',
  reference: null,
  params: {
    sackColor: { type: 'color', default: '#d9c39a', label: 'Sack' },
    grainColor: { type: 'color', default: '#e8c95a', label: 'Grain' },
    ropeColor: { type: 'color', default: '#8a6a44', label: 'Rope' },
    height: { type: 'number', min: 0.3, max: 1.2, step: 0.05, default: 0.7, label: 'Height' },
    open: { type: 'boolean', default: true, label: 'Open' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function SackOfGrain({
  sackColor = '#d9c39a', grainColor = '#e8c95a', ropeColor = '#8a6a44', height = 0.7, open = true, seed = 3, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const s = sack({ w: H * 0.72, h: H, d: H * 0.6, open, seed })
    let grain = null
    if (open) {
      // A low faceted dome seated just inside the rolled rim.
      const { y, a, b } = s.mouth
      grain = jitter(new THREE.SphereGeometry(1, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(a * 0.95, H * 0.12, b * 0.95).translate(0, y - H * 0.04, 0), H * 0.012, seed)
    }
    return { ...s, grain }
  }, [H, open, seed])

  return (
    <group {...props}>
      <Part color={sackColor} geometry={geo.body} material={{ side: THREE.DoubleSide }} />
      {geo.tie && <Part color={ropeColor} geometry={geo.tie} />}
      {geo.grain && <Part color={grainColor} geometry={geo.grain} />}
    </group>
  )
}
