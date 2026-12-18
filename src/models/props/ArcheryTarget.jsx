/**
 * Target (archery): a straw boss drum with a painted face of rings, leaning back on an easel
 * of two splayed front legs and a rear prop, resting on a crossbar, with a few arrows stuck
 * in it. The straw is Hay Bale's colour and jitter.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { jitter, merge, range, seeded, useGeometry } from '@/lib/geometry'
import { limb, trisGeometry } from '@/lib/rock'
import { Beam, footOn } from '@/lib/parts'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Target (archery)',
  category: 'Props',
  tags: ['target', 'archery', 'arrows', 'straw', 'training', 'easel', 'asset-ideas'],
  description: 'Straw archery target with painted rings on a wooden easel, arrows stuck in it.',
  reference: null,
  params: {
    strawColor: { type: 'color', default: '#e3d290', label: 'Straw' },
    faceColor: { type: 'color', default: '#efe6cf', label: 'Face' },
    ringColor: { type: 'color', default: '#c23b3b', label: 'Rings' },
    goldColor: { type: 'color', default: '#e8b83a', label: 'Bullseye' },
    woodColor: { type: 'color', default: '#8a5a3c', label: 'Easel' },
    size: { type: 'number', min: 0.5, max: 1.4, step: 0.05, default: 0.8, label: 'Diameter' },
    arrows: { type: 'int', min: 0, max: 5, default: 3, label: 'Arrows' },
    seed: { type: 'seed', default: 7, label: 'Seed' },
  },
}

const TILT = 0.25 // boss leans back
const RINGS = [[0.9, 'face'], [0.72, 'ring'], [0.52, 'face'], [0.33, 'ring'], [0.15, 'gold']]

export default function ArcheryTarget({
  strawColor = '#e3d290', faceColor = '#efe6cf', ringColor = '#c23b3b', goldColor = '#e8b83a', woodColor = '#8a5a3c',
  size = 0.8, arrows = 3, seed = 7, ...props
}) {
  const R = size / 2, D = R * 0.3
  const legA = [R * 0.09, R * 0.09]
  // Boss frame: centre C, facing n (tilted up), plane axes right (X) and up'.
  const n = new THREE.Vector3(0, Math.sin(TILT), Math.cos(TILT))
  const up = new THREE.Vector3(0, Math.cos(TILT), -Math.sin(TILT))
  const C = new THREE.Vector3(0, R + R * 0.55, 0)
  const inPlane = (u, v, w = 0) => C.clone().add(new THREE.Vector3(u, 0, 0)).addScaledVector(up, v).addScaledVector(n, w)
  const behind = -(D / 2 + legA[0] / 2) // legs run just behind the back face
  // Front legs: from high behind the boss down to the ground, splaying out.
  const vFoot = (-C.y - behind * n.y) / up.y
  const legs = [-1, 1].map((s) => {
    const top = inPlane(s * R * 0.45, R * 0.95, behind).toArray()
    return { top, foot: footOn(top, inPlane(s * R * 0.85, vFoot, behind).toArray(), legA) }
  })
  const along = (l, y) => { const f = (y - l.foot[1]) / (l.top[1] - l.foot[1]); return l.foot.map((v, k) => v + (l.top[k] - v) * f) }
  const barY = inPlane(0, -R - R * 0.05, behind).y
  const rearTop = inPlane(0, R * 0.95, behind - legA[0]).toArray()

  const geo = useGeometry(() => {
    const boss = jitter(new THREE.CylinderGeometry(R, R, D, 14, 1).rotateX(Math.PI / 2), R * 0.02, seed, [1, 1, 0.3])
    const discs = RINGS.map(([f], i) => new THREE.CircleGeometry(R * f, 14).translate(0, 0, D / 2 + 0.002 * (i + 1)))
    const rand = seeded(seed)
    const list = Array.from({ length: arrows }, () => {
      const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * R * 0.75
      return { u: Math.cos(a) * r, v: Math.sin(a) * r, yaw: range(rand, -0.2, 0.2), pitch: range(rand, -0.15, 0.1) }
    })
    // Arrow along +Z from the buried tip at z = -0.06: shaft, then two crossed fletchings.
    const s = []
    limb(s, new THREE.Vector3(0, 0, -0.06), new THREE.Vector3(0, 0, 0.5), 0.007, 0.007, { sides: 4, capStart: true })
    const fl = merge([0, Math.PI / 2].map((rz) => new THREE.BoxGeometry(0.05, 0.002, 0.1).rotateZ(rz).translate(0, 0, 0.44)))
    return { boss, discs, list, shaft: trisGeometry(s), fl }
  }, [R, D, arrows, seed])

  const ringCol = { face: faceColor, ring: ringColor, gold: goldColor }
  return (
    <group {...props}>
      <group position={C.toArray()} rotation={[-TILT, 0, 0]}>
        <Part color={strawColor} geometry={geo.boss} />
        {geo.discs.map((g, i) => <Part key={i} color={ringCol[RINGS[i][1]]} geometry={g} />)}
        {geo.list.map((a, i) => (
          <group key={i} position={[a.u, a.v, D / 2]} rotation={[a.pitch, a.yaw, 0]}>
            <Part color="#b08055" geometry={geo.shaft} />
            <Part color={i % 2 ? '#f2f2f2' : ringColor} geometry={geo.fl} />
          </group>
        ))}
      </group>
      {legs.map((l, i) => <Beam key={i} from={l.foot} to={l.top} a={legA} color={tint(woodColor, i * 0.03)} />)}
      <Beam from={footOn(rearTop, [0, 0, C.z - R * 1.1], legA)} to={rearTop} a={legA} color={tint(woodColor, -0.04)} />
      {/* Crossbar the boss rests on, joining the front legs just under it. */}
      <Beam from={along(legs[0], barY)} to={along(legs[1], barY)} a={[R * 0.08, R * 0.08]} color={tint(woodColor, -0.08)} />
    </group>
  )
}
