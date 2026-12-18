/**
 * Anchor: an iron ship's anchor (ring, stock bar, shank, curved arms ending in arrowhead
 * flukes), stylised flat in one plane. Stands crown-down in a sand mound, or lies on the
 * ground; a chain of alternating links trails from the ring.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, restOnGround, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull, limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Anchor',
  category: 'Props',
  tags: ['anchor', 'ship', 'harbour', 'pirate', 'iron', 'chain', 'sand', 'asset-ideas'],
  description: 'Iron ship\'s anchor with a ring and stock, set in a sand mound with its chain trailing.',
  reference: null,
  params: {
    metalColor: { type: 'color', default: '#55585b', label: 'Iron' },
    sandColor: { type: 'color', default: '#e2cf9a', label: 'Sand' },
    size: { type: 'number', min: 0.5, max: 1.6, step: 0.05, default: 0.9, label: 'Height' },
    pose: { type: 'select', options: ['sand mound', 'lying'], default: 'sand mound', label: 'Pose' },
    chain: { type: 'int', min: 0, max: 14, default: 8, label: 'Chain links' },
    seed: { type: 'seed', default: 6, label: 'Seed' },
  },
}

/** The anchor in the XY plane, crown at the origin, ring at the top. One merged geometry. */
function anchorGeometry(S) {
  const t = []
  const V = (x, y) => new THREE.Vector3(x * S, y * S, 0)
  const r = 0.035 * S
  limb(t, V(0, 0.02), V(0, 0.88), r, r * 0.9, { sides: 6, capStart: true })
  // Arms: arcs from the crown out and up to the flukes.
  const C = [0, 0.36], AR = 0.33
  const flukes = []
  for (const sx of [-1, 1]) {
    const pts = []
    for (let k = 0; k <= 4; k++) {
      const a = -Math.PI / 2 + sx * (k / 4) * 1.15
      pts.push(V(C[0] + Math.cos(a) * AR, C[1] + Math.sin(a) * AR))
    }
    for (let k = 0; k < 4; k++) limb(t, pts[k], pts[k + 1], r, r * 0.85, { sides: 6 })
    // Fluke: a flat arrowhead pointing along the arm's end tangent.
    const tip = pts[4], tan = pts[4].clone().sub(pts[3]).normalize()
    const side = new THREE.Vector3(-tan.y, tan.x, 0).multiplyScalar(0.07 * S)
    const back = tip.clone().addScaledVector(tan, -0.05 * S), point = tip.clone().addScaledVector(tan, 0.1 * S)
    const s = new THREE.Shape()
    ;[back.clone().add(side), point, back.clone().sub(side), tip.clone().addScaledVector(tan, -0.01 * S)]
      .forEach((p, k) => s[k ? 'lineTo' : 'moveTo'](p.x, p.y))
    flukes.push(new THREE.ExtrudeGeometry(s, { depth: 0.04 * S, bevelEnabled: false }).translate(0, 0, -0.02 * S))
  }
  const stock = new THREE.BoxGeometry(0.5 * S, 0.05 * S, 0.05 * S).translate(0, 0.78 * S, 0)
  const knobs = [-1, 1].map((sx) => new THREE.SphereGeometry(0.04 * S, 6, 4).translate(sx * 0.25 * S, 0.78 * S, 0))
  const ring = new THREE.TorusGeometry(0.07 * S, 0.016 * S, 4, 10).translate(0, 0.95 * S, 0)
  const crown = new THREE.SphereGeometry(0.055 * S, 6, 4).translate(0, 0.04 * S, 0)
  return merge([trisGeometry(t), ...flukes, stock, ...knobs, ring, crown])
}

/** Chain links along a curve, alternating flat and upright. */
function chainGeometry(curve, count, S) {
  const link = new THREE.TorusGeometry(0.035 * S, 0.01 * S, 3, 6).scale(1.4, 1, 1)
  const out = []
  const len = curve.getLength(), step = 0.075 * S
  for (let i = 0; i < count && (i + 0.5) * step < len; i++) {
    const u = ((i + 0.5) * step) / len
    const p = curve.getPointAt(u), tan = curve.getTangentAt(u)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan)
    if (i % 2) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2))
    out.push(link.clone().applyQuaternion(q).translate(p.x, p.y, p.z))
  }
  return out.length ? merge(out) : null
}

export default function Anchor({
  metalColor = '#55585b', sandColor = '#e2cf9a', size = 0.9, pose = 'sand mound', chain = 8, seed = 6, ...props
}) {
  const S = size
  const mound = pose !== 'lying'
  const geo = useGeometry(() => {
    const body = anchorGeometry(S)
    const gy = 0.05 * S // a link lying on the ground has its centre this high
    let ring, path
    if (mound) {
      // Crown sunk in the sand but never below the ground.
      body.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.08, 0.35, 0.05))).translate(0, 0.02 * S, 0)
      ring = new THREE.Vector3(0, 0.95 * S, 0).applyEuler(new THREE.Euler(0.08, 0.35, 0.05)).add(new THREE.Vector3(0, 0.02 * S, 0))
      path = [ring, new THREE.Vector3(ring.x + 0.12 * S, 0.5 * S, ring.z + 0.12 * S), new THREE.Vector3(0.3 * S, gy, 0.3 * S),
        new THREE.Vector3(0.55 * S, gy, 0.3 * S), new THREE.Vector3(0.75 * S, gy, 0.45 * S)]
    } else {
      // Lying: the anchor's plane on the ground, the shank along X.
      const m = new THREE.Matrix4().set(0, 1, 0, -0.45 * S, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1)
      body.applyMatrix4(m)
      restOnGround([body])
      ring = new THREE.Vector3(0.5 * S, gy, 0)
      path = [ring, new THREE.Vector3(0.7 * S, gy, 0.15 * S), new THREE.Vector3(0.8 * S, gy, 0.4 * S), new THREE.Vector3(0.75 * S, gy, 0.7 * S)]
    }
    const links = chain > 0 ? chainGeometry(new THREE.CatmullRomCurve3(path), chain, S) : null
    const sand = mound ? hull(blobPoints(seeded(seed), [0, 0, 0], [0.42 * S, 0.17 * S, 0.36 * S], 36, 0.12)) : null
    return { body, links, sand }
  }, [S, mound, chain, seed])

  const iron = { metalness: 0.45, roughness: 0.55 }
  return (
    <group {...props}>
      <Part color={metalColor} geometry={geo.body} material={iron} />
      {geo.links && <Part color={metalColor} geometry={geo.links} material={iron} />}
      {geo.sand && <Part color={sandColor} geometry={geo.sand} />}
    </group>
  )
}
