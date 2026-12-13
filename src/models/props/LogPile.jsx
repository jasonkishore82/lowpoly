/**
 * Log Pile: round nine-sided logs stacked in a pyramid (four, three, two from the bottom),
 * lying along X, held in by two upright square posts at each end on the front and back.
 * Cut ends are lighter. Built from its 8-view turnaround.
 */
import { Flat, Part } from '@/lib/materials'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Log Pile',
  category: 'Props',
  tags: ['logs', 'pile', 'wood', 'timber', 'medieval-market'],
  description: 'Pyramid of round logs held in place by four upright posts.',
  reference: '/references/medieval-market/log-pile.png',
  params: {
    barkColor: { type: 'color', default: '#8a5a3c', label: 'Bark' },
    cutColor: { type: 'color', default: '#e3a37f', label: 'Cut ends' },
    postColor: { type: 'color', default: '#7d4f33', label: 'Posts' },
    rows: { type: 'int', min: 1, max: 4, default: 3, label: 'Rows' },
    length: { type: 'number', min: 0.8, max: 3, step: 0.05, default: 1.72, label: 'Log length' },
    posts: { type: 'boolean', default: true, label: 'Posts' },
    seed: { type: 'seed', default: 8, label: 'Seed' },
  },
}

const LOG_R = 0.12
const BOTTOM = 4 // logs in the bottom row
const POST = 0.1
const POST_X = 0.4 // post positions as a fraction of the log length either side of centre

export default function LogPile({
  barkColor = '#8a5a3c', cutColor = '#e3a37f', postColor = '#7d4f33',
  rows = 3, length = 1.72, posts = true, seed = 8, ...props
}) {
  const pitch = LOG_R * 2.02
  const rise = pitch * Math.sqrt(3) / 2
  const halfW = (BOTTOM * pitch) / 2
  const postH = LOG_R * 2 + rise * (rows - 1) + 0.12

  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const logs = []
    for (let row = 0; row < rows; row++) {
      const n = BOTTOM - row
      for (let i = 0; i < n; i++) {
        const len = length * range(rand, 0.95, 1.02)
        // Three length segments, jittered across the log only, so each log has a slight bend.
        const g = new THREE.CylinderGeometry(LOG_R, LOG_R, len, 9, 3)
        jitter(g, LOG_R * 0.08, seed * 17 + logs.length, [1, 0, 1])
        g.rotateZ(Math.PI / 2)
        logs.push({ g, x: range(rand, -0.04, 0.04), y: LOG_R + row * rise, z: (i - (n - 1) / 2) * pitch, roll: rand() })
      }
    }
    return { logs, post: new THREE.BoxGeometry(POST, postH, POST) }
  }, [rows, length, seed, postH])

  const px = length * POST_X, pz = halfW + POST / 2
  return (
    <group {...props}>
      {geo.logs.map((l, i) => (
        <mesh key={i} geometry={l.g} position={[l.x, l.y, l.z]} rotation={[l.roll, 0, 0]} castShadow receiveShadow>
          <Flat attach="material-0" color={barkColor} />
          <Flat attach="material-1" color={cutColor} />
          <Flat attach="material-2" color={cutColor} />
        </mesh>
      ))}
      {posts && [[-px, -pz], [-px, pz], [px, -pz], [px, pz]].map(([x, z], i) => (
        <Part key={i} color={postColor} geometry={geo.post} position={[x, postH / 2, z]} />
      ))}
    </group>
  )
}
