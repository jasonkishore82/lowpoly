/**
 * Mooring Post: a twelve-sided wooden post cut off on a slant (high at the back), with a
 * lighter heartwood disc and a split on its top, and a band of thick rope wraps. On the back
 * the wraps cross over each other, as in the turnaround. Built from its 8-view turnaround.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Mooring Post',
  category: 'Props',
  tags: ['post', 'bollard', 'rope', 'dock', 'countryside'],
  description: 'Twelve-sided post with a slanted cut top, wrapped in a band of thick rope.',
  reference: '/references/countryside/mooring-post.png',
  params: {
    woodColor: { type: 'color', default: '#9a5a3a', label: 'Wood' },
    ropeColor: { type: 'color', default: '#e2d3a2', label: 'Rope' },
    height: { type: 'number', min: 0.4, max: 2, step: 0.05, default: 0.8, label: 'Height' },
    slant: { type: 'number', min: 0, max: 0.3, step: 0.01, default: 0.12, label: 'Top slant' },
    wraps: { type: 'int', min: 0, max: 6, default: 4, label: 'Rope wraps' },
  },
}

const SEG = 12
const R = 0.16 // post radius
const ROPE = 0.027 // rope tube radius
const PITCH = 0.052 // vertical spacing of the wraps

/** Lower the top ring so the cut face is a plane: front (+Z) low, back high. */
function slantTop(geo, top, drop) {
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) > top - 1e-4) p.setY(i, top - (drop * (1 + p.getZ(i) / R)) / 2)
  }
  p.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

/** A closed rope loop round the post; on the back half it drifts up or down by `cross`. */
function wrap(y, cross) {
  const pts = []
  const n = 12
  const r = R + ROPE * 0.75
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.2
    const back = Math.max(0, -Math.sin(a)) // 0 at the front, 1 straight behind
    pts.push(new THREE.Vector3(Math.cos(a) * r, y + cross * back * back, Math.sin(a) * r))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), n, ROPE, 5, true)
}

export default function MooringPost({
  woodColor = '#9a5a3a', ropeColor = '#e2d3a2', height = 0.8, slant = 0.12, wraps = 4, ...props
}) {
  const H = height
  const n = Math.max(0, Math.round(wraps))

  const geo = useGeometry(() => {
    const post = slantTop(new THREE.CylinderGeometry(R, R * 1.02, H, SEG, 1).translate(0, H / 2, 0), H, slant)
    // Heartwood disc lying on the cut face, a hair above it.
    const tilt = Math.atan2(slant, 2 * R)
    const disc = (r, lift) => new THREE.CircleGeometry(r, SEG).rotateX(-Math.PI / 2).rotateX(tilt)
      .translate(0, H - slant / 2 + lift, 0)
    const face = disc(R * 0.97, 0.002)
    const heart = disc(R * 0.64, 0.004)
    // Split: a dark wedge cut into the rim on the front right.
    const a = Math.PI / 2 - 0.55
    const ex = Math.cos(a), ez = Math.sin(a)
    const yTop = H - (slant * (1 + (ez * R) / R)) / 2
    const split = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(ex * (R + 0.002), yTop + 0.002, ez * (R + 0.002)),
      new THREE.Vector3(ex * (R + 0.002) - ez * 0.018, yTop + 0.002, ez * (R + 0.002) + ex * 0.018),
      new THREE.Vector3(ex * (R + 0.003), yTop - 0.11, ez * (R + 0.003)),
      new THREE.Vector3(ex * (R + 0.002), yTop + 0.003, ez * (R + 0.002)),
      new THREE.Vector3(ex * R * 0.72, yTop + 0.003 + slant * 0.06, ez * R * 0.72),
      new THREE.Vector3(ex * (R + 0.002) - ez * 0.018, yTop + 0.003, ez * (R + 0.002) + ex * 0.018),
    ])
    split.computeVertexNormals()
    // Wraps centred at 45% of the height; pairs cross on the back.
    const mid = H * 0.47
    const ropes = Array.from({ length: n }, (_, i) => {
      const y = mid + (i - (n - 1) / 2) * PITCH
      const pair = i % 2 === 0 ? 1 : -1
      return wrap(y, i === n - 1 && n % 2 ? 0 : -pair * PITCH * 0.9)
    })
    return { post, face, heart, split, ropes }
  }, [H, slant, n])

  return (
    <group {...props}>
      <Part color={woodColor} geometry={geo.post} />
      <Part color={tint(woodColor, 0.09)} geometry={geo.face} />
      <Part color={tint(woodColor, 0.04)} geometry={geo.heart} />
      <Part color={tint(woodColor, -0.14)} geometry={geo.split} material={{ side: THREE.DoubleSide }} />
      {geo.ropes.map((g, i) => <Part key={i} color={ropeColor} geometry={g} />)}
    </group>
  )
}

