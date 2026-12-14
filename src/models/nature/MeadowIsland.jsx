/**
 * Meadow Sky Island: a floating island with a flat, gently uneven earth top, a bevelled earth
 * rim band, and a faceted grey rock underside, narrower than the top, that tapers to an
 * off-centre point. Small at low radius, it doubles as the islets beside the main island.
 *
 * One set of jittered rings over an irregular lobed outline; the top, rim and rock are built
 * from the same ring points, so the bands meet without seams. The rock tip sits on y = 0.
 * Built from the floating-observatory sheet.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Meadow Sky Island',
  category: 'Nature',
  tags: ['island', 'floating', 'sky', 'terrain', 'rock', 'floating-observatory'],
  description: 'Floating island with a flat earth top, bevelled rim and a faceted rock underside tapering to a point.',
  reference: '/references/floating-observatory.png',
  params: {
    topColor: { type: 'color', default: '#c99586', label: 'Earth top' },
    rimColor: { type: 'color', default: '#a86c5c', label: 'Earth rim' },
    rockColor: { type: 'color', default: '#90939a', label: 'Rock' },
    radius: { type: 'number', min: 0.6, max: 8, step: 0.1, default: 4, label: 'Radius' },
    depth: { type: 'number', min: 0.3, max: 1.6, step: 0.05, default: 0.75, label: 'Underside depth' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

const SEG = 30
// Rings from the top centre outwards and down: [radius fraction, height above the slab base,
// band]. Heights for the rock part are fractions of the underside depth (negative = below).
const TOP = [[0.35, 0.33], [0.7, 0.32], [0.93, 0.3]] // flat top, slight dome
const LIP = [1, 0.24] // bevel edge
const SLAB = [1, 0] // bottom of the earth band
const ROCK = [[0.9, -0.08], [0.82, -0.3], [0.62, -0.55], [0.36, -0.8]] // fractions of depth

export default function MeadowIsland({
  topColor = '#c99586', rimColor = '#a86c5c', rockColor = '#90939a', radius = 4, depth = 0.75,
  seed = 6, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const R = radius
    const D = R * depth // underside depth
    const slab = R * 0.13 // earth band thickness
    const base = D // slab base height (the tip is at 0)
    const ph = [rand() * 6.3, rand() * 6.3, rand() * 6.3]
    const outline = (a) => R * (1 + 0.1 * Math.sin(2 * a + ph[0]) + 0.07 * Math.sin(3 * a + ph[1]) + 0.04 * Math.sin(5 * a + ph[2]))
    const ring = (f, y, jr, jy) => Array.from({ length: SEG }, (_, i) => {
      const a = (i / SEG) * Math.PI * 2
      const r = outline(a) * f * (1 + (rand() - 0.5) * jr)
      return new THREE.Vector3(Math.cos(a) * r, y + (rand() - 0.5) * jy, Math.sin(a) * r)
    })
    const top = TOP.map(([f, h]) => ring(f, base + h * slab / 0.33, 0.04, slab * 0.12))
    const lip = ring(LIP[0], base + LIP[1] * slab / 0.33, 0.01, slab * 0.05)
    const bottom = lip.map((p) => new THREE.Vector3(p.x, base, p.z)) // straight down: a clean band
    const rock = ROCK.map(([f, d]) => ring(f, base + d * D, 0.12, D * 0.06))
    const centre = new THREE.Vector3(0, base + slab * 1.05, 0)
    const tip = new THREE.Vector3(R * 0.08 * (rand() - 0.5), 0, R * 0.08 * (rand() - 0.5))

    const band = (rings, capTop, capBottom) => {
      const tris = []
      for (let k = 0; k < rings.length - 1; k++) {
        const A = rings[k], B = rings[k + 1]
        for (let i = 0; i < SEG; i++) {
          const j = (i + 1) % SEG
          // Alternate diagonals for a less regular facet pattern.
          if ((i + k) % 2) tris.push(A[i], A[j], B[i], A[j], B[j], B[i])
          else tris.push(A[i], A[j], B[j], A[i], B[j], B[i])
        }
      }
      if (capTop) for (let i = 0; i < SEG; i++) tris.push(capTop, rings[0][(i + 1) % SEG], rings[0][i])
      if (capBottom) { const L = rings[rings.length - 1]; for (let i = 0; i < SEG; i++) tris.push(L[i], L[(i + 1) % SEG], capBottom) }
      const g = new THREE.BufferGeometry().setFromPoints(tris)
      g.computeVertexNormals()
      return g
    }
    return {
      top: band([...top, lip], centre, null),
      rim: band([lip, bottom], null, null),
      rock: band([bottom, ...rock], null, tip),
    }
  }, [radius, depth, seed])

  return (
    <group {...props}>
      <Part color={topColor} geometry={geo.top} material={{ side: THREE.DoubleSide }} />
      <Part color={rimColor} geometry={geo.rim} material={{ side: THREE.DoubleSide }} />
      <Part color={rockColor} geometry={geo.rock} material={{ side: THREE.DoubleSide }} />
    </group>
  )
}
