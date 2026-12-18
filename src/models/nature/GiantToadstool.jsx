/**
 * Giant Toadstool: one big fly-agaric toadstool (a wide red domed cap with white spots, a
 * skirt round its pale stem) with a few small ones and grass tufts at its foot. The big and
 * small toadstools are the shared mushroom from `@/lib/mushroom`, as in Mushroom Cluster;
 * the grass is the Grass Tuft model.
 */
import { range, seeded, useGeometry } from '@/lib/geometry'
import { Mushrooms, mushroomSet } from '@/lib/mushroom'
import GrassTuft from '@/models/nature/GrassTuft'

export const meta = {
  name: 'Giant Toadstool',
  category: 'Nature',
  tags: ['mushroom', 'toadstool', 'fly agaric', 'fungi', 'fantasy', 'forest', 'asset-ideas'],
  description: 'Big red spotted toadstool with a skirted stem, small toadstools and grass at its foot.',
  reference: null,
  params: {
    capColor: { type: 'color', default: '#e0402f', label: 'Cap' },
    stemColor: { type: 'color', default: '#f2ead8', label: 'Stem' },
    height: { type: 'number', min: 0.8, max: 3, step: 0.05, default: 1.6, label: 'Height' },
    babies: { type: 'int', min: 0, max: 5, default: 3, label: 'Small toadstools' },
    grass: { type: 'boolean', default: true, label: 'Grass' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

export default function GiantToadstool({
  capColor = '#e0402f', stemColor = '#f2ead8', height = 1.6, babies = 3, grass = true, seed = 2, ...props
}) {
  const H = height
  const capR = H * 0.55
  const tufts = useGeometry(() => {
    const rand = seeded(seed + 50)
    return Array.from({ length: 3 }, (_, i) => {
      const a = rand() * 6.3
      const d = H * range(rand, 0.18, 0.32)
      return { pos: [Math.sin(a) * d, 0, Math.cos(a) * d], seed: seed * 3 + i, h: H * range(rand, 0.12, 0.18) }
    })
  }, [H, seed])
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const items = [{ at: [0, 0, 0], stemH: H * 0.82, stemR: H * 0.09, capR, dome: 0.5, lean: range(rand, 0.02, 0.08), yaw: rand() * 6.3, spots: 14, skirt: true, seed }]
    const off = rand() * 6.3
    for (let i = 0; i < babies; i++) {
      const s = range(rand, 0.14, 0.24)
      const a = off + (i / Math.max(1, babies)) * Math.PI * 2 + range(rand, -0.4, 0.4)
      const d = H * range(rand, 0.3, 0.45)
      items.push({ at: [Math.sin(a) * d, 0, Math.cos(a) * d], stemH: H * 0.82 * s, capR: capR * s * 1.1, dome: 0.6, lean: range(rand, 0.1, 0.3), yaw: a, spots: 3, seed: seed + i + 1 })
    }
    return mushroomSet(items)
  }, [H, capR, babies, seed])

  return (
    <group {...props}>
      <Mushrooms geo={geo} capColor={capColor} stemColor={stemColor} gillColor="#ead3b6" spotColor="#fbf6ec" />
      {grass && tufts.map((t, i) => <GrassTuft key={i} position={t.pos} height={t.h} seed={t.seed} />)}
    </group>
  )
}
