/**
 * Helmet: a lathe-turned iron dome with a brim band and two crossing bands over the top, and
 * a nose guard, curved horns or a crest plume. Sits on a wooden display stand (post and round
 * foot); without it, it rests tipped back on the ground so the nose guard and the back of the
 * brim both touch.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, restOnGround, useGeometry } from '@/lib/geometry'
import { limb, trisGeometry } from '@/lib/rock'
import { roundPost } from '@/lib/wood'

export const meta = {
  name: 'Helmet',
  category: 'Props',
  tags: ['helmet', 'armour', 'knight', 'viking', 'horns', 'plume', 'iron', 'asset-ideas'],
  description: 'Iron dome helmet with bands and a nose guard, horns or a crest plume, on a stand.',
  reference: null,
  params: {
    metalColor: { type: 'color', default: '#8b9097', label: 'Iron' },
    trimColor: { type: 'color', default: '#b8913a', label: 'Bands' },
    extraColor: { type: 'color', default: '#c23b3b', label: 'Plume / horns' },
    style: { type: 'select', options: ['nasal', 'horned', 'plumed'], default: 'nasal', label: 'Style' },
    size: { type: 'number', min: 0.2, max: 0.6, step: 0.01, default: 0.3, label: 'Width' },
    stand: { type: 'boolean', default: true, label: 'Stand' },
  },
}

// Dome profile [radius, height] as fractions of the width; open at the bottom.
const DOME = [[0.5, 0], [0.5, 0.22], [0.47, 0.42], [0.39, 0.58], [0.25, 0.7], [0, 0.75]]
const SEG = 12
const POST_H = 0.5

/** Point on the dome surface at height fraction f (of DOME) and angle a, pushed out by `out`. */
function onDome(S, f, a, out = 0) {
  let r = 0
  for (let i = 1; i < DOME.length; i++) {
    const [r0, y0] = DOME[i - 1], [r1, y1] = DOME[i]
    if (f <= y1) { r = r0 + ((f - y0) / (y1 - y0)) * (r1 - r0); break }
  }
  return new THREE.Vector3(Math.sin(a) * (r * S + out), f * S, Math.cos(a) * (r * S + out))
}

export default function Helmet({
  metalColor = '#8b9097', trimColor = '#b8913a', extraColor = '#c23b3b', style = 'nasal', size = 0.3, stand = true, ...props
}) {
  const S = size
  const geo = useGeometry(() => {
    const dome = new THREE.LatheGeometry(DOME.map(([r, y]) => new THREE.Vector2(r * S, y * S)), SEG)
    const brim = new THREE.TorusGeometry(S * 0.51, S * 0.028, 3, SEG).rotateX(Math.PI / 2).translate(0, S * 0.04, 0)
    const b = []
    // Two bands over the top, front to back and side to side.
    for (const a0 of [0, Math.PI / 2]) {
      const arc = []
      for (let k = 0; k <= 6; k++) arc.push(onDome(S, 0.05 + (k / 6) * 0.7, a0, S * 0.012))
      for (let k = 5; k >= 0; k--) arc.push(onDome(S, 0.05 + (k / 6) * 0.7, a0 + Math.PI, S * 0.012))
      for (let k = 0; k < arc.length - 1; k++) limb(b, arc[k], arc[k + 1], S * 0.022, S * 0.022, { sides: 4 })
    }
    const extra = []
    let guard = null
    if (style === 'nasal') guard = new THREE.BoxGeometry(S * 0.07, S * 0.3, S * 0.03).translate(0, -S * 0.08, S * 0.51)
    if (style === 'horned') {
      for (const sx of [-1, 1]) {
        const P = (x, y) => new THREE.Vector3(sx * x * S, y * S, S * 0.05)
        const path = [P(0.42, 0.32), P(0.66, 0.42), P(0.8, 0.62), P(0.78, 0.88)]
        const rs = [0.1, 0.075, 0.05, 0.01]
        for (let k = 0; k < 3; k++) limb(extra, path[k], path[k + 1], rs[k] * S, rs[k + 1] * S, { sides: 6 })
      }
    }
    let crest = null
    if (style === 'plumed') {
      // A fan of plume over the top from front to back, its inner edge sunk into the dome.
      const s = new THREE.Shape()
      const C = [0, 0.3 * S], ri = 0.38 * S, ro = 0.7 * S
      const angs = [-0.9, -0.4, 0.1, 0.6, 1.1, 1.6]
      angs.forEach((t, k) => s[k ? 'lineTo' : 'moveTo'](C[0] + Math.sin(t) * ri, C[1] + Math.cos(t) * ri))
      ;[...angs].reverse().forEach((t, k) => s.lineTo(C[0] + Math.sin(t) * ro * (k % 2 ? 0.92 : 1), C[1] + Math.cos(t) * ro * (k % 2 ? 0.92 : 1)))
      crest = new THREE.ExtrudeGeometry(s, { depth: S * 0.11, bevelEnabled: false }).translate(0, 0, -S * 0.055).rotateY(Math.PI / 2)
    }
    const metal = merge([dome, guard].filter(Boolean))
    const trim = merge([brim, trisGeometry(b)])
    const ex = style === 'horned' ? trisGeometry(extra) : crest
    const parts = [metal, trim, ex].filter(Boolean)
    if (stand) {
      parts.forEach((g) => g.translate(0, POST_H, 0))
    } else {
      // Tip back about X until the nose guard (or the brim front) and the brim back both touch.
      const drop = style === 'nasal' ? S * 0.23 + S * 0.04 : 0
      const tilt = Math.atan2(drop, S)
      parts.forEach((g) => g.rotateX(-tilt))
      restOnGround(parts)
    }
    const post = roundPost(0.025, POST_H + S * 0.45, { seed: 3, sides: 6, capH: 0.02 })
    return {
      metal, trim, extra: ex,
      post: merge([post.body, post.cap]),
      foot: new THREE.CylinderGeometry(0.14, 0.16, 0.04, 8).translate(0, 0.02, 0),
    }
  }, [S, style, stand])

  const steel = { metalness: 0.5, roughness: 0.4 }
  return (
    <group {...props}>
      <Part color={metalColor} geometry={geo.metal} material={{ ...steel, side: THREE.DoubleSide }} />
      <Part color={trimColor} geometry={geo.trim} material={steel} />
      {geo.extra && <Part color={style === 'horned' ? '#efe6cf' : extraColor} geometry={geo.extra} />}
      {stand && (
        <>
          <Part color="#7a4a2e" geometry={geo.post} />
          <Part color="#6b3f27" geometry={geo.foot} />
        </>
      )}
    </group>
  )
}
