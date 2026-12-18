/**
 * Wooden Gate: a gate of upright planks held by two rails and a diagonal brace on the back,
 * hung between two stout Fence posts (pyramid caps) on iron strap hinges. It can swing open,
 * and Fence sections can run off either side; their inner posts hide inside the gate posts.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { Beam } from '@/lib/parts'
import { board, tint, tints } from '@/lib/wood'
import Fence, { fencePost } from '@/models/structures/Fence'

export const meta = {
  name: 'Wooden Gate',
  category: 'Structures',
  tags: ['gate', 'fence', 'farm', 'garden', 'door', 'wood', 'asset-ideas'],
  description: 'Plank gate with a Z-brace between two stout posts, swinging open, with fence wings.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Wood' },
    metalColor: { type: 'color', default: '#3d3f44', label: 'Hinges' },
    width: { type: 'number', min: 0.8, max: 2, step: 0.05, default: 1.2, label: 'Gate width' },
    open: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.3, label: 'Open' },
    wings: { type: 'boolean', default: true, label: 'Fence wings' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

const POST = 0.18, POST_H = 1.35
const GATE_H = 1.0, BOTTOM = 0.08, PW = 0.14, PT = 0.035
const WING = 1.8 // fence wing length

export default function WoodenGate({
  woodColor = '#8a5a3c', metalColor = '#3d3f44', width = 1.2, open = 0.3, wings = true, seed = 6, ...props
}) {
  const gw = width - 0.04 // leaf width, leaving a gap at the latch
  const x0 = -width / 2 // hinge line (inner face of the left post)
  const geo = useGeometry(() => {
    const n = Math.max(3, Math.round(gw / PW))
    const w = gw / n
    return {
      post: fencePost(POST_H, POST),
      planks: Array.from({ length: n }, (_, i) => ({
        g: board([w - 0.006, GATE_H, PT], { seed: seed * 5 + i, wobble: [0.03, 0, 0.05] }),
        x: w * (i + 0.5),
      })),
      rail: board([gw, 0.1, 0.03], { seed: seed + 50, wobble: 0.05 }),
      strap: new THREE.BoxGeometry(0.3, 0.04, 0.008),
    }
  }, [gw, seed])

  const sh = tints(12, seed)
  const ang = -open * 1.7 // swings away from the viewer, about the left post's inner face
  const railY = [BOTTOM + 0.16, BOTTOM + GATE_H - 0.16]
  return (
    <group {...props}>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * (width / 2 + POST / 2), 0, 0]}>
          <Part color={tint(woodColor, -0.05)} geometry={geo.post.post} />
          <Part color={tint(woodColor, -0.08)} geometry={geo.post.cap} />
        </group>
      ))}
      {wings && [-1, 1].map((s) => (
        // Fence wing whose inner post (0.14 wide) sits inside the gate post (0.18 wide).
        <Fence key={s} woodColor={woodColor} length={WING} postHeight={1.1} position={[s * (width / 2 + POST / 2 + WING / 2 - 0.07), 0, 0]} />
      ))}
      <group position={[x0, 0, 0]} rotation={[0, ang, 0]}>
        {geo.planks.map((p, i) => (
          <Part key={i} color={tint(woodColor, sh[i % 12] + 0.03)} geometry={p.g} position={[p.x, BOTTOM + GATE_H / 2, 0]} />
        ))}
        {railY.map((y, i) => (
          <Part key={i} color={tint(woodColor, -0.04)} geometry={geo.rail} position={[gw / 2, y, -PT / 2 - 0.015]} />
        ))}
        <Beam from={[0.07, railY[0] + 0.04, -PT / 2 - 0.015]} to={[gw - 0.07, railY[1] - 0.04, -PT / 2 - 0.015]}
          a={[0.08, 0.03]} color={tint(woodColor, -0.07)} />
        {railY.map((y, i) => (
          <Part key={i} color={metalColor} geometry={geo.strap} position={[0.13, y, PT / 2 + 0.004]} />
        ))}
      </group>
    </group>
  )
}
