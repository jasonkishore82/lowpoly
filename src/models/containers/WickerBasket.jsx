/**
 * Wicker Basket: a round woven basket, wider at the top, with a thick rolled rim and an
 * arched handle. The wall is a lofted ring skin painted in a checkerboard of two straw
 * tones, so it reads as weave; inside and outside are the same skin (double-sided). The
 * basket geometry is exported (`basketGeometry`) for the Apple Basket.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { loftRings, paintedGeometry, skin } from '@/lib/creature'

export const meta = {
  name: 'Wicker Basket',
  category: 'Containers',
  tags: ['basket', 'wicker', 'woven', 'straw', 'market', 'storage', 'asset-ideas'],
  description: 'Round woven wicker basket in two straw tones with a rolled rim and an arched handle.',
  reference: null,
  params: {
    color: { type: 'color', default: '#c9a06a', label: 'Wicker' },
    color2: { type: 'color', default: '#a97f4c', label: 'Weave shade' },
    size: { type: 'number', min: 0.2, max: 1, step: 0.01, default: 0.45, label: 'Width' },
    handle: { type: 'boolean', default: true, label: 'Handle' },
  },
}

const SEGS = 14
const ROWS = 5

/**
 * Basket of top width `w`: { wall (vertex-coloured), rim, handle, floor, rimY, rimR }.
 * Shared with the Apple Basket, which fills it.
 */
export function basketGeometry(w, color, color2) {
  const h = w * 0.55, r0 = w * 0.36, r1 = w * 0.5
  const sections = Array.from({ length: ROWS + 1 }, (_, i) => {
    const t = i / ROWS
    const r = r0 + (r1 - r0) * Math.pow(t, 0.8)
    return { z: 0, y: t * h, a: r, b: r }
  })
  const tris = skin(loftRings(sections, SEGS), { capStart: true, capEnd: false, tipStart: 0 })
  const wall = paintedGeometry(tris, (t) => (t.cap ? color2 : (t.i + t.k) % 2 ? color : color2), { tone: 0.03 })
  const rim = new THREE.TorusGeometry(r1, w * 0.03, 4, SEGS).rotateX(Math.PI / 2).translate(0, h, 0)
  const handle = new THREE.TorusGeometry(r1 * 0.97, w * 0.025, 4, 10, Math.PI).translate(0, h, 0)
  return { wall, rim, handle, rimY: h, rimR: r1, floorR: r0 }
}

export default function WickerBasket({ color = '#c9a06a', color2 = '#a97f4c', size = 0.45, handle = true, ...props }) {
  const geo = useGeometry(() => basketGeometry(size, color, color2), [size, color, color2])
  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo.wall} material={{ vertexColors: true, side: THREE.DoubleSide }} />
      <Part color={color2} geometry={geo.rim} />
      {handle && <Part color={color2} geometry={geo.handle} />}
    </group>
  )
}
