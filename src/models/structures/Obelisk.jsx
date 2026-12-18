/**
 * Obelisk: a tall four-sided shaft tapering to a pointed pyramidion, on a stepped plinth of
 * two blocks, with columns of carved glyphs down each face (Rune Pillar's glyphs from
 * `glyphTris`). The glyphs can glow.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, seeded, useGeometry } from '@/lib/geometry'
import { GLYPHS, clampGround, glyphTris, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Obelisk',
  category: 'Structures',
  tags: ['obelisk', 'monument', 'pillar', 'desert', 'ancient', 'glyphs', 'stone', 'asset-ideas'],
  description: 'Tall tapering stone obelisk with a pointed top on a stepped plinth, glyphs down its faces.',
  reference: null,
  params: {
    color: { type: 'color', default: '#d6c8a8', label: 'Stone' },
    glyphColor: { type: 'color', default: '#8a6a3c', label: 'Glyphs' },
    capColor: { type: 'color', default: '#d4a83a', label: 'Top' },
    height: { type: 'number', min: 1, max: 5, step: 0.1, default: 2.6, label: 'Height' },
    glyphs: { type: 'int', min: 0, max: 8, default: 5, label: 'Glyphs per face' },
    glow: { type: 'number', min: 0, max: 2, step: 0.05, default: 0, label: 'Glow' },
    seed: { type: 'seed', default: 8, label: 'Seed' },
  },
}

export default function Obelisk({
  color = '#d6c8a8', glyphColor = '#8a6a3c', capColor = '#d4a83a', height = 2.6, glyphs = 5, glow = 0, seed = 8, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const p1 = H * 0.06, p2 = H * 0.05, base = p1 + p2
    const aBot = H * 0.085, aTop = H * 0.055 // face half-widths
    const Hs = H * 0.86 - base, capH = H - base - Hs
    const shaft = new THREE.CylinderGeometry(aTop * Math.SQRT2, aBot * Math.SQRT2, Hs, 4, 1).rotateY(Math.PI / 4).translate(0, base + Hs / 2, 0)
    const cap = new THREE.ConeGeometry(aTop * Math.SQRT2, capH, 4, 1).rotateY(Math.PI / 4).translate(0, base + Hs + capH / 2, 0)
    const block = (w, h, y, sd) => clampGround(jitter(new THREE.BoxGeometry(w, h, w), h * 0.1, sd, [1, 0.3, 1]).translate(0, y + h / 2, 0))
    // Glyph columns: evenly spaced down each face, on the sloping face plane.
    const tilt = Math.atan((aBot - aTop) / Hs)
    const tris = []
    const gh = Math.min(aTop * 1.3, (Hs * 0.85) / Math.max(1, glyphs * 1.2)), gw = gh / 1.6
    const top = base + Hs * 0.93 - gh / 2, bottom = base + Hs * 0.08 + gh / 2
    for (let face = 0; face < 4; face++) {
      for (let i = 0; i < glyphs; i++) {
        const yc = glyphs > 1 ? top - (i / (glyphs - 1)) * (top - bottom) : (top + bottom) / 2
        const a = aBot + (aTop - aBot) * ((yc - base) / Hs) + 0.003
        const m = new THREE.Matrix4().makeRotationY((face * Math.PI) / 2)
          .multiply(new THREE.Matrix4().makeTranslation(0, yc, a))
          .multiply(new THREE.Matrix4().makeRotationX(-tilt))
        glyphTris(GLYPHS[Math.floor(rand() * GLYPHS.length)], gw, gh).forEach((v) => tris.push(v.clone().applyMatrix4(m)))
      }
    }
    return {
      shaft, cap, blocks: [block(aBot * 4.4, p1, 0, seed), block(aBot * 3.2, p2, p1, seed + 1)],
      glyphs: tris.length ? trisGeometry(tris) : null,
    }
  }, [H, glyphs, seed])

  return (
    <group {...props}>
      <Part color={tint(color, -0.08)} geometry={geo.blocks[0]} />
      <Part color={tint(color, -0.04)} geometry={geo.blocks[1]} />
      <Part color={color} geometry={geo.shaft} />
      <Part color={capColor} geometry={geo.cap} material={{ metalness: 0.4, roughness: 0.45 }} />
      {geo.glyphs && (
        <Part color={glyphColor} geometry={geo.glyphs}
          material={{ emissive: glyphColor, emissiveIntensity: glow, side: THREE.DoubleSide }} />
      )}
    </group>
  )
}
