/**
 * Mossy Rock: a big blocky boulder with a smaller one leaning on it, moss covering their tops
 * and creeping raggedly down the sides, grass tufts at the foot. The boulders are built the
 * way Boulder Cluster's are (a hull over a chamfered, jittered box); every upward-facing facet
 * is painted moss, and facets near the moss line are painted at random so its edge is ragged.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { boxPoints, hull } from '@/lib/rock'
import { paintedGeometry, trisOf } from '@/lib/creature'
import GrassTuft from '@/models/nature/GrassTuft'

export const meta = {
  name: 'Mossy Rock',
  category: 'Nature',
  tags: ['rock', 'boulder', 'moss', 'stone', 'forest', 'asset-ideas'],
  description: 'Blocky grey boulder with a smaller one leaning on it, moss over the tops and grass at the foot.',
  reference: null,
  params: {
    rockColor: { type: 'color', default: '#9c9ca3', label: 'Rock' },
    mossColor: { type: 'color', default: '#6aa84a', label: 'Moss' },
    size: { type: 'number', min: 0.3, max: 3, step: 0.05, default: 1, label: 'Size' },
    moss: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.55, label: 'Moss cover' },
    tufts: { type: 'boolean', default: true, label: 'Grass tufts' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

/** A Boulder Cluster style boulder: hull over a chamfered jittered box, turned and set at (x, z). */
function boulder(rand, w, h, d, x, z, yaw, lean) {
  const pts = boxPoints(rand, [-w / 2, 0, -d / 2], [w / 2, h, d / 2], { cut: 0.28, jit: 0.08 })
  const m = new THREE.Matrix4().makeRotationY(yaw).multiply(new THREE.Matrix4().makeRotationZ(lean))
  return hull(pts.map((p) => p.applyMatrix4(m).add(new THREE.Vector3(x, 0, z))))
}

export default function MossyRock({
  rockColor = '#9c9ca3', mossColor = '#6aa84a', size = 1, moss = 0.55, tufts = true, seed = 4, ...props
}) {
  const S = size
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const a = rand() * Math.PI * 2
    const rocks = merge([
      boulder(rand, S, S * 0.72, S * 0.85, 0, 0, rand() * Math.PI, range(rand, -0.08, 0.08)),
      boulder(rand, S * 0.5, S * 0.42, S * 0.45, Math.cos(a) * S * 0.55, Math.sin(a) * S * 0.55, rand() * Math.PI, 0.15),
    ])
    const line = 0.9 - moss * 0.9 // facets whose normal points up more than this are moss
    const pr = seeded(seed + 3)
    const n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
    const g = paintedGeometry(trisOf(rocks), (t) => {
      n.crossVectors(e1.subVectors(t.v[1], t.v[0]), e2.subVectors(t.v[2], t.v[0])).normalize()
      const edge = n.y > line - 0.25 && pr() < 0.45 // ragged edge
      return moss > 0 && (n.y > line || edge) ? mossColor : rockColor
    }, { tone: 0.04, seed })
    rocks.dispose()
    return g
  }, [S, moss, seed, rockColor, mossColor])

  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo} material={{ vertexColors: true }} />
      {tufts && (
        <>
          <GrassTuft position={[S * 0.45, 0, S * 0.38]} height={S * 0.3} seed={seed} />
          <GrassTuft position={[-S * 0.5, 0, -S * 0.2]} height={S * 0.24} blades={8} seed={seed + 1} />
        </>
      )}
    </group>
  )
}
