/**
 * Stone Circle: a ring of Rune Stones of varied heights, each turned to face the middle, one
 * of them toppled over, round a low altar of Stone Slabs, with Grass Tufts between them.
 */
import { range, seeded } from '@/lib/geometry'
import RuneStone from '@/models/nature/RuneStone'
import StoneSlabs from '@/models/nature/StoneSlabs'
import GrassTuft from '@/models/nature/GrassTuft'

export const meta = {
  name: 'Stone Circle',
  category: 'Structures',
  tags: ['stone circle', 'henge', 'standing stones', 'ritual', 'ancient', 'rune', 'asset-ideas'],
  description: 'Ring of carved standing stones round a low slab altar, one stone toppled.',
  reference: null,
  params: {
    color: { type: 'color', default: '#b9b9bf', label: 'Stone' },
    carveColor: { type: 'color', default: '#4a4a52', label: 'Carving' },
    stones: { type: 'int', min: 4, max: 12, default: 8, label: 'Stones' },
    radius: { type: 'number', min: 1.2, max: 4, step: 0.1, default: 2, label: 'Radius' },
    fallen: { type: 'boolean', default: true, label: 'One fallen' },
    altar: { type: 'boolean', default: true, label: 'Altar' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

export default function StoneCircle({
  color = '#b9b9bf', carveColor = '#4a4a52', stones = 8, radius = 2, fallen = true, altar = true, seed = 6, ...props
}) {
  const rand = seeded(seed)
  const n = Math.round(stones)
  const list = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + range(rand, -0.08, 0.08)
    return { a, h: range(rand, 0.85, 1.35), r: radius * range(rand, 0.95, 1.05), seed: seed * 10 + i, carve: rand() < 0.5 }
  })
  const fall = fallen ? Math.floor(rand() * n) : -1
  const tufts = Array.from({ length: n }, (_, i) => {
    const a = ((i + 0.5) / n) * Math.PI * 2
    return { x: Math.cos(a) * radius * 0.95, z: Math.sin(a) * radius * 0.95, s: seed + 40 + i }
  })

  return (
    <group {...props}>
      {list.map((s, i) => {
        // Rune Stone's carved face is +Z: turn each so it faces the middle.
        const yaw = -Math.PI / 2 - s.a
        if (i === fall) {
          // Toppled outwards, lying on its back (carved face up), resting on its back bulge.
          const D = s.h * 0.36
          return (
            <group key={i} position={[Math.cos(s.a) * (s.r + s.h * 0.15), 0, Math.sin(s.a) * (s.r + s.h * 0.15)]} rotation={[0, yaw, 0]}>
              <RuneStone height={s.h} seed={s.seed} color={color} carveColor={carveColor} carving={s.carve}
                position={[0, D * 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]} />
            </group>
          )
        }
        return (
          <RuneStone key={i} height={s.h} seed={s.seed} color={color} carveColor={carveColor} carving={s.carve}
            position={[Math.cos(s.a) * s.r, 0, Math.sin(s.a) * s.r]} rotation={[0, yaw, 0]} />
        )
      })}
      {altar && <StoneSlabs layers={2} length={radius * 0.55} cracked={false} seed={seed} color={color} />}
      {tufts.map((t, i) => <GrassTuft key={i} height={0.22} blades={7} seed={t.s} position={[t.x, 0, t.z]} />)}
    </group>
  )
}
