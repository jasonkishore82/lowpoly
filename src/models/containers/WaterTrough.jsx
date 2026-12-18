/**
 * Water Trough: a long open plank trough on two cross skids, with two dark iron straps round
 * it and water standing near the brim. Bottom, sides and ends are hand-hewn `board()`s; the
 * sides butt against the ends with no jitter across the joints, so no seam opens.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, useGeometry } from '@/lib/geometry'
import { board, tint } from '@/lib/wood'

export const meta = {
  name: 'Water Trough',
  category: 'Containers',
  tags: ['trough', 'water', 'wood', 'farm', 'stable', 'horse', 'asset-ideas'],
  description: 'Long plank water trough on two skids with iron straps, filled with water.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#8f6040', label: 'Wood' },
    waterColor: { type: 'color', default: '#3ab0d0', label: 'Water' },
    length: { type: 'number', min: 0.6, max: 3, step: 0.05, default: 1.4, label: 'Length' },
    water: { type: 'boolean', default: true, label: 'Water' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

export default function WaterTrough({ woodColor = '#8f6040', waterColor = '#3ab0d0', length = 1.4, water = true, seed = 4, ...props }) {
  const L = length, W = 0.5, H = 0.42, T = 0.05 // outside length, width, height, plank thickness
  const skid = 0.08
  const geo = useGeometry(() => {
    const y0 = skid
    const bottom = board([L, T, W], { seed, wobble: [0, 0.1, 0] }).translate(0, y0 + T / 2, 0)
    const sides = [-1, 1].map((s, i) => board([L, H - T, T], { seed: seed + 1 + i, wobble: [0, 0.06, 0] }).translate(0, y0 + T + (H - T) / 2, s * (W / 2 - T / 2)))
    const ends = [-1, 1].map((s) => new THREE.BoxGeometry(T, H - T, W - 2 * T).translate(s * (L / 2 - T / 2), y0 + T + (H - T) / 2, 0))
    const skids = [-1, 1].map((s, i) => board([0.12, skid, W * 1.3], { seed: seed + 5 + i, wobble: [0.1, 0, 0] }).translate(s * L * 0.32, skid / 2, 0))
    // Iron straps: thin open boxes just proud of the planks.
    const straps = [-1, 1].map((s) => {
      const x = s * L * 0.32
      const parts = [
        new THREE.BoxGeometry(0.05, H + 0.01, 0.012).translate(x, y0 + H / 2, W / 2 + 0.006),
        new THREE.BoxGeometry(0.05, H + 0.01, 0.012).translate(x, y0 + H / 2, -W / 2 - 0.006),
      ]
      return merge(parts)
    })
    const surface = new THREE.PlaneGeometry(L - 2 * T, W - 2 * T).rotateX(-Math.PI / 2).translate(0, y0 + H * 0.85, 0)
    return { wood: merge([bottom, ...sides, ...ends]), skids: merge(skids), straps: merge(straps), surface }
  }, [L, seed])

  return (
    <group {...props}>
      <Part color={woodColor} geometry={geo.wood} />
      <Part color={tint(woodColor, -0.06)} geometry={geo.skids} />
      <Part color="#45464b" geometry={geo.straps} />
      {water && <Part color={waterColor} geometry={geo.surface} material={{ roughness: 0.3 }} />}
    </group>
  )
}
