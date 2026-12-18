/**
 * Cloud Platform: a round, flat-topped cloud you could stand on: a ring of overlapping puffs
 * round a big middle one, clipped flat at the bottom like the Cloud Cluster and also clipped
 * flat on top, so the top is a level floor. The puffs are built by Cloud Cluster's
 * `puffTris()`; facets facing down take the shade colour.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { range, seeded, useGeometry } from '@/lib/geometry'
import { paintedGeometry } from '@/lib/creature'
import { puffTris } from '@/models/nature/CloudCluster'

export const meta = {
  name: 'Cloud Platform',
  category: 'Nature',
  tags: ['cloud', 'platform', 'sky', 'fantasy', 'floating', 'asset-ideas'],
  description: 'Round flat-topped cloud of overlapping puffs: a level floor in the sky.',
  reference: null,
  params: {
    cloudColor: { type: 'color', default: '#eef2f9', label: 'Cloud' },
    shadeColor: { type: 'color', default: '#c9d3e2', label: 'Shade' },
    radius: { type: 'number', min: 0.5, max: 3, step: 0.05, default: 1.2, label: 'Radius' },
    height: { type: 'number', min: 0.15, max: 1, step: 0.01, default: 0.4, label: 'Thickness' },
    puffs: { type: 'int', min: 5, max: 14, default: 9, label: 'Puffs' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function CloudPlatform({
  cloudColor = '#eef2f9', shadeColor = '#c9d3e2', radius = 1.2, height = 0.4, puffs = 9, seed = 3, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const n = Math.max(3, Math.round(puffs) - 1)
    const placed = [{ c: new THREE.Vector3(0, radius * 0.25, 0), r: radius * 0.62 }]
    const off = rand() * 6.3
    for (let i = 0; i < n; i++) {
      const a = off + (i / n) * Math.PI * 2 + range(rand, -0.15, 0.15)
      const r = radius * range(rand, 0.34, 0.44)
      const d = radius - r * 0.9
      placed.push({ c: new THREE.Vector3(Math.cos(a) * d, r * range(rand, 0.35, 0.6), Math.sin(a) * d), r })
    }
    const tris = puffTris(placed, seed, { top: height })
    const nrm = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3()
    return paintedGeometry(tris, (t) => {
      nrm.crossVectors(e1.subVectors(t.v[1], t.v[0]), e2.subVectors(t.v[2], t.v[0])).normalize()
      return nrm.y < -0.25 ? shadeColor : cloudColor
    }, { tone: 0.025, seed })
  }, [radius, height, puffs, seed, cloudColor, shadeColor])

  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo} material={{ vertexColors: true }} />
    </group>
  )
}
