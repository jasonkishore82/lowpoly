/**
 * Outhouse: a narrow plank privy on four corner posts, walls of upright boards, a single-pitch
 * roof of planks (Plank-Roof Stall's jittered planks) sloping to the back, and a braced door
 * with a crescent moon cut into it, hinged on the left so it can stand ajar.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import { Beam } from '@/lib/parts'
import { board, tint, tints } from '@/lib/wood'

export const meta = {
  name: 'Outhouse',
  category: 'Structures',
  tags: ['outhouse', 'privy', 'toilet', 'shed', 'farm', 'moon', 'wood', 'asset-ideas'],
  description: 'Narrow plank privy with a sloping plank roof and a crescent moon cut in its door.',
  reference: null,
  params: {
    woodColor: { type: 'color', default: '#9a6a44', label: 'Walls' },
    roofColor: { type: 'color', default: '#7a4e30', label: 'Roof' },
    doorColor: { type: 'color', default: '#a8784e', label: 'Door' },
    height: { type: 'number', min: 1.6, max: 2.6, step: 0.05, default: 2, label: 'Height' },
    open: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.15, label: 'Door open' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const W = 0.95, D = 0.95, POST = 0.08, BT = 0.03, BW = 0.16

/** Crescent: an outer arc and an inner arc offset to one side, as a flat shape. */
function crescent(r) {
  const s = new THREE.Shape()
  const n = 10
  for (let k = 0; k <= n; k++) {
    const a = 0.75 + (k / n) * (Math.PI * 2 - 1.5)
    s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r)
  }
  for (let k = n; k >= 0; k--) {
    const a = 1.05 + (k / n) * (Math.PI * 2 - 2.1)
    s.lineTo(r * 0.38 + Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78)
  }
  return new THREE.ShapeGeometry(s)
}

export default function Outhouse({
  woodColor = '#9a6a44', roofColor = '#7a4e30', doorColor = '#a8784e', height = 2, open = 0.15, seed = 3, ...props
}) {
  const Hf = height, Hb = height - 0.22 // front and back wall heights: the roof slopes back
  const dw = W - 2 * POST - 0.02, dh = Hf - 0.25
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const hAt = (z) => Hb + ((z + D / 2) / D) * (Hf - Hb) // wall top at depth z
    const boards = []
    // Side walls (boards run up to the sloping top) and the back wall.
    for (const s of [-1, 1]) {
      const n = Math.round((D - 2 * POST) / BW)
      for (let i = 0; i < n; i++) {
        const z = -D / 2 + POST + ((i + 0.5) / n) * (D - 2 * POST), h = hAt(z) - 0.02
        boards.push(board([BT, h, (D - 2 * POST) / n - 0.006], { seed: seed * 7 + i + (s > 0 ? 50 : 0), wobble: [0.05, 0, 0.04] })
          .translate(s * (W / 2 - BT / 2), h / 2, z))
      }
    }
    const nb = Math.round((W - 2 * POST) / BW)
    for (let i = 0; i < nb; i++) {
      const x = -W / 2 + POST + ((i + 0.5) / nb) * (W - 2 * POST)
      boards.push(board([(W - 2 * POST) / nb - 0.006, Hb - 0.02, BT], { seed: seed * 11 + i, wobble: [0.04, 0, 0.05] }).translate(x, (Hb - 0.02) / 2, -D / 2 + BT / 2))
    }
    // Front: a header board over the door.
    boards.push(board([W - 2 * POST, 0.2, BT], { seed: seed + 90, wobble: 0.04 }).translate(0, Hf - 0.12, D / 2 - BT / 2))
    const posts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => {
      const h = hAt(sz * (D / 2 - POST / 2))
      return jitter(new THREE.BoxGeometry(POST, h, POST, 1, 2, 1), 0.008, seed + sx * 3 + sz, [1, 0, 1]).translate(sx * (W / 2 - POST / 2), h / 2, sz * (D / 2 - POST / 2))
    })
    // Door: upright boards, two ledges and a brace on the inside, the moon near the top.
    const n = 4
    const door = Array.from({ length: n }, (_, i) => board([dw / n - 0.005, dh, BT], { seed: seed * 13 + i, wobble: [0.04, 0, 0.05] })
      .translate(((i + 0.5) / n) * dw, 0.04 + dh / 2, 0))
    const roof = Array.from({ length: 5 }, (_, i) => ({
      g: jitter(new THREE.BoxGeometry((W + 0.24) / 5 - 0.01, 0.04, D + 0.3, 1, 1, 2), 0.01, seed + 10 + i, [1, 0.3, 0]),
      x: -(W + 0.24) / 2 + ((i + 0.5) / 5) * (W + 0.24), dy: range(rand, 0, 0.012),
    }))
    return { boards, posts, door, roof, moon: crescent(0.07) }
  }, [Hf, Hb, dw, dh, seed])

  const sh = tints(40, seed)
  const pitch = Math.atan2(Hf - Hb, D)
  return (
    <group {...props}>
      {geo.posts.map((g, i) => <Part key={i} color={tint(woodColor, -0.08)} geometry={g} />)}
      {geo.boards.map((g, i) => <Part key={i} color={tint(woodColor, sh[i % 40])} geometry={g} />)}
      {/* Roof planks run front to back, laid on the sloping wall tops. */}
      <group position={[0, (Hf + Hb) / 2 + 0.02, 0]} rotation={[-pitch, 0, 0]}>
        {geo.roof.map((p, i) => <Part key={i} color={tint(roofColor, sh[i] * 1.5)} geometry={p.g} position={[p.x, p.dy, 0]} />)}
      </group>
      <group position={[-dw / 2, 0, D / 2 + BT / 2]} rotation={[0, -open * 1.6, 0]}>
        {geo.door.map((g, i) => <Part key={i} color={tint(doorColor, sh[20 + i])} geometry={g} />)}
        {[0.3, dh - 0.25].map((y, i) => (
          <Part key={i} color={tint(doorColor, -0.08)} position={[dw / 2, y, -BT]}><boxGeometry args={[dw - 0.04, 0.09, 0.025]} /></Part>
        ))}
        <Beam from={[0.08, 0.36, -BT]} to={[dw - 0.08, dh - 0.3, -BT]} a={[0.07, 0.025]} color={tint(doorColor, -0.1)} />
        <Part color="#2a2220" geometry={geo.moon} position={[dw / 2, dh - 0.12, BT / 2 + 0.002]} />
        <Part color="#3d3f44" position={[dw - 0.08, dh / 2, BT / 2 + 0.015]}><boxGeometry args={[0.03, 0.08, 0.03]} /></Part>
      </group>
    </group>
  )
}
