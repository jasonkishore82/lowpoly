import * as THREE from 'three'
import { Part } from './materials'
import { merge, seeded } from './geometry'
import { clampGround } from './rock'

/**
 * Mushrooms, shared by Mushroom Cluster, Giant Toadstool and Tree Stump with Mushrooms.
 *
 * One mushroom is a six-sided tapered stem, a domed cap (an eight-sided lathe) and a gill
 * underside (a second lathe on the same rim ring, so the two meet without a seam), with
 * optional flat spots sitting on the cap facets and an optional skirt round the stem.
 * `mushroomSet(list)` builds many and merges them per colour, so a cluster is four meshes.
 */

const SIDES = 8

/** Cap dome profile as [radius, height] fractions, rim first. */
const DOME = [[1, 0], [0.95, 0.35], [0.72, 0.75], [0.38, 0.97], [0, 1]]

/**
 * One mushroom in model space. `at` is where the stem meets the surface, `lean` tilts it
 * (radians) towards the `yaw` direction. Returns { stem, cap, gills, spots } geometries.
 */
export function mushroom({
  at = [0, 0, 0], capR = 0.1, stemH = 0.15, stemR, dome = 0.6, lean = 0, yaw = 0, spots = 0,
  skirt = false, seed = 1,
}) {
  const rand = seeded(seed)
  const sr = stemR ?? capR * 0.28
  const k = dome * capR // cap height
  const rimY = stemH - k * 0.2 // the cap sits a little down over the stem top
  const stemParts = [new THREE.CylinderGeometry(sr * 0.85, sr, stemH, 6, 1).translate(0, stemH / 2, 0)]
  if (skirt) {
    const sh = stemH * 0.08
    stemParts.push(new THREE.CylinderGeometry(sr * 1.05, sr * 1.7, sh, 6, 1, true).translate(0, stemH * 0.72, 0))
  }
  const capProfile = DOME.map(([r, y]) => new THREE.Vector2(Math.max(r * capR, 1e-4), rimY + y * k))
  capProfile[capProfile.length - 1].x = 0
  const cap = new THREE.LatheGeometry(capProfile, SIDES)
  // Gills: from the rim up and in to the stem, a shallow cone under the cap.
  const gills = new THREE.LatheGeometry([new THREE.Vector2(0, rimY + k * 0.15), new THREE.Vector2(capR, rimY)], SIDES)

  // Spots: small flat five-sided discs lying on the cap facets.
  const spotGeos = []
  const ring = (i, j) => {
    const [r, y] = DOME[i]
    const a = (j / SIDES) * Math.PI * 2
    return new THREE.Vector3(Math.sin(a) * r * capR, rimY + y * k, Math.cos(a) * r * capR)
  }
  for (let s = 0; s < spots; s++) {
    const i = Math.floor(rand() * (DOME.length - 1)) // profile band
    const j = Math.floor(rand() * SIDES) // facet round the cap
    const u = 0.25 + rand() * 0.5, v = 0.25 + rand() * 0.5
    const p00 = ring(i, j), p01 = ring(i, j + 1), p10 = ring(i + 1, j), p11 = ring(i + 1, j + 1)
    const p = p00.clone().lerp(p01, u).lerp(p10.clone().lerp(p11, u), v)
    const n = new THREE.Vector3().subVectors(p01, p00).cross(new THREE.Vector3().subVectors(p10, p00)).normalize()
    if (n.y < 0) n.negate()
    const size = capR * (0.09 + rand() * 0.06)
    const g = new THREE.ConeGeometry(size, size * 0.22, 5, 1, true) // open base, sunk into the cap
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n))
    g.translate(p.x, p.y, p.z)
    spotGeos.push(g)
  }

  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...at),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)).multiply(
      new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, 0, 0)),
    ),
    new THREE.Vector3(1, 1, 1),
  )
  const stem = clampGround(merge(stemParts).applyMatrix4(m))
  return {
    stem,
    cap: cap.applyMatrix4(m),
    gills: gills.applyMatrix4(m),
    spots: merge(spotGeos).applyMatrix4(m),
  }
}

/** Many mushrooms (a list of `mushroom()` options) merged into one geometry per colour. */
export function mushroomSet(list) {
  const parts = list.map((o) => mushroom(o))
  const out = {}
  for (const key of ['stem', 'cap', 'gills', 'spots']) out[key] = merge(parts.map((p) => p[key]))
  return out
}

/** Renders a `mushroomSet()` result. */
export function Mushrooms({ geo, capColor, stemColor, gillColor, spotColor }) {
  return (
    <>
      <Part color={stemColor} geometry={geo.stem} />
      <Part color={capColor} geometry={geo.cap} />
      <Part color={gillColor} geometry={geo.gills} material={{ side: THREE.DoubleSide }} />
      <Part color={spotColor} geometry={geo.spots} />
    </>
  )
}
