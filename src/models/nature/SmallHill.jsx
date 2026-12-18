/**
 * Small Hill: a low, rounded grassy mound with a lobed outline, faceted all over, a few grass
 * tufts on its slopes and an optional little group of pebbles at its foot. The mound is a
 * `polarMound()`; the tufts are Grass Tuft models and the pebbles a Rock Scatter.
 */
import { Part } from '@/lib/materials'
import { range, seeded, useGeometry } from '@/lib/geometry'
import { polarMound } from '@/lib/rock'
import { paintedGeometry, trisOf } from '@/lib/creature'
import GrassTuft from '@/models/nature/GrassTuft'
import RockScatter from '@/models/nature/RockScatter'

export const meta = {
  name: 'Small Hill',
  category: 'Nature',
  tags: ['hill', 'mound', 'grass', 'terrain', 'ground', 'asset-ideas'],
  description: 'Low rounded grassy mound with a lobed outline, grass tufts on its slopes and pebbles at its foot.',
  reference: null,
  params: {
    grassColor: { type: 'color', default: '#8fcf4a', label: 'Grass' },
    radius: { type: 'number', min: 0.5, max: 4, step: 0.05, default: 1.4, label: 'Radius' },
    height: { type: 'number', min: 0.1, max: 1.5, step: 0.05, default: 0.5, label: 'Height' },
    tufts: { type: 'boolean', default: true, label: 'Grass tufts' },
    rocks: { type: 'boolean', default: true, label: 'Pebbles' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function SmallHill({
  grassColor = '#8fcf4a', radius = 1.4, height = 0.5, tufts = true, rocks = true, seed = 5, ...props
}) {
  const R = radius, H = height
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const p1 = rand() * 6.3, p2 = rand() * 6.3
    const outline = (a) => R * (1 + 0.1 * Math.sin(3 * a + p1) + 0.06 * Math.sin(5 * a + p2))
    const profile = (f) => H * Math.pow(Math.max(0, 1 - f * f), 0.85)
    const mound = polarMound({
      rand, seg: 20, fracs: [0.25, 0.5, 0.72, 0.9, 1], outline, height: (f) => profile(f), apex: H, jr: 0.05, jy: 0.06,
    })
    const g = paintedGeometry(trisOf(mound), () => grassColor, { tone: 0.06, seed })
    mound.dispose()
    // Tufts on the slopes, sunk a little so they never float over a facet.
    const spots = Array.from({ length: 4 }, (_, i) => {
      const a = rand() * Math.PI * 2, f = range(rand, 0.3, 0.75)
      const r = outline(a) * f
      return { pos: [Math.cos(a) * r, profile(f) * 0.9, Math.sin(a) * r], seed: seed + i }
    })
    const a = rand() * Math.PI * 2
    const foot = [Math.cos(a) * outline(a) * 1.08, 0, Math.sin(a) * outline(a) * 1.08]
    return { g, spots, foot }
  }, [R, H, seed, grassColor])

  return (
    <group {...props}>
      <Part color="#ffffff" geometry={geo.g} material={{ vertexColors: true }} />
      {tufts && geo.spots.map((s, i) => <GrassTuft key={i} position={s.pos} height={Math.min(R, 2) * 0.16} blades={8} seed={s.seed} />)}
      {rocks && <RockScatter position={geo.foot} count={3} size={R * 0.08} seed={seed} />}
    </group>
  )
}
