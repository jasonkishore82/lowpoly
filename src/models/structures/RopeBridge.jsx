/**
 * Rope Bridge: two small plank platforms with octagonal posts, a sagging plank walkway
 * between them (along Z), rope rails strung from post to post and cord hangers.
 * Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Box } from '@/lib/parts'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Rope Bridge',
  category: 'Structures',
  tags: ['bridge', 'rope', 'walkway', 'planks', 'countryside'],
  description: 'Sagging plank walkway between two post platforms, with rope rails and cord hangers.',
  reference: '/references/countryside/rope-bridge.png',
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    ropeColor: { type: 'color', default: '#d8c38c', label: 'Rope' },
    length: { type: 'number', min: 2, max: 6, step: 0.25, default: 3.2, label: 'Span' },
    sag: { type: 'number', min: 0, max: 0.8, step: 0.05, default: 0.35, label: 'Sag' },
    planks: { type: 'int', min: 6, max: 24, step: 1, default: 14, label: 'Planks' },
  },
}

const W = 0.85 // walkway width
const PLAT_D = 0.5
const DECK_Y = 0.45
const POST_R = 0.09
const POST_H = 1.15
const RAIL_H = 0.6 // rope rail above the deck at the posts

export default function RopeBridge({
  woodColor = '#a7714f', ropeColor = '#d8c38c', length = 3.2, sag = 0.35, planks = 14, ...props
}) {
  const L = length
  const wood = woodColor
  const z0 = -L / 2, z1 = L / 2
  const walk = (t) => DECK_Y - Math.sin(t * Math.PI) * sag // walkway height along the span
  const slope = (t) => -Math.cos(t * Math.PI) * Math.PI * sag / L // dy/dz

  const geo = useGeometry(() => {
    const post = new THREE.CylinderGeometry(POST_R, POST_R * 1.08, POST_H, 8)
    post.translate(0, POST_H / 2, 0)
    const wrap = new THREE.TorusGeometry(POST_R + 0.012, 0.02, 3, 8)
    wrap.rotateX(Math.PI / 2)
    const tube = (fn, segs, r) => {
      const pts = []
      for (let k = 0; k <= segs; k++) pts.push(fn(k / segs))
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), segs, r, 3, false)
    }
    const handRope = tube((t) => new THREE.Vector3(0, DECK_Y + RAIL_H - Math.sin(t * Math.PI) * sag * 1.1, z0 + L * t), 14, 0.018)
    const footRope = tube((t) => new THREE.Vector3(0, walk(t) + 0.03, z0 + L * t), 14, 0.014)
    return { post, wrap, handRope, footRope }
  }, [L, sag])

  const hangers = []
  for (let i = 1; i < planks; i += 2) {
    const t = (i + 0.5) / planks
    const yb = walk(t) + 0.03, yt = DECK_Y + RAIL_H - Math.sin(t * Math.PI) * sag * 1.1
    for (const s of [-1, 1]) {
      hangers.push(<Box key={`${i}${s}`} a={[0.02, yt - yb, 0.02]} color={ropeColor} position={[s * W / 2, (yt + yb) / 2, z0 + L * t]} />)
    }
  }

  const platform = (zc, key) => (
    <group key={key} position={[0, 0, zc]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (W / 2 + POST_R * 0.7), 0, 0]}>
          <Part color={wood} geometry={geo.post} />
          <Part color={ropeColor} geometry={geo.wrap} position={[0, DECK_Y + RAIL_H, 0]} />
        </group>
      ))}
      {[-1, 1].map((s) => <Box key={`b${s}`} a={[0.08, 0.08, PLAT_D]} color={wood} position={[s * (W / 2 - 0.06), DECK_Y - 0.06, 0]} />)}
      {[-1, 0, 1].map((i) => <Box key={`p${i}`} a={[W + 0.1, 0.04, PLAT_D / 3 * 0.85]} color={wood} position={[0, DECK_Y, (i * PLAT_D) / 3]} />)}
    </group>
  )

  return (
    <group {...props}>
      {platform(z0 - PLAT_D / 2, 'a')}
      {platform(z1 + PLAT_D / 2, 'b')}
      {Array.from({ length: planks }, (_, i) => {
        const t = (i + 0.5) / planks
        return (
          <Box key={i} a={[W, 0.04, (L / planks) * 0.72]} color={wood}
            position={[0, walk(t), z0 + L * t]} rotation={[-Math.atan(slope(t)), 0, 0]} />
        )
      })}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * W / 2, 0, 0]}>
          <Part color={ropeColor} geometry={geo.handRope} />
          <Part color={ropeColor} geometry={geo.footRope} />
        </group>
      ))}
      {hangers}
    </group>
  )
}
