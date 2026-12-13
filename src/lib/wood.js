import * as THREE from 'three'
import { jitter, seeded } from './geometry'

/**
 * Hand-hewn board: a box of size [x, y, z] whose long edges wander a little, split into
 * `segs` sections along its longest side. The long axis is never jittered, so end faces stay
 * flat (legs stand flat on y = 0, planks butt cleanly). `wobble` is a fraction of each short
 * side, or [x, y, z] fractions per axis: pass 0 on a side that butts against another board,
 * or the jitter opens a see-through seam between them.
 */
export function board([x, y, z], { seed = 1, wobble = 0.1, segs = 3 } = {}) {
  const dims = [x, y, z]
  const long = dims.indexOf(Math.max(...dims))
  const s = [1, 1, 1]
  s[long] = segs
  const g = new THREE.BoxGeometry(x, y, z, ...s)
  const w = Array.isArray(wobble) ? wobble : [wobble, wobble, wobble]
  return jitter(g, 1, seed, dims.map((d, i) => (i === long ? 0 : d * w[i])))
}

/** A slightly lighter or darker version of a colour, so neighbouring boards read apart. */
export function tint(hex, amount) {
  const c = new THREE.Color(hex)
  c.offsetHSL(0, 0, amount)
  return `#${c.getHexString()}`
}

/** Seeded list of small lightness offsets, one per board. */
export function tints(count, seed, spread = 0.035) {
  const rand = seeded(seed)
  return Array.from({ length: count }, () => (rand() - 0.5) * 2 * spread)
}

/**
 * Round log post standing on y = 0: a `sides`-sided body whose middle ring wanders a little,
 * and a pale chamfered cap (`capH` tall) on top. The bottom ring stays flat on the ground and
 * the top ring stays round, so the cap seats without a seam. Returns { body, cap }.
 */
export function roundPost(r, h, { seed = 1, sides = 8, taper = 1.06, capH = 0.035, wobble = 0.08 } = {}) {
  const bodyH = h - capH
  const body = new THREE.CylinderGeometry(r, r * taper, bodyH, sides, 2, true) // ends hidden: ground below, cap above
  body.translate(0, bodyH / 2, 0)
  const p = body.attributes.position
  const rand = seeded(seed)
  const offs = new Map()
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i)
    if (y < 1e-4 || y > bodyH - 1e-4) continue
    const key = `${p.getX(i).toFixed(4)},${p.getZ(i).toFixed(4)}`
    if (!offs.has(key)) offs.set(key, [1 + (rand() - 0.5) * 2 * wobble, (rand() - 0.5) * bodyH * 0.1])
    const [s, dy] = offs.get(key)
    p.setXYZ(i, p.getX(i) * s, y + dy, p.getZ(i) * s)
  }
  p.needsUpdate = true
  body.computeVertexNormals()
  const cap = new THREE.CylinderGeometry(r * 0.84, r, capH, sides, 1)
  cap.translate(0, h - capH / 2, 0)
  return { body, cap }
}
