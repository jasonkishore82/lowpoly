/**
 * Banner: a long cloth banner (`ribbon`) hanging from the crossbar of a T-shaped log stand
 * with ball finials, its foot two crossed boards. The hem is cut to a point or a swallowtail,
 * a diamond emblem sits on the front, and the cloth sways gently.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, useGeometry } from '@/lib/geometry'
import { ribbon } from '@/lib/cloth'
import { Beam } from '@/lib/parts'
import { board, roundPost, tint } from '@/lib/wood'

export const meta = {
  name: 'Banner',
  category: 'Structures',
  tags: ['banner', 'flag', 'cloth', 'castle', 'tournament', 'heraldry', 'asset-ideas'],
  description: 'Hanging cloth banner with a pointed or swallowtail hem and an emblem, on a T-stand.',
  reference: null,
  params: {
    clothColor: { type: 'color', default: '#2f5fa8', label: 'Cloth' },
    emblemColor: { type: 'color', default: '#e8c64a', label: 'Emblem and trim' },
    woodColor: { type: 'color', default: '#7a4a2e', label: 'Stand' },
    height: { type: 'number', min: 1.4, max: 3, step: 0.1, default: 2.1, label: 'Height' },
    hem: { type: 'select', options: ['point', 'swallowtail'], default: 'swallowtail', label: 'Hem' },
    sway: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.4, label: 'Sway' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

const ROWS = 8, SUB = 4

export default function Banner({
  clothColor = '#2f5fa8', emblemColor = '#e8c64a', woodColor = '#7a4a2e', height = 2.1, hem = 'swallowtail',
  sway = 0.4, seed = 4, ...props
}) {
  const H = height
  const bw = H * 0.26, bh = H * 0.55 // banner width and drop
  const barY = H - 0.06, top = barY - 0.04
  const cut = bw * 0.45

  const geo = useGeometry(() => {
    const path = Array.from({ length: ROWS + 1 }, (_, k) => [0.03, top - (k / ROWS) * bh])
    const g = ribbon(path, -bw / 2, bw / 2, { sub: SUB })
    // Hem: the bottom row is cut to a point (centre lowest) or a swallowtail (centre highest).
    const p = g.attributes.position
    for (let i = (SUB + 1) * ROWS; i < p.count; i++) {
      const f = 1 - Math.abs(p.getX(i)) / (bw / 2)
      p.setY(i, p.getY(i) + (hem === 'point' ? -f * cut : f * cut))
    }
    g.computeVertexNormals()
    const s = new THREE.Shape()
    const ey = top - bh * 0.42, er = bw * 0.28
    ;[[0, er], [er * 0.7, 0], [0, -er], [-er * 0.7, 0]].forEach(([x, y], k) => s[k ? 'lineTo' : 'moveTo'](x, ey + y))
    const emblem = new THREE.ShapeGeometry(s).translate(0, 0, 0.034)
    const trim = new THREE.BoxGeometry(bw, 0.035, 0.012).translate(0, top - 0.02, 0.035)
    const post = roundPost(0.04, H, { seed, sides: 7 })
    const foot = [0, 1].map((i) => board([0.7, 0.05, 0.08], { seed: seed + i, wobble: 0.05 }).rotateY(i ? Math.PI / 4 : -Math.PI / 4).translate(0, 0.025, 0))
    return {
      cloth: g, base: p.array.slice(), emblem, trim,
      post: merge([post.body, post.cap]), foot: merge(foot),
      knobs: merge([-1, 1].map((sx) => new THREE.SphereGeometry(0.04, 6, 4).translate(sx * (bw / 2 + 0.1), barY, 0))),
    }
  }, [H, bw, bh, top, barY, cut, hem, seed])

  // Sway: the cloth swings a little in Z, more towards the hem.
  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.x = Math.sin(clock.elapsedTime * 1.3) * 0.06 * sway
  })

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={woodColor} geometry={geo.post} />
      <Part color={tint(woodColor, -0.06)} geometry={geo.foot} />
      <Beam from={[-(bw / 2 + 0.1), barY, 0]} to={[bw / 2 + 0.1, barY, 0]} a={[0.045, 0.045]} color={tint(woodColor, 0.04)} />
      <Part color={emblemColor} geometry={geo.knobs} material={{ metalness: 0.3, roughness: 0.5 }} />
      <group ref={ref} position={[0, top, 0]}>
        <group position={[0, -top, 0]}>
          <Part color={clothColor} geometry={geo.cloth} material={ds} />
          <Part color={emblemColor} geometry={geo.emblem} material={ds} />
          <Part color={emblemColor} geometry={geo.trim} />
        </group>
      </group>
    </group>
  )
}
