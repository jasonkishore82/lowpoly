/**
 * Tree Stump with Mushrooms: the Chopping Stump (without its split log) with a cluster of
 * small mushrooms growing on its cut top, a few more at its foot between the roots, and shelf
 * fungi stepping up one side of the bark. The stump is the Chopping Stump model; the
 * mushrooms are the shared mushroom from `@/lib/mushroom`.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { Mushrooms, mushroomSet } from '@/lib/mushroom'
import { hull } from '@/lib/rock'
import ChoppingStump from '@/models/props/ChoppingStump'
import { clusterItems } from '@/models/nature/MushroomCluster'

export const meta = {
  name: 'Stump with Mushrooms',
  category: 'Props',
  tags: ['stump', 'mushroom', 'fungi', 'wood', 'forest', 'asset-ideas'],
  description: 'Rooted tree stump with mushrooms on its cut top and at its foot, and shelf fungi on its bark.',
  reference: null,
  params: {
    capColor: { type: 'color', default: '#d9673a', label: 'Mushroom cap' },
    shelfColor: { type: 'color', default: '#e0ad5c', label: 'Shelf fungus' },
    height: { type: 'number', min: 0.3, max: 0.9, step: 0.05, default: 0.55, label: 'Height' },
    mushrooms: { type: 'int', min: 0, max: 8, default: 4, label: 'Mushrooms on top' },
    shelves: { type: 'boolean', default: true, label: 'Shelf fungi' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

/** A shelf fungus: a flat half-disc with its straight edge along X at z = 0, sticking out to +Z. */
function shelf(rand, r, t) {
  const pts = []
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI
    const rr = r * (i === 0 || i === 6 ? 1 : range(rand, 0.9, 1.05))
    const x = Math.cos(a) * rr, z = Math.sin(a) * rr * 0.85
    const droop = -z * 0.25
    pts.push(new THREE.Vector3(x, t / 2 + droop * 0.5, z), new THREE.Vector3(x, -t / 2 + droop, z))
  }
  return hull(pts, { ground: false })
}

export default function StumpWithMushrooms({
  capColor = '#d9673a', shelfColor = '#e0ad5c', height = 0.55, mushrooms = 4, shelves = true, seed = 5, ...props
}) {
  const H = height
  const rTop = H * 0.53, rBot = H * 0.6 // as in Chopping Stump
  const roots = 6
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const items = mushrooms > 0
      ? clusterItems({ count: mushrooms, size: H * 0.48, spots: false, seed, at: [range(rand, -0.15, 0.15) * rTop, H + 0.004, range(rand, -0.15, 0.15) * rTop], spread: 0.9 })
      : []
    // Two at the foot, in the gaps between roots.
    for (let i = 0; i < 2; i++) {
      const a = ((Math.floor(rand() * roots) + 0.5) / roots) * Math.PI * 2
      const d = rBot + H * range(rand, 0.12, 0.22)
      const s = range(rand, 0.18, 0.26)
      items.push({ at: [Math.sin(a) * d, 0, Math.cos(a) * d], stemH: H * s, capR: H * s * 0.6, dome: 0.6, lean: range(rand, 0.1, 0.3), yaw: a, seed: seed + 20 + i })
    }
    const caps = mushroomSet(items)
    // Shelf fungi: straight edge buried in the bark, stepping up one side.
    const side = rand() * 6.3
    const shelfGeos = []
    if (shelves) {
      for (let i = 0; i < 3; i++) {
        const y = H * (0.22 + i * 0.22)
        const a = side + range(rand, -0.25, 0.25)
        const rr = rBot + (rTop - rBot) * (y / H) // bark radius at this height
        const r = H * range(rand, 0.22, 0.28) * (1 - i * 0.15)
        const g = shelf(rand, r, H * 0.055)
        g.rotateY(a).translate(Math.sin(a) * (rr - H * 0.05), y, Math.cos(a) * (rr - H * 0.05))
        shelfGeos.push(g)
      }
    }
    return { caps, shelf: merge(shelfGeos) }
  }, [H, rTop, rBot, mushrooms, shelves, seed])

  return (
    <group {...props}>
      <ChoppingStump height={H} splitLog={false} seed={seed + 7} />
      <Mushrooms geo={geo.caps} capColor={capColor} stemColor="#efe3cc" gillColor="#e6cdb0" spotColor="#fbf6ec" />
      <Part color={shelfColor} geometry={geo.shelf} />
    </group>
  )
}
