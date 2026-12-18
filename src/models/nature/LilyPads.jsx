/**
 * Lily Pads with Flower: a few round, flat lily pads with a notch cut into each, floating on a
 * disc of water, with pink water-lily flowers on some of them. Each pad is an extruded
 * notched disc; each flower is two Leafy Plant rosettes, stretched upward so the petals cup (an outer ring of pink petals and an
 * inner ring of paler ones) round a yellow centre.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { range, seeded, useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'
import LeafyPlant from '@/models/nature/LeafyPlant'

export const meta = {
  name: 'Lily Pads',
  category: 'Nature',
  tags: ['lily pad', 'water lily', 'flower', 'pond', 'water', 'plant', 'asset-ideas'],
  description: 'Notched round lily pads on a disc of water, with pink water-lily flowers.',
  reference: null,
  params: {
    padColor: { type: 'color', default: '#5bb04a', label: 'Pads' },
    flowerColor: { type: 'color', default: '#f49ac2', label: 'Flowers' },
    waterColor: { type: 'color', default: '#2bb3d9', label: 'Water' },
    water: { type: 'boolean', default: true, label: 'Water' },
    pads: { type: 'int', min: 1, max: 9, default: 5, label: 'Pads' },
    flowers: { type: 'int', min: 0, max: 4, default: 2, label: 'Flowers' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

const SPREAD = 0.42 // radius of the patch

/** Notched pad: a flat 12-sided disc with a wedge cut out, `t` thick, lying on y = 0. */
function pad(r, t, notch) {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  const n = 12
  for (let i = 0; i <= n; i++) {
    const a = notch / 2 + (i / n) * (Math.PI * 2 - notch)
    s.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2)
}

export default function LilyPads({
  padColor = '#5bb04a', flowerColor = '#f49ac2', waterColor = '#2bb3d9', water = true, pads = 5, flowers = 2,
  seed = 6, ...props
}) {
  const layout = useGeometry(() => {
    const rand = seeded(seed)
    const list = []
    let guard = 0
    while (list.length < pads && guard++ < 400) {
      const r = range(rand, 0.09, 0.15)
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (SPREAD - r)
      const x = Math.cos(a) * d, z = Math.sin(a) * d
      if (list.some((p) => Math.hypot(p.x - x, p.z - z) < (p.r + r) * 0.85)) continue
      list.push({ x, z, r, rot: rand() * Math.PI * 2, y: 0.003 + list.length * 0.002, geo: pad(r, 0.012, range(rand, 0.35, 0.6)) })
    }
    return list
  }, [pads, seed])
  const disc = useGeometry(() => new THREE.CircleGeometry(SPREAD + 0.12, 14).rotateX(-Math.PI / 2), [])
  const nf = Math.min(flowers, layout.length)

  return (
    <group {...props}>
      {water && <Part color={waterColor} geometry={disc} />}
      {layout.map((p, i) => (
        <Part key={i} color={i % 2 ? tint(padColor, -0.05) : padColor} geometry={p.geo} position={[p.x, p.y, p.z]} rotation={[0, p.rot, 0]} />
      ))}
      {layout.slice(0, nf).map((p, i) => {
        const top = p.y + 0.012
        const s = p.r * 1.05
        return (
          <group key={`f${i}`} position={[p.x, top, p.z]} rotation={[0, p.rot, 0]}>
            <LeafyPlant leaves={8} size={s} color={flowerColor} color2={tint(flowerColor, -0.06)} seed={seed + i} scale={[1, 2.2, 1]} />
            <LeafyPlant leaves={6} size={s * 0.62} color={tint(flowerColor, 0.1)} color2={tint(flowerColor, 0.05)} seed={seed + i + 9} rotation={[0, 0.5, 0]} position={[0, s * 0.05, 0]} scale={[1, 3, 1]} />
            <Part color="#f5cf3a" position={[0, s * 0.2, 0]}>
              <cylinderGeometry args={[s * 0.12, s * 0.15, s * 0.16, 6]} />
            </Part>
          </group>
        )
      })}
    </group>
  )
}
