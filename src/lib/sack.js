import * as THREE from 'three'
import { jitterRings, loftRings, skin } from './creature'
import { clampGround, trisGeometry } from './rock'

/**
 * Cloth sacks, shared by Sack of Grain, Flour Sacks Stack and Coin Pile (and later the
 * Scarecrow and Training Dummy). A sack is a lofted eight-sided skin over sections that slump
 * at the bottom, bulge, and either pinch into a tied neck with a flared tuft or open into a
 * rolled rim. The rings are jittered (not the end rings, so the base stays flat) for a soft,
 * lumpy look.
 */

// [height, half-width, half-depth] fractions, bottom to top.
const TIED = [[0, 0.42, 0.38], [0.06, 0.5, 0.47], [0.4, 0.53, 0.5], [0.66, 0.46, 0.43], [0.79, 0.22, 0.2], [0.85, 0.1, 0.1], [0.9, 0.13, 0.12], [0.96, 0.2, 0.18], [1, 0.12, 0.11]]
const OPEN = [[0, 0.42, 0.38], [0.06, 0.5, 0.47], [0.4, 0.53, 0.5], [0.7, 0.47, 0.44], [0.86, 0.49, 0.46], [0.93, 0.54, 0.51], [0.96, 0.53, 0.5]]

/**
 * A standing sack w wide, h tall, d deep, base on y = 0. Returns { body, tie, mouth }:
 * `tie` is the rope round a tied neck (null when open); `mouth` is { y, a, b }, the open
 * rim's height and half-sizes, for filling it.
 */
export function sack({ w = 0.5, h = 0.7, d = 0.4, open = false, seed = 1, sq = 0.85 } = {}) {
  const prof = open ? OPEN : TIED
  const sections = prof.map(([y, a, b]) => ({ z: 0, y: y * h, a: a * w, b: b * d, sq }))
  const rings = jitterRings(loftRings(sections, 8), h * 0.02, seed, true)
  const tris = skin(rings, { capStart: true, capEnd: !open, tipStart: 0, tipEnd: 0.4 })
  const body = clampGround(trisGeometry(tris.flatMap((t) => t.v)))
  const tie = open ? null : new THREE.TorusGeometry(w * 0.115, w * 0.03, 3, 8).rotateX(Math.PI / 2).translate(0, h * 0.84, 0)
  const top = prof[prof.length - 1]
  return { body, tie, mouth: { y: top[0] * h, a: top[1] * w, b: top[2] * d } }
}

/**
 * Lay any upright geometry `h` tall on its side, its length along Z and centred on z = 0,
 * then sit it on y = 0. Pass the same `lift` to every part of one sack so they stay
 * together: lay(g, lift, h) with lift from `layLift(body)`.
 */
export function layLift(body) {
  const g = body.clone().rotateX(Math.PI / 2)
  g.computeBoundingBox()
  const lift = -g.boundingBox.min.y
  g.dispose()
  return lift
}
export const lay = (g, lift, h) => g.rotateX(Math.PI / 2).translate(0, lift, -h / 2)
