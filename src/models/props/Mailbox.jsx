/**
 * Mailbox: a rural tin mailbox (flat sides and a round top, a darker front door with a knob)
 * on a mounting board atop a log post (`roundPost`), with a red flag on a pivot arm at its
 * side that can be up or down.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, useGeometry } from '@/lib/geometry'
import { Beam } from '@/lib/parts'
import { board, roundPost, tint } from '@/lib/wood'

export const meta = {
  name: 'Mailbox',
  category: 'Props',
  tags: ['mailbox', 'post', 'letters', 'farm', 'village', 'flag', 'asset-ideas'],
  description: 'Round-topped tin mailbox on a log post with a red flag that can be raised.',
  reference: null,
  params: {
    boxColor: { type: 'color', default: '#3c6fb0', label: 'Box' },
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Post' },
    flagColor: { type: 'color', default: '#d9534f', label: 'Flag' },
    height: { type: 'number', min: 0.7, max: 1.4, step: 0.05, default: 1, label: 'Height' },
    flagUp: { type: 'boolean', default: true, label: 'Flag up' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

const W = 0.22, WALL = 0.13, LEN = 0.44 // box width, straight side height, length (Z)

/** Mailbox outline in XY: straight sides then a half round top, base at y = 0. */
function outline(inset = 0) {
  const s = new THREE.Shape()
  const r = W / 2 - inset
  s.moveTo(-r, inset)
  s.lineTo(r, inset)
  s.lineTo(r, WALL)
  for (let k = 1; k <= 8; k++) { const a = (k / 8) * Math.PI; s.lineTo(Math.cos(a) * r, WALL + Math.sin(a) * r) }
  s.lineTo(-r, inset)
  return s
}

export default function Mailbox({
  boxColor = '#3c6fb0', woodColor = '#8a5a3c', flagColor = '#d9534f', height = 1, flagUp = true, seed = 3, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const post = roundPost(0.045, H - 0.03, { seed, sides: 7 })
    return {
      post: merge([post.body, post.cap]),
      mount: board([0.17, 0.03, LEN * 0.8], { seed: seed + 1, wobble: 0.04 }),
      box: new THREE.ExtrudeGeometry(outline(), { depth: LEN, bevelEnabled: false }).translate(0, 0, -LEN / 2),
      door: new THREE.ExtrudeGeometry(outline(0.012), { depth: 0.012, bevelEnabled: false }),
      knob: new THREE.SphereGeometry(0.014, 5, 3),
      flag: new THREE.BoxGeometry(0.008, 0.07, 0.1),
    }
  }, [H, seed])

  const boxY = H // the box sits on the mounting board on the post top
  // Flag arm pivots at the box side, near the back; up = arm vertical, down = arm along the box.
  const piv = [W / 2 + 0.008, boxY + 0.07, -LEN * 0.25]
  const tip = flagUp ? [piv[0], piv[1] + 0.2, piv[2]] : [piv[0], piv[1], piv[2] + 0.2]
  return (
    <group {...props}>
      <Part color={woodColor} geometry={geo.post} />
      <Part color={tint(woodColor, -0.05)} geometry={geo.mount} position={[0, H - 0.015, 0]} />
      <group position={[0, boxY, 0]}>
        <Part color={boxColor} geometry={geo.box} />
        <Part color={tint(boxColor, -0.08)} geometry={geo.door} position={[0, 0, LEN / 2]} />
        <Part color="#d9d9d9" geometry={geo.knob} position={[0, WALL + 0.03, LEN / 2 + 0.016]} />
      </group>
      <Beam from={piv} to={tip} a={[0.012, 0.016]} color={flagColor} />
      <Part color={flagColor} geometry={geo.flag}
        position={flagUp ? [tip[0], tip[1] - 0.035, tip[2] + 0.05] : [tip[0], tip[1] + 0.035, tip[2] - 0.05]} />
    </group>
  )
}
