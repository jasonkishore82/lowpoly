/**
 * Bread Loaves on a Board: a wooden bread board with a handle, holding a round loaf with a
 * cross cut, a long loaf with diagonal slashes and a thin baguette. Loaves are hulls of
 * jittered points on flat-bottomed ellipsoids; each score mark is laid exactly on the crust
 * by casting a ray to the hull (`hullRay`). The board is built with `board()` from the wood
 * helpers.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull, hullRay } from '@/lib/rock'
import { board } from '@/lib/wood'

export const meta = {
  name: 'Bread Loaves',
  category: 'Props',
  tags: ['bread', 'loaf', 'baguette', 'bakery', 'food', 'kitchen', 'market', 'asset-ideas'],
  description: 'Round loaf, long loaf and baguette with light score marks, on a wooden bread board.',
  reference: null,
  params: {
    crustColor: { type: 'color', default: '#c98a3e', label: 'Crust' },
    scoreColor: { type: 'color', default: '#ecc788', label: 'Score marks' },
    boardColor: { type: 'color', default: '#a8784e', label: 'Board' },
    loaves: { type: 'int', min: 1, max: 3, default: 3, label: 'Loaves' },
    board: { type: 'boolean', default: true, label: 'Board' },
    seed: { type: 'seed', default: 2, label: 'Seed' },
  },
}

const BT = 0.035 // board thickness

/** A loaf hull, length along X, sitting on y = 0, plus its centre and radii. */
function loaf(rand, [rx, ry, rz], at, yaw) {
  const c = [0, ry * 0.25, 0]
  const pts = blobPoints(rand, c, [rx, ry, rz], 22, 0.06)
  const m = new THREE.Matrix4().makeRotationY(yaw).setPosition(...at)
  return { g: hull(pts.map((p) => p.applyMatrix4(m))), centre: new THREE.Vector3(...c).applyMatrix4(m), m }
}

/** Score marks: short thin boxes laid on the crust along local-X positions `xs`, turned by `ang`. */
function scores(l, xs, len, ang) {
  const out = []
  for (const x of xs) {
    const dir = new THREE.Vector3(x, 1, 0).transformDirection(l.m).normalize()
    const hit = hullRay(l.g, l.centre, dir)
    if (!hit) continue
    const g = new THREE.BoxGeometry(len, 0.006, len * 0.16)
    const tangent = new THREE.Vector3(Math.cos(ang), 0, Math.sin(ang)).transformDirection(l.m)
    const side = new THREE.Vector3().crossVectors(hit.normal, tangent).normalize()
    tangent.crossVectors(side, hit.normal)
    g.applyMatrix4(new THREE.Matrix4().makeBasis(tangent, hit.normal, side))
    g.translate(hit.point.x, hit.point.y, hit.point.z)
    out.push(g)
  }
  return out
}

export default function BreadLoaves({
  crustColor = '#c98a3e', scoreColor = '#ecc788', boardColor = '#a8784e', loaves = 3, board: boardOn = true, seed = 2,
  ...props
}) {
  const y0 = boardOn ? BT : 0
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const list = [], marks = []
    // Round loaf with a cross cut.
    const round = loaf(rand, [0.12, 0.085, 0.12], [-0.13, y0, -0.02], 0.3)
    list.push(round.g)
    marks.push(...scores(round, [0], 0.13, 0), ...scores(round, [0], 0.13, Math.PI / 2))
    if (loaves > 1) {
      const long = loaf(rand, [0.17, 0.07, 0.085], [0.12, y0, -0.05], -0.25)
      list.push(long.g)
      marks.push(...scores(long, [-0.6, -0.2, 0.2, 0.6], 0.09, 0.7))
    }
    if (loaves > 2) {
      const bag = loaf(rand, [0.24, 0.035, 0.04], [0.04, y0, 0.15], 0.1)
      list.push(bag.g)
      marks.push(...scores(bag, [-0.7, -0.35, 0, 0.35, 0.7], 0.06, 0.6))
    }
    const plank = board([0.62, BT, 0.42], { seed, wobble: [0, 0.2, 0.04], segs: 3 }).translate(0, BT / 2, 0)
    const handle = board([0.12, BT, 0.09], { seed: seed + 1, wobble: 0.05, segs: 1 }).translate(0.37, BT / 2, 0)
    return { loaves: merge(list), marks: merge(marks), board: merge([plank, handle]) }
  }, [loaves, y0, seed])

  return (
    <group {...props}>
      {boardOn && <Part color={boardColor} geometry={geo.board} />}
      <Part color={crustColor} geometry={geo.loaves} />
      <Part color={scoreColor} geometry={geo.marks} />
    </group>
  )
}
