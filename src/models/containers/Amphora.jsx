/**
 * Amphora: a tall terracotta jar turned on a lathe (small foot, swelling body, rounded
 * shoulder, long neck, thick lip) with two loop handles from the neck down to the shoulder
 * and dark painted bands round the body. The bands are lathe rows painted a second colour.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { paintedGeometry, trisOf } from '@/lib/creature'
import { limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Amphora',
  category: 'Containers',
  tags: ['amphora', 'jar', 'vase', 'pottery', 'clay', 'greek', 'storage', 'asset-ideas'],
  description: 'Tall terracotta jar with a long neck, two loop handles and dark painted bands.',
  reference: null,
  params: {
    clayColor: { type: 'color', default: '#c8693e', label: 'Clay' },
    bandColor: { type: 'color', default: '#2e2622', label: 'Bands' },
    height: { type: 'number', min: 0.3, max: 1.6, step: 0.05, default: 0.9, label: 'Height' },
    bands: { type: 'boolean', default: true, label: 'Painted bands' },
    handles: { type: 'boolean', default: true, label: 'Handles' },
  },
}

const SEG = 10
// [radius, height] fractions of the height. Rows 6-7 and 9-10 are the painted bands.
const PROFILE = [[0, 0], [0.11, 0], [0.12, 0.03], [0.08, 0.06], [0.14, 0.14], [0.24, 0.3], [0.28, 0.42], [0.285, 0.46], [0.27, 0.56], [0.22, 0.64], [0.2, 0.66], [0.12, 0.74], [0.09, 0.8], [0.09, 0.92], [0.12, 0.94], [0.12, 1], [0.08, 1], [0.07, 0.94]]
const BANDS = [[0.42, 0.46], [0.64, 0.66]]

export default function Amphora({ clayColor = '#c8693e', bandColor = '#2e2622', height = 0.9, bands = true, handles = true, ...props }) {
  const H = height
  const geo = useGeometry(() => {
    const lathe = new THREE.LatheGeometry(PROFILE.map(([r, y]) => new THREE.Vector2(Math.max(r * H, 1e-4), y * H)), SEG)
    const body = paintedGeometry(trisOf(lathe), (t) => {
      const y = (t.v[0].y + t.v[1].y + t.v[2].y) / 3 / H
      return bands && BANDS.some(([a, b]) => y > a && y < b) ? bandColor : clayColor
    }, { tone: 0.03 })
    lathe.dispose()
    // Handles: on +X and -X, from the neck out, round and down onto the shoulder.
    const tris = []
    if (handles) {
      for (const s of [1, -1]) {
        const P = [[0.08, 0.86], [0.17, 0.88], [0.22, 0.82], [0.22, 0.73], [0.18, 0.66]].map(([x, y]) => new THREE.Vector3(s * x * H, y * H, 0))
        for (let i = 0; i < P.length - 1; i++) limb(tris, P[i], P[i + 1], H * 0.022, H * 0.022, { sides: 5 })
      }
    }
    return { body, handles: trisGeometry(tris) }
  }, [H, bands, handles, clayColor, bandColor])

  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo.body} material={{ vertexColors: true, side: THREE.DoubleSide }} />
      <Part color={clayColor} geometry={geo.handles} />
    </group>
  )
}
