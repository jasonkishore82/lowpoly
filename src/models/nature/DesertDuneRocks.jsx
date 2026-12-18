/**
 * Desert Dune Rocks: a sandstone scene: a long sand dune with a sharp crest and a steep lee
 * side, a flat-topped sandstone mesa and a cracked sandstone pillar, with pebbles scattered on
 * the sand. The mesa is the Rock Plateau model, the pillar the Rock Pillar, the pebbles a Rock
 * Scatter, all in sandstone colours; the dune is a `polarMound()`.
 */
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'
import { polarMound } from '@/lib/rock'
import { paintedGeometry, trisOf } from '@/lib/creature'
import RockPlateau from '@/models/nature/RockPlateau'
import RockPillar from '@/models/nature/RockPillar'
import RockScatter from '@/models/nature/RockScatter'

export const meta = {
  name: 'Desert Dune Rocks',
  category: 'Nature',
  tags: ['desert', 'dune', 'sand', 'sandstone', 'mesa', 'rock', 'asset-ideas'],
  description: 'Sand dune with a sharp crest beside a sandstone mesa and pillar, pebbles on the sand.',
  reference: null,
  params: {
    sandColor: { type: 'color', default: '#ecc98a', label: 'Sand' },
    rockColor: { type: 'color', default: '#d4935a', label: 'Sandstone' },
    size: { type: 'number', min: 0.4, max: 3, step: 0.05, default: 1, label: 'Size' },
    pillar: { type: 'boolean', default: true, label: 'Pillar' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

export default function DesertDuneRocks({
  sandColor = '#ecc98a', rockColor = '#d4935a', size = 1, pillar = true, seed = 4, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    // Dune: an oval mound whose crest sits towards the back, with a steeper fall behind it.
    const L = 1.7, W = 0.9, Hd = 0.55, crest = -0.3
    const dune = polarMound({
      rand, seg: 24, fracs: [0.3, 0.55, 0.8, 1],
      outline: (a) => 1 / Math.sqrt((Math.cos(a) / L) ** 2 + (Math.sin(a) / W) ** 2),
      height: (f, a, x, z) => {
        const t = z / W // -1 back .. 1 front
        const side = t > crest ? 1 - ((t - crest) / (1 - crest)) ** 1.3 : 1 - ((crest - t) / (1 + crest)) ** 1.8 // long windward slope, short steep lee
        return Hd * Math.max(0, side) * (1 - Math.abs(x / L) ** 2)
      },
      apex: Hd, centre: [0, crest * W * 0.4], jr: 0.03, jy: 0.04,
    })
    const g = paintedGeometry(trisOf(dune), () => sandColor, { tone: 0.04, seed })
    dune.dispose()
    return g
  }, [seed, sandColor])

  return (
    <group scale={size} {...props}>
      <Part color="#ffffff" geometry={geo} material={{ vertexColors: true }} position={[0, 0, 0.35]} />
      <RockPlateau color={rockColor} size={1.5} height={0.45} seed={seed} position={[-1.05, 0, -0.75]} />
      {pillar && <RockPillar color={rockColor} height={1.1} rubble={false} seed={seed} position={[1.15, 0, -0.55]} />}
      <RockScatter colour="custom" color={rockColor} count={4} size={0.09} seed={seed + 1} position={[0.55, 0, 1.05]} />
    </group>
  )
}
