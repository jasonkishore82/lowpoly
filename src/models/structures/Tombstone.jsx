/**
 * Tombstone / Grave: a round-topped headstone leaning a little back, with a cross and lines
 * of lettering cut into its face (the Rune Stone's carved strokes), set in a low stone footing,
 * in front of it a long grave mound of earth with grass on it.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { range, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, boxPoints, hull, strokeTris, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'
import GrassTuft from '@/models/nature/GrassTuft'

export const meta = {
  name: 'Tombstone / Grave',
  category: 'Structures',
  tags: ['tombstone', 'headstone', 'grave', 'cemetery', 'stone', 'spooky', 'halloween', 'asset-ideas'],
  description: 'Round-topped headstone with a carved cross and lettering, over a grave mound.',
  reference: null,
  params: {
    color: { type: 'color', default: '#a3a2a8', label: 'Stone' },
    carveColor: { type: 'color', default: '#5a5a62', label: 'Carving' },
    earthColor: { type: 'color', default: '#6e5a3e', label: 'Earth' },
    height: { type: 'number', min: 0.4, max: 1.4, step: 0.05, default: 0.8, label: 'Height' },
    lean: { type: 'number', min: 0, max: 0.3, step: 0.01, default: 0.08, label: 'Lean' },
    mound: { type: 'boolean', default: true, label: 'Grave mound' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

export default function Tombstone({
  color = '#a3a2a8', carveColor = '#5a5a62', earthColor = '#6e5a3e', height = 0.8, lean = 0.08, mound = true, seed = 7, ...props
}) {
  const H = height, W = H * 0.62, D = H * 0.13
  const foot = H * 0.08
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    // Headstone: straight sides and a round top, extruded front to back, base at y = 0.
    const s = new THREE.Shape()
    const r = W / 2, wall = H - foot - r
    s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, wall)
    for (let k = 1; k <= 8; k++) { const a = (k / 8) * Math.PI; s.lineTo(Math.cos(a) * r, wall + Math.sin(a) * r) }
    s.lineTo(-r, 0)
    const stone = new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: true, bevelThickness: D * 0.12, bevelSize: D * 0.12, bevelSegments: 1 })
    stone.translate(0, 0, -D / 2)
    // Carving on the front face: a cross, then three lines of "lettering" in short strokes.
    const t = []
    const z = D / 2 + D * 0.12 + 0.002
    const cy = wall + r * 0.15
    strokeTris(t, [[0, cy - r * 0.4], [0, cy + r * 0.45]], W * 0.05, z)
    strokeTris(t, [[-r * 0.28, cy + r * 0.15], [r * 0.28, cy + r * 0.15]], W * 0.05, z)
    for (let line = 0; line < 3; line++) {
      const y = wall * (0.72 - line * 0.2), half = r * (0.62 - line * 0.1)
      let x = -half
      while (x < half - 0.02) {
        const len = Math.min(range(rand, 0.025, 0.07) * H, half - x)
        strokeTris(t, [[x, y], [x + len, y]], H * 0.018, z)
        x += len + H * 0.03
      }
    }
    const footing = hull(boxPoints(rand, [-W * 0.62, 0, -D * 1.6], [W * 0.62, foot, D * 1.6], { cut: 0.25, jit: 0.04 }))
    const earth = hull(blobPoints(rand, [0, 0, H * 0.75], [W * 0.5, H * 0.09, H * 0.56], 44, 0.05))
    return { stone, carve: trisGeometry(t), footing, earth }
  }, [H, W, D, foot, seed])

  return (
    <group {...props}>
      <Part color={tint(color, -0.08)} geometry={geo.footing} />
      {/* Leans back about the front foot so the base never lifts off the footing. */}
      <group position={[0, foot, D / 2]} rotation={[-lean, 0, 0]}>
        <group position={[0, 0, -D / 2]}>
          <Part color={color} geometry={geo.stone} />
          <Part color={carveColor} geometry={geo.carve} material={{ side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }} />
        </group>
      </group>
      {mound && (
        <>
          <Part color={earthColor} geometry={geo.earth} />
          <GrassTuft height={H * 0.16} blades={8} seed={seed} position={[W * 0.3, H * 0.05, H * 0.95]} />
          <GrassTuft height={H * 0.13} blades={6} seed={seed + 2} position={[-W * 0.35, H * 0.06, H * 0.5]} />
        </>
      )}
    </group>
  )
}
