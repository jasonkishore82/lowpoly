/**
 * Fir Tree: a short brown trunk carrying a stack of solid eight-sided cones, each smaller
 * than the one below and overlapping it, ending in a sharp tip. Three shades as on the
 * floating-observatory sheet (lime, green, dark); also covers the Countryside fir.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { seeded, useGeometry } from '@/lib/geometry'

const SHADES = { light: '#a6cf45', mid: '#4cb24a', dark: '#2f8e4c' }

export const meta = {
  name: 'Fir Tree',
  category: 'Nature',
  tags: ['tree', 'fir', 'pine', 'conifer', 'forest', 'floating-observatory', 'countryside'],
  description: 'Stack of faceted eight-sided cones on a short trunk, in lime, green or dark green.',
  reference: '/references/floating-observatory.png',
  params: {
    shade: { type: 'select', options: ['light', 'mid', 'dark', 'custom'], default: 'mid', label: 'Shade' },
    color: { type: 'color', default: '#4cb24a', label: 'Custom colour' },
    trunkColor: { type: 'color', default: '#7a4b33', label: 'Trunk' },
    height: { type: 'number', min: 0.6, max: 5, step: 0.05, default: 2.2, label: 'Height' },
    tiers: { type: 'int', min: 2, max: 9, default: 6, label: 'Tiers' },
    width: { type: 'number', min: 0.15, max: 0.5, step: 0.01, default: 0.3, label: 'Width' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

/**
 * Tier layout shared with Snowy Pine: for each tier its base radius `r`, height `h`, centre
 * height `y` and facet turn `rotY`, plus the trunk size. Same seed -> same tiers.
 */
export function firTiers({ height = 2.2, tiers = 6, width = 0.3, seed = 3 } = {}) {
  const n = Math.max(1, Math.round(tiers))
  const trunkH = height * 0.12
  const crownH = height - trunkH
  const step = crownH / (n + 1.2) // spacing between tier bases
  const rand = seeded(seed)
  const list = Array.from({ length: n }, (_, i) => {
    const r = height * width * (1 - i / (n + 0.4))
    const h = i === n - 1 ? crownH - i * step : step * 2.1 // the top tier runs up to the tip
    return { r, h, rotY: rand() * Math.PI, y: trunkH + i * step + h / 2 }
  })
  return { tiers: list, trunkH, step }
}

export default function FirTree({
  shade = 'mid', color = '#4cb24a', trunkColor = '#7a4b33', height = 2.2, tiers = 6, width = 0.3,
  seed = 3, ...props
}) {
  const geo = useGeometry(() => {
    const { tiers: list, trunkH, step } = firTiers({ height, tiers, width, seed })
    const cones = list.map(({ r, h, rotY, y }) => new THREE.ConeGeometry(r, h, 8, 1).rotateY(rotY).translate(0, y, 0))
    const trunk = new THREE.CylinderGeometry(height * 0.035, height * 0.045, trunkH + step, 6).translate(0, (trunkH + step) / 2, 0)
    return { cones, trunk }
  }, [tiers, height, width, seed])

  const leaf = shade === 'custom' ? color : SHADES[shade] ?? SHADES.mid
  return (
    <group {...props}>
      <Part color={trunkColor} geometry={geo.trunk} />
      {geo.cones.map((g, i) => <Part key={i} color={leaf} geometry={g} />)}
    </group>
  )
}
