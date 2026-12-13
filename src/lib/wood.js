import * as THREE from 'three'
import { jitter, seeded } from './geometry'

/**
 * Hand-hewn board: a box of size [x, y, z] whose long edges wander a little, split into
 * `segs` sections along its longest side. The long axis is never jittered, so end faces stay
 * flat (legs stand flat on y = 0, planks butt cleanly). `wobble` is a fraction of each short
 * side.
 */
export function board([x, y, z], { seed = 1, wobble = 0.1, segs = 3 } = {}) {
  const dims = [x, y, z]
  const long = dims.indexOf(Math.max(...dims))
  const s = [1, 1, 1]
  s[long] = segs
  const g = new THREE.BoxGeometry(x, y, z, ...s)
  return jitter(g, 1, seed, dims.map((d, i) => (i === long ? 0 : d * wobble)))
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
