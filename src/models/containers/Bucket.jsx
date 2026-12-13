/**
 * Water Bucket: twelve tapered staves that lean outward, two flat metal hoops, a pair of
 * taller "ear" staves and an angular metal bail handle hinged between them. Optional water.
 * Built from the turnaround sheet (front, left, back, top views).
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Water Bucket',
  category: 'Containers',
  tags: ['bucket', 'water', 'wood', 'medieval-market'],
  description: 'Twelve-stave wooden bucket with two hoops, ear staves and an angular bail handle, filled with water.',
  reference: '/references/medieval-market/bucket.png',
  params: {
    woodColor: { type: 'color', default: '#9a6a48', label: 'Wood' },
    metalColor: { type: 'color', default: '#4a4b4f', label: 'Metal' },
    waterColor: { type: 'color', default: '#4fc7c1', label: 'Water' },
    height: { type: 'number', min: 0.35, max: 0.9, step: 0.05, default: 0.55, label: 'Height' },
    water: { type: 'boolean', default: true, label: 'Water' },
    handleUp: { type: 'boolean', default: true, label: 'Handle up' },
    motion: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.5, label: 'Water motion' },
  },
}

const SEG = 12
const EARS = [3, 9] // stave indices at +X / -X (rotation.y = 90° / 270°); the handle spans X
const HOOPS = [0.2, 0.66] // hoop centres as a fraction of height
const HANDLE_SEGS = 6

const _pos = new THREE.Vector3()
const WATER_RINGS = 3

/**
 * Flat disc made of concentric rings (1 + rings*SEG vertices) plus the neighbour list of
 * every vertex, so a wave equation can run on it. Faces up (+Y).
 */
function makeWaterDisc(radius, rings = WATER_RINGS, seg = SEG) {
  const pos = [0, 0, 0]
  for (let k = 1; k <= rings; k++) {
    const r = (radius * k) / rings
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2
      pos.push(Math.cos(a) * r, 0, Math.sin(a) * r)
    }
  }
  const idx = []
  const v = (k, i) => (k === 0 ? 0 : 1 + (k - 1) * seg + ((i + seg) % seg))
  for (let i = 0; i < seg; i++) idx.push(0, v(1, i + 1), v(1, i))
  for (let k = 1; k < rings; k++) {
    for (let i = 0; i < seg; i++) {
      const a = v(k, i), b = v(k, i + 1), c = v(k + 1, i), d = v(k + 1, i + 1)
      idx.push(a, d, c, a, b, d)
    }
  }
  const nb = Array.from({ length: pos.length / 3 }, () => [])
  const link = (a, b) => { nb[a].push(b); nb[b].push(a) }
  for (let i = 0; i < seg; i++) link(0, v(1, i))
  for (let k = 1; k <= rings; k++) {
    for (let i = 0; i < seg; i++) {
      link(v(k, i), v(k, i + 1))
      if (k < rings) link(v(k, i), v(k + 1, i))
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geometry.setIndex(idx)
  geometry.computeVertexNormals()
  return { geometry, nb }
}

/**
 * Water surface simulated as a damped wave equation on the disc mesh (graph Laplacian):
 *   v += (c² · (mean(neighbours) − h) − damping · v) · dt;  h += v · dt
 * The bucket's world-space acceleration enters as a tilting body force, so moving the
 * bucket makes the water pile up against the motion and slosh back on its own. A tiny
 * periodic push at the centre keeps a gentle ripple alive when the bucket is still.
 */
function Water({ disc, color, y, radius, amount }) {
  const ref = useRef()
  const st = useRef(null)
  useFrame(({ clock }, rawDt) => {
    const m = ref.current
    if (!m) return
    const { geometry, nb } = disc
    const pos = geometry.attributes.position
    const n = pos.count
    if (!st.current || st.current.h.length !== n) {
      st.current = { h: new Float32Array(n), v: new Float32Array(n), prev: null, vx: 0, vz: 0 }
    }
    const s = st.current
    const frameDt = Math.min(rawDt || 0.016, 0.05)
    const t = clock.elapsedTime

    // Bucket acceleration in world space (finite differences of its position).
    let ax = 0, az = 0
    m.parent.getWorldPosition(_pos)
    if (s.prev) {
      const vx = (_pos.x - s.prev.x) / frameDt, vz = (_pos.z - s.prev.z) / frameDt
      ax = (vx - s.vx) / frameDt; az = (vz - s.vz) / frameDt
      s.vx = vx; s.vz = vz
    }
    s.prev = s.prev ? s.prev.copy(_pos) : _pos.clone()
    const maxA = 40
    ax = THREE.MathUtils.clamp(ax, -maxA, maxA); az = THREE.MathUtils.clamp(az, -maxA, maxA)

    const { h, v } = s
    const c2 = 90, damping = 1.6, tilt = 0.06 * amount, ambient = radius * 0.9 * amount
    const steps = 2, dt = frameDt / steps
    for (let step = 0; step < steps; step++) {
      for (let i = 0; i < n; i++) {
        const list = nb[i]
        let sum = 0
        for (let j = 0; j < list.length; j++) sum += h[list[j]]
        const lap = sum / list.length - h[i]
        // Body force: effective gravity tilts opposite to acceleration.
        const force = -(ax * pos.getX(i) + az * pos.getZ(i)) * tilt
        v[i] += (c2 * lap - damping * v[i] + force) * dt
      }
      v[0] += Math.sin(t * 2.4) * ambient * dt + Math.sin(t * 5.3) * ambient * 0.3 * dt
      let mean = 0
      for (let i = 0; i < n; i++) { h[i] += v[i] * dt; mean += h[i] }
      mean /= n
      const lim = radius * 0.3
      for (let i = 0; i < n; i++) h[i] = THREE.MathUtils.clamp(h[i] - mean, -lim, lim) // volume stays constant
    }
    for (let i = 0; i < n; i++) pos.setY(i, h[i])
    pos.needsUpdate = true
  })
  return <Part ref={ref} color={color} geometry={disc.geometry} position={[0, y, 0]} material={{ side: THREE.DoubleSide }} />
}

export default function Bucket({
  woodColor = '#9a6a48',
  metalColor = '#4a4b4f',
  waterColor = '#4fc7c1',
  height = 0.55,
  water = true,
  handleUp = true,
  motion = 0.5,
  ...props
}) {
  const H = height
  const rTop = H * 0.56, rBot = H * 0.42
  const tilt = Math.atan2(rTop - rBot, H) // outward lean of every stave
  const rAt = (f) => rBot + (rTop - rBot) * f
  const earTop = H * 1.3 // height of the ear staves
  const pivotY = H * 1.18 // where the handle passes through the ears
  const pivotX = rAt(pivotY / H) // ear centre line at pivot height

  const geo = useGeometry(() => {
    const t = H * 0.06 // stave thickness
    // Width from the rim chord with a little overlap, so flat planks on a cone leave no
    // see-through wedge between them at any height.
    const w = 2 * rTop * Math.sin(Math.PI / SEG) * 1.08
    const len = H / Math.cos(tilt)
    const stave = new THREE.BoxGeometry(w, len, t)
    // Ear: a wider plank with a pointed (house-shaped) top, extruded to stave thickness.
    const ew = w * 1.5, el = earTop / Math.cos(tilt), peak = ew * 0.35
    const earShape = new THREE.Shape()
    earShape.moveTo(-ew / 2, -el / 2); earShape.lineTo(ew / 2, -el / 2); earShape.lineTo(ew / 2, el / 2 - peak)
    earShape.lineTo(0, el / 2); earShape.lineTo(-ew / 2, el / 2 - peak); earShape.closePath()
    const ear = new THREE.ExtrudeGeometry(earShape, { depth: t, bevelEnabled: false })
    ear.translate(0, 0, -t / 2)
    const hoops = HOOPS.map((f) => {
      const hh = H * 0.07
      return new THREE.CylinderGeometry(rAt(f + 0.035) * 1.03, rAt(f - 0.035) * 1.03, hh, SEG, 1, true)
    })
    const bottom = new THREE.CircleGeometry(rBot * 0.97, SEG).rotateX(-Math.PI / 2)
    const waterDisc = makeWaterDisc(rAt(0.86) * 0.95)

    // Handle: an angular arch in the XY plane, drawn as a thin strip and extruded in Z.
    const span = pivotX, rise = pivotX * 0.9, thick = H * 0.035, drop = H * 0.05
    const arc = (r, i) => {
      const a = Math.PI - (i / HANDLE_SEGS) * Math.PI
      return new THREE.Vector2(Math.cos(a) * (span + r), Math.sin(a) * (rise + r))
    }
    const shape = new THREE.Shape()
    shape.moveTo(-span - thick / 2, -drop)
    shape.lineTo(-span - thick / 2, 0)
    for (let i = 0; i <= HANDLE_SEGS; i++) shape.lineTo(arc(thick / 2, i).x, arc(thick / 2, i).y)
    shape.lineTo(span + thick / 2, -drop)
    shape.lineTo(span - thick / 2, -drop)
    shape.lineTo(span - thick / 2, 0)
    for (let i = HANDLE_SEGS; i >= 0; i--) shape.lineTo(arc(-thick / 2, i).x, arc(-thick / 2, i).y)
    shape.lineTo(-span + thick / 2, 0)
    shape.lineTo(-span + thick / 2, -drop)
    shape.closePath()
    const handle = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false })
    handle.translate(0, 0, -thick / 2)

    return { stave, ear, hoops, bottom, water: waterDisc, handle }
  }, [H, rTop, rBot, tilt, earTop, pivotX])

  const ds = { side: THREE.DoubleSide }

  return (
    <group {...props}>
      {Array.from({ length: SEG }, (_, i) => {
        const isEar = EARS.includes(i)
        const g = isEar ? geo.ear : geo.stave
        const len = (isEar ? earTop : H) / Math.cos(tilt)
        // Alternate rim heights a touch so the staves read as separate planks.
        const dy = isEar ? 0 : (i % 2 ? -1 : 1) * H * 0.012
        return (
          <group key={i} rotation={[0, (i / SEG) * Math.PI * 2, 0]}>
            <Part color={woodColor} geometry={g}
              position={[0, (len * Math.cos(tilt)) / 2 + dy, rAt(0.5) + (isEar ? (rAt(earTop / H / 2) - rAt(0.5)) : 0)]}
              rotation={[tilt, 0, 0]} />
          </group>
        )
      })}
      {geo.hoops.map((g, i) => (
        <Part key={i} color={metalColor} geometry={g} position={[0, HOOPS[i] * H, 0]} material={ds} />
      ))}
      <Part color={woodColor} geometry={geo.bottom} position={[0, H * 0.02, 0]} material={ds} />
      {water && <Water disc={geo.water} color={waterColor} y={H * 0.86} radius={rAt(0.86)} amount={motion} />}
      <group position={[0, pivotY, 0]} rotation={[handleUp ? 0 : Math.PI / 2 - 0.25, 0, 0]}>
        <Part color={metalColor} geometry={geo.handle} />
      </group>
    </group>
  )
}
