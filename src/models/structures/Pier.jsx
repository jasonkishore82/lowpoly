/**
 * Pier: a long walkway (along Z) of hand-hewn planks laid across two side stringers, carried
 * by pairs of octagonal log posts with pale cut tops. The posts rise above the deck on both
 * sides; a thick rope is wrapped twice round each one and sags along the outside between
 * them. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { Box } from '@/lib/parts'
import { useGeometry } from '@/lib/geometry'
import { board, roundPost, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Pier',
  category: 'Structures',
  tags: ['pier', 'dock', 'walkway', 'jetty', 'rope', 'water', 'countryside'],
  description: 'Long plank walkway on log posts, with a thick rope sagging between the post tops.',
  reference: '/references/countryside/pier.png',
  params: {
    woodColor: { type: 'color', default: '#a7714f', label: 'Wood' },
    ropeColor: { type: 'color', default: '#e2d3a2', label: 'Rope' },
    cutColor: { type: 'color', default: '#d9a983', label: 'Post tops' },
    length: { type: 'number', min: 2, max: 10, step: 0.5, default: 4.5, label: 'Length' },
    width: { type: 'number', min: 0.8, max: 2, step: 0.1, default: 1.2, label: 'Width' },
    height: { type: 'number', min: 0.4, max: 1.2, step: 0.05, default: 0.65, label: 'Deck height' },
    ropes: { type: 'boolean', default: true, label: 'Rope rails' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

const POST_R = 0.085
const RISE = 0.44 // post top above the deck
const PLANK_T = 0.05
const GAP = 0.03
const ROPE = 0.02
const WRAP_DROP = 0.1 // rope height below the post top
const SAG = 0.12

export default function Pier({
  woodColor = '#a7714f', ropeColor = '#e2d3a2', cutColor = '#d9a983', length = 4.5, width = 1.2, height = 0.65,
  ropes = true, seed = 5, ...props
}) {
  const L = length, W = width, H = height
  const bays = Math.max(1, Math.round(L / 1.1))
  const postZ = Array.from({ length: bays + 1 }, (_, i) => (i / bays - 0.5) * (L - 2 * POST_R))
  const postX = W / 2 + POST_R * 0.15
  const postH = H + PLANK_T + RISE
  const ropeY = postH - WRAP_DROP
  const ropeX = postX + POST_R + ROPE * 0.6 // rope runs along the outside of the posts
  const n = Math.max(4, Math.round(L / 0.19))
  const pd = (L - (n - 1) * GAP) / n

  const geo = useGeometry(() => {
    const wrap = new THREE.TorusGeometry(POST_R * 1.02 + ROPE, ROPE * 1.15, 3, 8)
    wrap.rotateX(Math.PI / 2)
    const ropeSegs = []
    for (let i = 0; i < bays; i++) {
      const z0 = postZ[i], z1 = postZ[i + 1]
      const pts = []
      for (let k = 0; k <= 6; k++) {
        const t = k / 6
        pts.push(new THREE.Vector3(0, ropeY - Math.sin(t * Math.PI) * SAG, z0 + (z1 - z0) * t))
      }
      ropeSegs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, ROPE, 4, false))
    }
    return {
      wrap,
      ropeSegs,
      posts: postZ.flatMap((_, i) => [0, 1].map((s) => roundPost(POST_R, postH, { seed: seed * 13 + i * 2 + s, capH: 0.03 }))),
      planks: Array.from({ length: n }, (_, i) => board([W + 0.06, PLANK_T, pd], { seed: seed * 29 + i, wobble: [0, 0.12, 0.12], segs: 2 })),
      stringer: board([0.08, 0.11, L], { seed: seed + 7, wobble: 0.04, segs: 3 }),
    }
  }, [L, W, H, bays, n, pd, postH, ropeY, seed])

  const shades = tints(n + 2, seed)
  const wood = woodColor
  const dark = tint(wood, -0.06)

  return (
    <group {...props}>
      {/* Side stringers under the plank ends */}
      {[-1, 1].map((s) => <Part key={s} color={dark} geometry={geo.stringer} position={[s * (W / 2 - 0.05), H - 0.055, 0]} />)}
      {/* Planks across */}
      {geo.planks.map((g, i) => (
        <Part key={i} color={tint(wood, shades[i])} geometry={g} position={[0, H + PLANK_T / 2, -L / 2 + pd / 2 + i * (pd + GAP)]} />
      ))}
      {/* Post pairs, each tied by a cross bearer under the stringers */}
      {postZ.map((z, i) => (
        <group key={i} position={[0, 0, z]}>
          {[-1, 1].map((s, k) => (
            <group key={s} position={[s * postX, 0, 0]}>
              <Part color={tint(wood, (k ? -1 : 1) * 0.02)} geometry={geo.posts[i * 2 + k].body} />
              <Part color={cutColor} geometry={geo.posts[i * 2 + k].cap} />
              {ropes && <Part color={ropeColor} geometry={geo.wrap} position={[0, ropeY + ROPE * 1.1, 0]} />}
              {ropes && <Part color={ropeColor} geometry={geo.wrap} position={[0, ropeY - ROPE * 1.1, 0]} />}
            </group>
          ))}
          <Box a={[2 * postX, 0.08, 0.08]} color={dark} position={[0, H - 0.15, 0]} />
        </group>
      ))}
      {ropes && geo.ropeSegs.map((g, i) => (
        [-1, 1].map((s) => <Part key={`${i}${s}`} color={ropeColor} geometry={g} position={[s * ropeX, 0, 0]} />)
      ))}
    </group>
  )
}
