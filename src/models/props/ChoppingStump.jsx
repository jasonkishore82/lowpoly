/**
 * Chopping Stump: a short wide twelve-sided stump with a flat cut top (bark rim, light
 * sapwood ring, slightly darker heart), six roots flaring out over the ground, and a split
 * half-log leaning against its front-right side. Built from its 8-view turnaround.
 */
import { Flat, Part } from '@/lib/materials'
import { jitter, range, seeded, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'
import { clampGround } from '@/lib/rock'

export const meta = {
  name: 'Chopping Stump',
  category: 'Props',
  tags: ['stump', 'chopping', 'wood', 'roots', 'medieval-market'],
  description: 'Wide tree stump with flaring roots, a ringed cut top and a split log leaning on it.',
  reference: '/references/medieval-market/chopping-stump.png',
  params: {
    barkColor: { type: 'color', default: '#8a5a3c', label: 'Bark' },
    cutColor: { type: 'color', default: '#e6a882', label: 'Cut wood' },
    heartColor: { type: 'color', default: '#d9946f', label: 'Heartwood' },
    height: { type: 'number', min: 0.3, max: 0.9, step: 0.05, default: 0.55, label: 'Height' },
    roots: { type: 'int', min: 3, max: 8, default: 6, label: 'Roots' },
    splitLog: { type: 'boolean', default: true, label: 'Split log' },
    seed: { type: 'seed', default: 12, label: 'Seed' },
  },
}

const SEG = 12

/** Root: a wedge that starts tall and wide at the trunk and tapers to a point outward (+X). */
function rootGeometry(len, w0, h0, seedN) {
  const g = new THREE.BoxGeometry(len, 1, 1, 2, 1, 1)
  g.translate(len / 2, 0.5, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    // Clamp: rounding can put the tip a hair past len, and pow() of a negative is NaN.
    const t = Math.min(1, Math.max(0, p.getX(i) / len))
    const top = p.getY(i) > 0.5
    p.setY(i, top ? h0 * Math.pow(1 - t, 1.4) + 0.01 : 0)
    p.setZ(i, p.getZ(i) * w0 * (1 - 0.8 * t))
  }
  g.computeVertexNormals()
  return clampGround(jitter(g, w0 * 0.06, seedN, [1, 0.3, 1])) // jitter must not push the base under y = 0
}

/** Split half-log: a half-round section extruded along its length (caps = group 0). */
function halfLog(r, len) {
  const s = new THREE.Shape()
  const n = 5
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI
    const fn = i === 0 ? 'moveTo' : 'lineTo'
    s[fn](Math.cos(a) * r, Math.sin(a) * r)
  }
  s.closePath()
  const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false })
  g.translate(0, 0, -len / 2)
  return g
}

export default function ChoppingStump({
  barkColor = '#8a5a3c', cutColor = '#e6a882', heartColor = '#d9946f', height = 0.55,
  roots = 6, splitLog = true, seed = 12, ...props
}) {
  const H = height
  const rTop = H * 0.53, rBot = H * 0.6
  // Leaning log: foot on the ground in front-right, top resting against the trunk edge.
  const lean = Math.atan2(rBot + H * 0.32 - (rTop + H * 0.12), H * 1.25)
  const footR = rBot + H * 0.3

  const geo = useGeometry(() => {
    const rand = seeded(seed)
    // Trunk: open twelve-sided wall, the top ring kept round so the cut face fits it.
    const trunk = new THREE.CylinderGeometry(rTop, rBot, H, SEG, 3, true)
    const keep = trunk.attributes.position.array.slice()
    jitter(trunk, H * 0.025, seed, [1, 0.2, 1])
    const p = trunk.attributes.position
    for (let i = 0; i < p.count; i++) if (keep[i * 3 + 1] > H / 2 - 1e-6) p.setXYZ(i, keep[i * 3], keep[i * 3 + 1], keep[i * 3 + 2])
    trunk.computeVertexNormals()
    trunk.translate(0, H / 2, 0)

    const rootList = Array.from({ length: roots }, (_, i) => ({
      a: (i / roots) * Math.PI * 2 + range(rand, -0.25, 0.25),
      g: rootGeometry(H * range(rand, 0.55, 0.75), H * range(rand, 0.28, 0.36), H * range(rand, 0.35, 0.5), seed * 5 + i),
    }))
    // Tilting the log swings one corner of its foot below the ground: lift it by that much.
    const log = halfLog(H * 0.14, H * 1.3)
    const tilt = new THREE.Matrix4().makeRotationZ(lean)
      .multiply(new THREE.Matrix4().makeTranslation(0, H * 0.65, 0))
      .multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.PI / 2, 0, Math.PI)))
    const probe = log.clone().applyMatrix4(tilt)
    probe.computeBoundingBox()
    return {
      trunk, roots: rootList, log, logLift: Math.max(0, -probe.boundingBox.min.y),
      rim: new THREE.CircleGeometry(rTop, SEG).rotateX(-Math.PI / 2),
      sap: new THREE.CircleGeometry(rTop * 0.88, SEG).rotateX(-Math.PI / 2),
      heart: new THREE.CircleGeometry(rTop * 0.62, SEG).rotateX(-Math.PI / 2),
      split: new THREE.BoxGeometry(H * 0.25, 0.004, H * 1.26),
    }
  }, [H, rTop, rBot, roots, seed, lean])

  return (
    <group {...props}>
      <Part color={barkColor} geometry={geo.trunk} material={{ side: THREE.DoubleSide }} />
      {/* Cut top: bark rim, light sapwood, slightly darker heart; each a hair above the last. */}
      <Part color={barkColor} geometry={geo.rim} position={[0, H, 0]} />
      <Part color={cutColor} geometry={geo.sap} position={[0, H + 0.002, 0]} />
      <Part color={heartColor} geometry={geo.heart} position={[0, H + 0.004, 0]} />
      {geo.roots.map((r, i) => (
        <group key={i} rotation={[0, r.a, 0]}>
          <Part color={barkColor} geometry={r.g} position={[rBot * 0.7, 0, 0]} />
        </group>
      ))}
      {splitLog && (
        <group rotation={[0, -Math.PI / 4, 0]}>
          {/* In this frame +X points front-right; the log stands along Y, split face outward. */}
          <group position={[footR, geo.logLift, 0]} rotation={[0, 0, lean]}>
            {/* Stand the extrusion up; bark faces back-right, the split face front-left (visible). */}
            <group position={[0, H * 0.65, 0]} rotation={[Math.PI / 2, 0, Math.PI]}>
              <mesh geometry={geo.log} castShadow receiveShadow>
                <Flat attach="material-0" color={cutColor} />
                <Flat attach="material-1" color={barkColor} />
              </mesh>
              <Part color={cutColor} geometry={geo.split} position={[0, -0.003, 0]} />
            </group>
          </group>
        </group>
      )}
    </group>
  )
}
