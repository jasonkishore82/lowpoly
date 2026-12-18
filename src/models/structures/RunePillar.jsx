/**
 * Rune Pillar: a tall, slightly tapering square stone pillar with a pointed cap, standing on
 * two stepped stone slabs, with glowing runes carved down all four faces. The runes are
 * strokes built by `strokeTris()` (the Rune Stone's carving), laid flat on each face and lit
 * with an emissive glow.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, seeded, useGeometry } from '@/lib/geometry'
import { GLYPHS, clampGround, glyphTris, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Rune Pillar',
  category: 'Structures',
  tags: ['rune', 'pillar', 'monolith', 'standing stone', 'magic', 'glow', 'fantasy', 'asset-ideas'],
  description: 'Tall tapering stone pillar with a pointed cap on stepped slabs, glowing runes down all four faces.',
  reference: null,
  params: {
    stoneColor: { type: 'color', default: '#a0a1aa', label: 'Stone' },
    runeColor: { type: 'color', default: '#5fe0ff', label: 'Runes' },
    height: { type: 'number', min: 0.8, max: 4, step: 0.05, default: 2, label: 'Height' },
    runes: { type: 'int', min: 0, max: 5, default: 3, label: 'Runes per face' },
    glow: { type: 'number', min: 0, max: 3, step: 0.05, default: 1.2, label: 'Glow' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function RunePillar({
  stoneColor = '#a0a1aa', runeColor = '#5fe0ff', height = 2, runes = 3, glow = 1.2, seed = 5, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const s1 = H * 0.07, s2 = H * 0.06 // slab heights
    const base = s1 + s2
    const Hp = H * 0.8 // pillar body
    const aBot = H * 0.14, aTop = H * 0.11 // half-widths (face apothems)
    // Four-sided tapered prism with flat faces facing +-X and +-Z.
    const body = new THREE.CylinderGeometry(aTop * Math.SQRT2, aBot * Math.SQRT2, Hp, 4, 1).rotateY(Math.PI / 4).translate(0, base + Hp / 2, 0)
    const cap = new THREE.ConeGeometry(aTop * Math.SQRT2 * 1.08, H - base - Hp, 4, 1).rotateY(Math.PI / 4).translate(0, base + Hp + (H - base - Hp) / 2, 0)
    const slab = (w, h, y, sd) => clampGround(jitter(new THREE.BoxGeometry(w, h, w, 1, 1, 1), h * 0.12, sd, [1, 0.3, 1]).translate(0, y + h / 2, 0))
    const slabs = [slab(aBot * 4.2, s1, 0, seed), slab(aBot * 3.2, s2, s1, seed + 1)]
    // Runes: strokes in each face's plane, a hair proud of the stone.
    const tilt = Math.atan((aBot - aTop) / Hp)
    const tris = []
    // Glyph box: shrunk when more runes are asked for than fit, then spread evenly down the face.
    const gh = Math.min(aBot * 1.45, (Hp * 0.8) / Math.max(1, runes * 1.15)), gw = gh / 1.6
    const top = base + Hp * 0.9 - gh / 2, bottom = base + Hp * 0.1 + gh / 2
    for (let face = 0; face < 4; face++) {
      for (let i = 0; i < runes; i++) {
        const glyph = GLYPHS[Math.floor(rand() * GLYPHS.length)]
        const yc = runes > 1 ? top - (i / (runes - 1)) * (top - bottom) : (top + bottom) / 2 // glyph centre height
        const a = aBot + (aTop - aBot) * ((yc - base) / Hp) + 0.003
        const local = glyphTris(glyph, gw, gh)
        const m = new THREE.Matrix4()
          .makeRotationY((face * Math.PI) / 2)
          .multiply(new THREE.Matrix4().makeTranslation(0, yc, a))
          .multiply(new THREE.Matrix4().makeRotationX(-tilt))
        local.forEach((v) => tris.push(v.clone().applyMatrix4(m))) // strokeTris shares corner vectors: clone before moving
      }
    }
    return { body, cap, slabs, runes: trisGeometry(tris) }
  }, [H, runes, seed])

  return (
    <group {...props}>
      <Part color={stoneColor} geometry={geo.body} />
      <Part color={tint(stoneColor, -0.04)} geometry={geo.cap} />
      <Part color={tint(stoneColor, -0.06)} geometry={geo.slabs[0]} />
      <Part color={tint(stoneColor, 0.03)} geometry={geo.slabs[1]} />
      <Part color={runeColor} geometry={geo.runes} material={{ emissive: runeColor, emissiveIntensity: glow, side: THREE.DoubleSide }} />
    </group>
  )
}
