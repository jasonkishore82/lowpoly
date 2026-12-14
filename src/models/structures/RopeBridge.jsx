/**
 * Rope Bridge: four octagonal log posts with pale cut tops, one pair at each end, and a
 * sagging walkway of loose hand-hewn planks strung between them (along Z) on two foot ropes.
 * Hand ropes run from thick wraps on the posts and sag less than the deck, joined to the foot
 * ropes by vertical cord hangers. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Box } from '@/lib/parts'
import { seeded, useGeometry } from '@/lib/geometry'
import { board, roundPost, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Rope Bridge',
  category: 'Structures',
  tags: ['bridge', 'rope', 'walkway', 'planks', 'countryside'],
  description: 'Sagging plank walkway strung between two pairs of log posts, with rope rails and cord hangers.',
  reference: '/references/countryside/rope-bridge.png',
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    ropeColor: { type: 'color', default: '#e2d3a2', label: 'Rope' },
    cutColor: { type: 'color', default: '#d9a983', label: 'Post tops' },
    length: { type: 'number', min: 2, max: 6, step: 0.25, default: 3.2, label: 'Span' },
    sag: { type: 'number', min: 0, max: 0.5, step: 0.05, default: 0.35, label: 'Sag' },
    planks: { type: 'int', min: 6, max: 24, step: 1, default: 14, label: 'Planks' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

const W = 0.72 // plank length (bridge width)
const POST_R = 0.11
const POST_X = 0.43
const POST_H = 1.35
const DECK_Y = 0.6 // walkway height at the posts
const HAND_Y = 1.17 // hand rope height at the posts
const HAND_SAG = 0.7 // hand rope sags this fraction of the deck sag
const ROPE_X = POST_X - POST_R + 0.01 // both ropes leave the inner face of the posts
const HANGERS = 9

export default function RopeBridge({
  woodColor = '#a7714f', ropeColor = '#e2d3a2', cutColor = '#d9a983', length = 3.2, sag = 0.35, planks = 14, seed = 7, ...props
}) {
  const L = length
  const n = Math.max(2, Math.round(planks))
  const z0 = -L / 2
  const walk = (t) => DECK_Y - Math.sin(t * Math.PI) * sag
  const hand = (t) => HAND_Y - Math.sin(t * Math.PI) * sag * HAND_SAG
  const slope = (t) => (-Math.cos(t * Math.PI) * Math.PI * sag) / L // dy/dz
  const pd = (L / n) * 0.64

  const geo = useGeometry(() => {
    const tube = (fn, r) => {
      const pts = []
      for (let k = 0; k <= 12; k++) pts.push(new THREE.Vector3(0, fn(k / 12), z0 + (L * k) / 12))
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, r, 3, false)
    }
    const wrap = new THREE.TorusGeometry(POST_R + 0.02, 0.03, 3, 6)
    wrap.rotateX(Math.PI / 2)
    const cord = new THREE.CylinderGeometry(0.011, 0.011, 1, 3, 1, true)
    return {
      handRope: tube(hand, 0.022),
      footRope: tube((t) => walk(t) + 0.03, 0.018),
      wrap,
      cord,
      posts: [0, 1, 2, 3].map((i) => roundPost(POST_R, POST_H, { seed: seed * 17 + i })),
      plank: Array.from({ length: n }, (_, i) => board([W, 0.05, pd], { seed: seed * 37 + i, wobble: [0, 0.1, 0.16], segs: 1 })),
    }
  }, [L, sag, n, pd, seed])

  const rand = seeded(seed * 3 + n)
  const yaw = Array.from({ length: n }, () => (rand() - 0.5) * 0.1)
  const shades = tints(n + 4, seed)
  const wood = woodColor

  return (
    <group {...props}>
      {/* Posts, a pair at each end, with the hand rope wrapped round them */}
      {geo.posts.map((g, i) => {
        const x = (i % 2 ? 1 : -1) * POST_X, z = (i < 2 ? -1 : 1) * L / 2
        return (
          <group key={i} position={[x, 0, z]}>
            <Part color={tint(wood, shades[n + i] - 0.03)} geometry={g.body} />
            <Part color={cutColor} geometry={g.cap} />
            <Part color={ropeColor} geometry={geo.wrap} position={[0, HAND_Y, 0]} />
          </group>
        )
      })}
      {/* Cross beam between each post pair, under the first plank */}
      {[-1, 1].map((s) => (
        <Box key={s} a={[2 * POST_X + 0.1, 0.07, 0.08]} color={tint(wood, -0.06)} position={[0, DECK_Y - 0.065, s * (L / 2)]} />
      ))}
      {/* Loose planks following the sag */}
      {geo.plank.map((g, i) => {
        const t = (i + 0.5) / n
        return (
          <Part key={i} color={tint(wood, shades[i])} geometry={g}
            position={[0, walk(t), z0 + L * t]} rotation={[-Math.atan(slope(t)), yaw[i], 0]} />
        )
      })}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * ROPE_X, 0, 0]}>
          <Part color={ropeColor} geometry={geo.handRope} />
          <Part color={ropeColor} geometry={geo.footRope} />
          {Array.from({ length: HANGERS }, (_, k) => {
            const t = (k + 1) / (HANGERS + 1)
            const yb = walk(t) + 0.03, yt = hand(t)
            return <Part key={k} color={ropeColor} geometry={geo.cord} position={[0, (yb + yt) / 2, z0 + L * t]} scale={[1, yt - yb, 1]} />
          })}
        </group>
      ))}
    </group>
  )
}
