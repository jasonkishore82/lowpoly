/**
 * Potion Bottles: up to three glass bottles turned on a lathe the same way as the Wine Bottle
 * Set: a round flask, a tall vial and a square bottle (a four-sided lathe). Each has see-through
 * glass, a glowing liquid inside filled to its own level, and a cork.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Potion Bottles',
  category: 'Props',
  tags: ['potion', 'bottle', 'flask', 'vial', 'magic', 'alchemy', 'glass', 'asset-ideas'],
  description: 'Round flask, tall vial and square bottle of glowing potions with corks.',
  reference: null,
  params: {
    color1: { type: 'color', default: '#d23c5a', label: 'Flask potion' },
    color2: { type: 'color', default: '#3c8fd2', label: 'Vial potion' },
    color3: { type: 'color', default: '#58c26a', label: 'Bottle potion' },
    glassColor: { type: 'color', default: '#d8eef2', label: 'Glass' },
    height: { type: 'number', min: 0.1, max: 0.5, step: 0.01, default: 0.22, label: 'Height' },
    bottles: { type: 'int', min: 1, max: 3, default: 3, label: 'Bottles' },
    glow: { type: 'number', min: 0, max: 1.5, step: 0.05, default: 0.5, label: 'Glow' },
  },
}

// Profiles [radius, height] as fractions of the height, with fill level and lathe sides.
const BOTTLES = [
  { p: [[0, 0], [0.22, 0], [0.34, 0.06], [0.4, 0.22], [0.34, 0.4], [0.16, 0.5], [0.08, 0.54], [0.08, 0.72], [0.1, 0.75], [0, 0.75]], fill: 0.36, segs: 10, at: [0, 0] },
  { p: [[0, 0], [0.1, 0], [0.12, 0.03], [0.12, 0.8], [0.07, 0.86], [0.07, 0.96], [0.09, 0.98], [0, 0.98]], fill: 0.62, segs: 8, at: [0.52, -0.22] },
  { p: [[0, 0], [0.26, 0], [0.28, 0.03], [0.28, 0.46], [0.12, 0.56], [0.08, 0.6], [0.08, 0.7], [0.1, 0.72], [0, 0.72]], fill: 0.4, segs: 4, at: [-0.64, -0.1] },
]

/** Radius of a profile at height y (straight-line between points). */
function rAt(p, y) {
  for (let i = 1; i < p.length; i++) {
    const [r0, y0] = p[i - 1], [r1, y1] = p[i]
    if (y <= y1 && y1 > y0) return r0 + ((y - y0) / (y1 - y0)) * (r1 - r0)
  }
  return 0
}

export default function PotionBottles({
  color1 = '#d23c5a', color2 = '#3c8fd2', color3 = '#58c26a', glassColor = '#d8eef2', height = 0.22, bottles = 3, glow = 0.5, ...props
}) {
  const H = height
  const geo = useGeometry(() => BOTTLES.map((b) => {
    const lathe = (pts) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(r * H, 1e-4), y * H)), b.segs, Math.PI / 4)
    // Liquid: the profile shrunk a little inside the glass, cut flat at the fill level.
    const inner = b.p.filter(([, y]) => y > 0 && y < b.fill).map(([r, y]) => [r * 0.88, y])
    const liquid = lathe([[0, 0.015], [rAt(b.p, 0.015) * 0.88, 0.015], ...inner, [rAt(b.p, b.fill) * 0.88, b.fill], [0, b.fill]])
    const neck = b.p[b.p.length - 2]
    const cork = new THREE.CylinderGeometry(neck[0] * H * 0.85, neck[0] * H * 0.7, H * 0.1, 6).translate(0, (neck[1] + 0.03) * H, 0)
    return { glass: lathe(b.p), liquid, cork }
  }), [H])

  const colors = [color1, color2, color3]
  return (
    <group {...props}>
      {geo.slice(0, bottles).map((g, i) => (
        <group key={i} position={[BOTTLES[i].at[0] * H, 0, BOTTLES[i].at[1] * H]}>
          <Part color={colors[i]} geometry={g.liquid} material={{ emissive: colors[i], emissiveIntensity: glow }} />
          <Part color={glassColor} geometry={g.glass}
            material={{ transparent: true, opacity: 0.35, roughness: 0.15, depthWrite: false, side: THREE.DoubleSide }} />
          <Part color="#b08055" geometry={g.cork} />
        </group>
      ))}
    </group>
  )
}
