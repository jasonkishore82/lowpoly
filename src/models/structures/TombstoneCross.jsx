/**
 * Tombstone Cross: a stone cross (shaft and arms, optionally ringed like a Celtic cross) set
 * in a stepped base of two chamfered slabs (Stone Slabs' hull method and stone colour), with
 * moss on the steps and Grass Tufts at the foot.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, seeded, useGeometry } from '@/lib/geometry'
import { boxPoints, hull } from '@/lib/rock'
import { tint } from '@/lib/wood'
import GrassTuft from '@/models/nature/GrassTuft'

export const meta = {
  name: 'Tombstone Cross',
  category: 'Structures',
  tags: ['cross', 'grave', 'tombstone', 'cemetery', 'celtic', 'stone', 'spooky', 'asset-ideas'],
  description: 'Stone cross on a stepped base, optionally ringed like a Celtic cross, grass at its foot.',
  reference: null,
  params: {
    color: { type: 'color', default: '#9d9ca2', label: 'Stone' },
    mossColor: { type: 'color', default: '#6f9a48', label: 'Moss' },
    height: { type: 'number', min: 0.6, max: 2.2, step: 0.05, default: 1.2, label: 'Height' },
    ring: { type: 'boolean', default: true, label: 'Celtic ring' },
    grass: { type: 'boolean', default: true, label: 'Grass' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function TombstoneCross({
  color = '#9d9ca2', mossColor = '#6f9a48', height = 1.2, ring = true, grass = true, seed = 3, ...props
}) {
  const H = height
  const s1 = H * 0.09, s2 = H * 0.07 // step heights
  const w = H * 0.11 // shaft width
  const armY = H * 0.74
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const slab = (hw, y0, h) => hull(boxPoints(rand, [-hw, y0, -hw * 0.75], [hw, y0 + h, hw * 0.75], { cut: 0.2, jit: 0.03 }))
    const box = (sx, sy, sz, y) => jitter(new THREE.BoxGeometry(sx, sy, sz), H * 0.006, seed + Math.round(y * 100)).translate(0, y, 0)
    const b = s1 + s2
    return {
      steps: [slab(H * 0.3, 0, s1), slab(H * 0.2, s1 - 0.002, s2 + 0.002)],
      shaft: box(w, H - b, w * 0.8, b + (H - b) / 2),
      arms: box(H * 0.5, w, w * 0.8, armY),
      ring: new THREE.TorusGeometry(H * 0.13, H * 0.022, 4, 12).translate(0, armY, 0),
      moss: [new THREE.CylinderGeometry(H * 0.12, H * 0.14, 0.012, 7).translate(H * 0.12, s1 + s2 + 0.004, H * 0.04)],
    }
  }, [H, w, armY, s1, s2, seed])

  return (
    <group {...props}>
      <Part color={tint(color, -0.06)} geometry={geo.steps[0]} />
      <Part color={tint(color, -0.02)} geometry={geo.steps[1]} />
      <Part color={color} geometry={geo.shaft} />
      <Part color={color} geometry={geo.arms} />
      {ring && <Part color={tint(color, 0.03)} geometry={geo.ring} />}
      <Part color={mossColor} geometry={geo.moss[0]} />
      {grass && (
        <>
          <GrassTuft height={H * 0.18} blades={8} seed={seed} position={[H * 0.28, 0, H * 0.26]} />
          <GrassTuft height={H * 0.14} blades={6} seed={seed + 1} position={[-H * 0.3, 0, H * 0.18]} />
        </>
      )}
    </group>
  )
}
