/**
 * Market Table: a rough plank table (five planks laid left to right on aprons, four heavy
 * splayed legs, low side stretchers) with a red and green striped runner draped front to
 * back, three terracotta vases and two octagonal plates. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { board, tint, tints } from '@/lib/wood'
import { ribbon } from '@/lib/cloth'

export const meta = {
  name: 'Market Table',
  category: 'Props',
  tags: ['table', 'market', 'pottery', 'cloth', 'furniture', 'countryside'],
  description: 'Plank table with a striped runner draped over it, set with three clay vases and two plates.',
  reference: '/references/countryside/market-table.png',
  params: {
    woodColor: { type: 'color', default: '#8a5a3e', label: 'Wood' },
    clothA: { type: 'color', default: '#8e2a36', label: 'Cloth stripe A' },
    clothB: { type: 'color', default: '#4ea047', label: 'Cloth stripe B' },
    clayColor: { type: 'color', default: '#d9834f', label: 'Clay' },
    runner: { type: 'boolean', default: true, label: 'Runner' },
    pottery: { type: 'boolean', default: true, label: 'Pottery' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

const W = 1.2 // along X
const D = 0.95 // along Z
const H = 0.85 // table top surface
const T = 0.06 // plank thickness
const PLANKS = 5
const GAP = 0.012
const LEG = 0.1
const LX = W / 2 - 0.11
const LZ = D / 2 - 0.1
const SPLAY = 0.035 // legs lean outwards (radians); sheared so the feet stay flat on the ground

// Runner: five stripes across X (fractions of its width), hanging over front and back.
const RUN_W = 0.58
const STRIPES = [0.15, 0.28, 0.14, 0.28, 0.15]
const DROP = 0.44
const CT = 0.008 // cloth lift above the planks

// Vase profile [radius, height] as fractions of the vase height; open mouth, short neck.
const VASE = [[0, 0], [0.27, 0], [0.43, 0.3], [0.44, 0.48], [0.32, 0.75], [0.2, 0.86], [0.26, 0.98], [0.2, 1], [0, 0.88]]
const PLATE = [[0, 0.01], [0.08, 0.01], [0.085, 0], [0.13, 0.026], [0, 0.018]]
const POTS = [[-0.17, -0.03, 0.27], [0.27, -0.03, 0.25], [0.04, 0.14, 0.22]] // x, z, height
const PLATES = [[-0.27, 0.3], [0.23, 0.3]]

export default function MarketTable({
  woodColor = '#8a5a3e', clothA = '#8e2a36', clothB = '#4ea047', clayColor = '#d9834f',
  runner = true, pottery = true, seed = 5, ...props
}) {
  const pw = (D - (PLANKS - 1) * GAP) / PLANKS
  const legH = H - T

  const geo = useGeometry(() => {
    const planks = Array.from({ length: PLANKS }, (_, i) =>
      board([W - 0.03 + ((i * 37 + seed * 13) % 5) * 0.012, T, pw], { seed: seed * 19 + i, wobble: 0.1, segs: 2 }))
    const legs = [0, 1, 2, 3].map((i) => {
      const g = board([LEG, legH, LEG], { seed: seed * 23 + i, wobble: 0.16, segs: 2 })
      const sx = i % 2 ? 1 : -1, sz = i < 2 ? 1 : -1
      const p = g.attributes.position
      for (let v = 0; v < p.count; v++) {
        const down = legH / 2 - p.getY(v) // 0 at the top, legH at the foot
        p.setX(v, p.getX(v) + sx * Math.tan(SPLAY) * down)
        p.setZ(v, p.getZ(v) + sz * Math.tan(SPLAY * 0.5) * down)
      }
      g.computeVertexNormals()
      return g
    })
    const apronX = board([2 * LX, 0.08, 0.045], { seed: seed + 2, wobble: 0.06, segs: 1 })
    const apronZ = board([0.045, 0.08, 2 * LZ], { seed: seed + 3, wobble: 0.06, segs: 1 })
    const stretcher = board([0.06, 0.07, 2 * LZ + 0.03], { seed: seed + 4, wobble: 0.1, segs: 2 })

    // Runner cross-section: hem at the front, over the top, down to a hem at the back.
    const zf = D / 2 + CT, top = H + CT
    const path = [
      [zf, H - DROP], [zf, H - DROP * 0.66], [zf, H - DROP * 0.33], [zf, H - 0.02], [D / 2 - 0.01, top],
      [-D / 2 + 0.01, top], [-zf, H - 0.02], [-zf, H - DROP * 0.33], [-zf, H - DROP * 0.66], [-zf, H - DROP],
    ]
    const hang = (k) => [1, 0.66, 0.33, 0, 0, 0, 0, 0.33, 0.66, 1][k]
    const wave = (x, t) => t * t * 0.018 * Math.sin(x * 23 + seed)
    let x = -RUN_W / 2
    const stripes = STRIPES.map((f) => {
      const g = ribbon(path, x, x + f * RUN_W, { sub: 2, wave, hang })
      x += f * RUN_W
      return g
    })

    const lathe = (pts, h, seg = 8) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r * h, y * h)), seg)
    const vases = POTS.map(([, , h]) => lathe(VASE, h))
    const plate = new THREE.LatheGeometry(PLATE.map(([r, y]) => new THREE.Vector2(r, y)), 8)
    return { planks, legs, apronX, apronZ, stretcher, stripes, vases, plate }
  }, [pw, legH, seed])

  const sh = tints(PLANKS + 4, seed)
  const onCloth = (x, r) => (runner && Math.abs(x) - r < RUN_W / 2 ? H + CT : H)
  const under = H - T
  return (
    <group {...props}>
      {geo.planks.map((g, i) => (
        <Part key={i} geometry={g} color={tint(woodColor, sh[i])}
          position={[0, H - T / 2, -D / 2 + pw / 2 + i * (pw + GAP)]} />
      ))}
      {geo.legs.map((g, i) => {
        const sx = i % 2 ? 1 : -1
        const sz = i < 2 ? 1 : -1
        return (
          <Part key={i} geometry={g} color={tint(woodColor, sh[PLANKS + i] - 0.04)} position={[sx * LX, legH / 2, sz * LZ]} />
        )
      })}
      {[1, -1].map((s) => (
        <group key={s}>
          <Part geometry={geo.apronX} color={tint(woodColor, -0.05)} position={[0, under - 0.04, s * LZ]} />
          <Part geometry={geo.apronZ} color={tint(woodColor, -0.05)} position={[s * LX, under - 0.04, 0]} />
          <Part geometry={geo.stretcher} color={tint(woodColor, -0.03)} position={[s * (LX + 0.012), 0.2, 0]} />
        </group>
      ))}
      {runner && geo.stripes.map((g, i) => (
        <Part key={i} geometry={g} color={i % 2 ? clothB : clothA} material={{ side: THREE.DoubleSide }} />
      ))}
      {pottery && (
        <>
          {POTS.map(([x, z, h], i) => (
            <Part key={i} geometry={geo.vases[i]} color={tint(clayColor, (i - 1) * 0.02)}
              position={[x, onCloth(x, 0.44 * h), z]} rotation={[0, i * 0.4, 0]} material={{ side: THREE.DoubleSide }} />
          ))}
          {PLATES.map(([x, z], i) => (
            <Part key={i} geometry={geo.plate} color={tint(clayColor, 0.03)}
              position={[x, onCloth(x, 0.13), z]} rotation={[0, Math.PI / 8, 0]} />
          ))}
        </>
      )}
    </group>
  )
}
