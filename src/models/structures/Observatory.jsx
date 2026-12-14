/**
 * Observatory: a white round tower on a low platform ringed by a railing, with a recessed
 * door and a short stone stair up to the platform. A rim band carries a white dome split by
 * an open slot, edged with two rails, that runs from low on the front-right over the top. A
 * dark telescope with a blue lens points out of the slot; a dark motor knob sits on the dome's
 * left. Slot, rails and telescope share one azimuth and the dome radius, so they line up.
 * Built from the floating-observatory sheet.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'

export const meta = {
  name: 'Observatory',
  category: 'Structures',
  tags: ['observatory', 'telescope', 'dome', 'tower', 'building', 'floating-observatory'],
  description: 'White domed observatory tower with an open slot, a telescope, a railed platform and stairs.',
  reference: '/references/floating-observatory.png',
  params: {
    wallColor: { type: 'color', default: '#ececee', label: 'Walls and dome' },
    trimColor: { type: 'color', default: '#cfd2d7', label: 'Trim' },
    darkColor: { type: 'color', default: '#41464c', label: 'Telescope' },
    lensColor: { type: 'color', default: '#5d8fc4', label: 'Lens' },
    slotAngle: { type: 'number', min: -180, max: 180, step: 1, default: 35, label: 'Slot direction (°)' },
    tilt: { type: 'number', min: 10, max: 80, step: 1, default: 38, label: 'Telescope tilt (°)' },
    railing: { type: 'boolean', default: true, label: 'Railing' },
  },
}

const P = 0.3 // platform height
const RT = 1.05 // tower radius
const HW = 1.2 // tower wall height above the platform
const BAND = 0.12
const RD = RT * 1.19 // dome radius: the dome is wider than the tower
const RW = RT + 0.7 // platform radius
const SLOT_W = 0.5
const STAIR_AZ = 50 // degrees
const DOOR_AZ = 18
const KNOB_AZ = -72

const rad = THREE.MathUtils.degToRad
/** Unit vector at azimuth az (from +Z towards +X) and elevation el, both in radians. */
const dirAt = (az, el) => new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az))

/** A bar from a to b with hw across and hh along `up`. No end caps. */
function bar(out, a, b, up, hw, hh) {
  const d = new THREE.Vector3().subVectors(b, a).normalize()
  const u = new THREE.Vector3().crossVectors(d, up).normalize().multiplyScalar(hw)
  const v = new THREE.Vector3().crossVectors(u, d).normalize().multiplyScalar(hh)
  const c = (p, su, sv) => p.clone().addScaledVector(u, su).addScaledVector(v, sv)
  const k4 = [[1, 1], [-1, 1], [-1, -1], [1, -1]]
  for (let k = 0; k < 4; k++) {
    const [a1, a2] = k4[k], [b1, b2] = k4[(k + 1) % 4]
    out.push(c(a, a1, a2), c(a, b1, b2), c(b, a1, a2), c(a, b1, b2), c(b, b1, b2), c(b, a1, a2))
  }
}
const mesh = (pts) => { const g = new THREE.BufferGeometry().setFromPoints(pts); g.computeVertexNormals(); return g }

export default function Observatory({
  wallColor = '#ececee', trimColor = '#cfd2d7', darkColor = '#41464c', lensColor = '#5d8fc4',
  slotAngle = 35, tilt = 38, railing = true, ...props
}) {
  const C = new THREE.Vector3(0, P + HW + BAND, 0) // dome centre
  const geo = useGeometry(() => {
    const az = rad(slotAngle)
    const east = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az))
    // Slot: a dark strip on the dome from 12° to 100° elevation, with a rail on each edge.
    const slot = [], rails = []
    const els = Array.from({ length: 11 }, (_, i) => rad(12 + (88 * i) / 10))
    const on = (el, side, lift) => C.clone().addScaledVector(dirAt(az, el), RD + lift).addScaledVector(east, side)
    for (let i = 0; i < els.length - 1; i++) {
      const [e0, e1] = [els[i], els[i + 1]]
      const a = on(e0, -SLOT_W / 2, 0.01), b = on(e0, SLOT_W / 2, 0.01), c = on(e1, -SLOT_W / 2, 0.01), d = on(e1, SLOT_W / 2, 0.01)
      slot.push(a, b, c, b, d, c)
      for (const s of [-1, 1]) bar(rails, on(e0, s * (SLOT_W / 2 + 0.04), 0.03), on(e1, s * (SLOT_W / 2 + 0.04), 0.03), dirAt(az, (e0 + e1) / 2), 0.045, 0.035)
    }
    // Telescope: base on the slot centre line at 52°, pointing out at `tilt`.
    const axis = dirAt(az, rad(tilt))
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis)
    const tubeC = C.clone().addScaledVector(dirAt(az, rad(52)), RD * 0.92).addScaledVector(axis, 0.45)
    const place = (g, along) => g.applyQuaternion(quat).translate(...tubeC.clone().addScaledVector(axis, along).toArray())
    const tube = place(new THREE.CylinderGeometry(0.26, 0.28, 1.1, 10), 0)
    const hood = place(new THREE.CylinderGeometry(0.33, 0.33, 0.18, 10), 0.55)
    const lens = place(new THREE.CircleGeometry(0.25, 10).rotateX(-Math.PI / 2), 0.641)
    const pupil = place(new THREE.CircleGeometry(0.13, 10).rotateX(-Math.PI / 2), 0.643)
    // Motor knob on the dome's left, axis pointing straight out.
    const kAz = rad(KNOB_AZ), kDir = dirAt(kAz, rad(8))
    const knob = new THREE.CylinderGeometry(0.24, 0.24, 0.26, 8)
      .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), kDir))
      .translate(...C.clone().addScaledVector(kDir, RD + 0.08).toArray())

    // Railing: posts round the platform edge, two rails between them, open at the stair.
    const rail = []
    const RR = RW - 0.08, N = 22, gap = rad(13)
    const ok = (a) => Math.abs(Math.atan2(Math.sin(a - rad(STAIR_AZ)), Math.cos(a - rad(STAIR_AZ)))) > gap
    const angles = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2)
    const at = (a, y) => new THREE.Vector3(Math.sin(a) * RR, y, Math.cos(a) * RR)
    const up = new THREE.Vector3(0, 1, 0)
    angles.forEach((a, i) => {
      if (!ok(a)) return
      bar(rail, at(a, P), at(a, P + 0.55), new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), 0.022, 0.022)
      const b = angles[(i + 1) % N]
      if (!ok(b)) return
      for (const y of [P + 0.53, P + 0.28]) bar(rail, at(a, y), at(b, y), up, 0.02, 0.02)
    })
    return {
      tower: new THREE.CylinderGeometry(RT, RT, HW, 20).translate(0, P + HW / 2, 0),
      band: new THREE.CylinderGeometry(RD + 0.03, RD + 0.03, BAND, 20).translate(0, P + HW + BAND / 2, 0),
      dome: new THREE.SphereGeometry(RD, 20, 7, 0, Math.PI * 2, 0, Math.PI / 2).translate(C.x, C.y, C.z),
      platform: new THREE.CylinderGeometry(RW, RW, P, 24).translate(0, P / 2, 0),
      slot: mesh(slot), rails: mesh(rails), rail: mesh(rail), tube, hood, lens, pupil, knob,
    }
  }, [slotAngle, tilt])

  const door = rad(DOOR_AZ)
  return (
    <group {...props}>
      <Part color={trimColor} geometry={geo.platform} />
      <Part color={wallColor} geometry={geo.tower} />
      <Part color={trimColor} geometry={geo.band} />
      <Part color={wallColor} geometry={geo.dome} />
      <Part color={darkColor} geometry={geo.slot} material={{ side: THREE.DoubleSide }} />
      <Part color={trimColor} geometry={geo.rails} />
      <Part color={darkColor} geometry={geo.tube} />
      <Part color={darkColor} geometry={geo.hood} />
      <Part color={lensColor} geometry={geo.lens} material={{ emissive: lensColor, emissiveIntensity: 0.15 }} />
      <Part color={darkColor} geometry={geo.pupil} />
      <Part color={darkColor} geometry={geo.knob} />
      {/* Door: white frame with a recessed grey panel, set into the tower wall. */}
      <group rotation={[0, door, 0]}>
        <Part color={wallColor} position={[0, P + 0.5, RT - 0.02]}><boxGeometry args={[0.72, 1.0, 0.2]} /></Part>
        <Part color={trimColor} position={[0, P + 0.44, RT + 0.0]}><boxGeometry args={[0.5, 0.86, 0.18]} /></Part>
      </group>
      {/* Stairs: three blocks stepping down from the platform edge, flat on the ground. */}
      <group rotation={[0, rad(STAIR_AZ), 0]}>
        {[0, 1, 2].map((k) => {
          const h = (P * (3 - k)) / 4
          return (
            <Part key={k} color={trimColor} position={[0, h / 2, RW - 0.05 + 0.11 + k * 0.22]}>
              <boxGeometry args={[0.7, h, 0.22 + (k === 0 ? 0.1 : 0)]} />
            </Part>
          )
        })}
      </group>
      {railing && <Part color={wallColor} geometry={geo.rail} />}
    </group>
  )
}
