/**
 * Iceberg: a jagged block of ice with a peak, two smaller chunks beside it, floating on a disc
 * of sea with a pale shallow ring round the ice. Blocks are hulls over chamfered, strongly
 * jittered boxes (as Boulder Cluster's boulders, rougher); upward-facing facets are painted
 * snow white, the rest ice blue.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { boxPoints, hull } from '@/lib/rock'
import { paintedGeometry, trisOf } from '@/lib/creature'

export const meta = {
  name: 'Iceberg',
  category: 'Nature',
  tags: ['iceberg', 'ice', 'snow', 'sea', 'water', 'arctic', 'winter', 'asset-ideas'],
  description: 'Jagged peaked block of ice with smaller chunks, snow-white tops, floating on a disc of sea.',
  reference: null,
  params: {
    iceColor: { type: 'color', default: '#a9dcef', label: 'Ice' },
    snowColor: { type: 'color', default: '#f2f9fc', label: 'Snow' },
    waterColor: { type: 'color', default: '#2b9fd0', label: 'Water' },
    size: { type: 'number', min: 0.4, max: 4, step: 0.05, default: 1.2, label: 'Size' },
    water: { type: 'boolean', default: true, label: 'Water' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

function block(rand, w, h, d, x, z, peak) {
  const pts = boxPoints(rand, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { cut: 0.35, jit: 0.14 })
  if (peak) pts.push(new THREE.Vector3(range(rand, -0.2, 0.2) * w, h * 1.45, range(rand, -0.2, 0.2) * d))
  const yaw = rand() * Math.PI
  return hull(pts.map((p) => p.applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(new THREE.Vector3(x, 0, z))))
}

export default function Iceberg({
  iceColor = '#a9dcef', snowColor = '#f2f9fc', waterColor = '#2b9fd0', size = 1.2, water = true, seed = 7, ...props
}) {
  const S = size
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const a = rand() * Math.PI * 2
    const ice = merge([
      block(rand, S, S * 0.55, S * 0.8, 0, 0, true),
      block(rand, S * 0.45, S * 0.3, S * 0.4, Math.cos(a) * S * 0.62, Math.sin(a) * S * 0.5, false),
      block(rand, S * 0.28, S * 0.16, S * 0.3, Math.cos(a + 2.4) * S * 0.7, Math.sin(a + 2.4) * S * 0.55, false),
    ])
    const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
    const g = paintedGeometry(trisOf(ice), (t) => {
      n.crossVectors(e1.subVectors(t.v[1], t.v[0]), e2.subVectors(t.v[2], t.v[0])).normalize()
      return n.y > 0.55 ? snowColor : iceColor
    }, { tone: 0.04, seed })
    ice.dispose()
    return {
      g,
      sea: new THREE.CircleGeometry(S * 1.5, 16).rotateX(-Math.PI / 2),
      shallow: new THREE.CircleGeometry(S * 0.95, 12).rotateX(-Math.PI / 2).translate(0, 0.004, 0),
    }
  }, [S, seed, iceColor, snowColor])

  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo.g} material={{ vertexColors: true }} />
      {water && (
        <>
          <Part color={waterColor} geometry={geo.sea} material={{ roughness: 0.3 }} />
          <Part color="#7fd0e6" geometry={geo.shallow} material={{ roughness: 0.3 }} />
        </>
      )}
    </group>
  )
}
