/**
 * Cactus Cluster (prickly pear): flat oval pads growing out of each other's top edges, two
 * or three standing on the ground and the rest branching up and out, with small pink fruits
 * on the topmost pads. Each pad is a convex hull of jittered points on a flat ellipsoid.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { blobPoints, hull } from '@/lib/rock'

export const meta = {
  name: 'Cactus Cluster',
  category: 'Nature',
  tags: ['cactus', 'prickly pear', 'desert', 'plant', 'asset-ideas'],
  description: 'Prickly pear: flat oval pads growing from each other, with pink fruits on the top pads.',
  reference: null,
  params: {
    color: { type: 'color', default: '#6fae4f', label: 'Pads' },
    color2: { type: 'color', default: '#5a9842', label: 'Dark pads' },
    fruitColor: { type: 'color', default: '#d8456b', label: 'Fruit' },
    pads: { type: 'int', min: 3, max: 14, default: 8, label: 'Pads' },
    size: { type: 'number', min: 0.4, max: 2, step: 0.05, default: 0.9, label: 'Height' },
    fruit: { type: 'boolean', default: true, label: 'Fruit' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

export default function CactusCluster({
  color = '#6fae4f', color2 = '#5a9842', fruitColor = '#d8456b', pads = 8, size = 0.9, fruit = true, seed = 5, ...props
}) {
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const n = Math.max(1, Math.round(pads))
    const base = size * 0.2 // half-height of a ground pad
    const Y = new THREE.Vector3(0, 1, 0)
    const list = []
    // A pad: centre c, unit `up` (its long axis) and `across` (its width), both in its plane.
    const make = (c, up, across, s, depth) => {
      const x = across.clone().addScaledVector(up, -across.dot(up)).normalize()
      const p = { c, up, across: x, rx: base * 0.78 * s, ry: base * s, depth, kids: 0 }
      list.push(p)
      return p
    }
    const ground = Math.min(n, n > 6 ? 3 : 2)
    for (let i = 0; i < ground; i++) {
      const a = (i / ground) * Math.PI * 2 + rand() * 0.8
      const s = range(rand, 0.85, 1.05)
      const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a))
      const up = Y.clone().addScaledVector(out, range(rand, 0.1, 0.3)).normalize()
      const across = new THREE.Vector3(-out.z, 0, out.x).applyAxisAngle(Y, range(rand, -0.6, 0.6))
      make(out.clone().multiplyScalar(base * 0.4).setY(base * s * 0.92), up, across, s, 0)
    }
    let guard = 0
    while (list.length < n && guard++ < 300) {
      const parent = list[Math.floor(rand() * list.length)]
      if (parent.kids >= 2 || parent.depth >= 3) continue
      parent.kids++
      // Leave the parent's upper rim, to one side of its tip.
      const phi = (parent.kids === 1 ? -1 : 1) * range(rand, 0.25, 0.9) * (rand() < 0.2 ? 0 : 1)
      const dir = parent.up.clone().multiplyScalar(Math.cos(phi)).addScaledVector(parent.across, Math.sin(phi))
      const edge = parent.c.clone()
        .addScaledVector(parent.up, parent.ry * Math.cos(phi) * 0.85)
        .addScaledVector(parent.across, parent.rx * Math.sin(phi) * 0.85)
      const up = dir.clone().addScaledVector(Y, 0.5).normalize()
      const across = parent.across.clone().applyAxisAngle(up, range(rand, -0.9, 0.9))
      const s = range(rand, 0.68, 0.85) * (parent.ry / base)
      const child = make(new THREE.Vector3(), up, across, s, parent.depth + 1)
      child.c = edge.addScaledVector(up, child.ry * 0.8)
    }
    const padGeos = [[], []], fruits = []
    list.forEach((p, i) => {
      const normal = new THREE.Vector3().crossVectors(p.across, p.up).normalize()
      const pts = blobPoints(rand, [0, 0, 0], [p.rx, p.ry, p.ry * 0.16], 16, 0.08)
      const m = new THREE.Matrix4().makeBasis(p.across, p.up, normal).setPosition(p.c)
      padGeos[i % 2].push(hull(pts.map((q) => q.applyMatrix4(m))))
      if (fruit && p.kids === 0 && p.depth > 0) {
        const count = 1 + Math.floor(rand() * 3)
        for (let k = 0; k < count; k++) {
          const t = (k - (count - 1) / 2) * 0.55 + range(rand, -0.1, 0.1)
          const at = p.c.clone().addScaledVector(p.up, p.ry * Math.cos(t) * 0.9).addScaledVector(p.across, p.rx * Math.sin(t) * 0.9)
          const r = size * 0.026
          fruits.push(new THREE.IcosahedronGeometry(r, 0).scale(0.85, 1.15, 0.85).translate(at.x, at.y + r * 0.6, at.z))
        }
      }
    })
    return { a: merge(padGeos[0]), b: merge(padGeos[1]), fruit: merge(fruits) }
  }, [pads, size, fruit, seed])

  return (
    <group {...props}>
      <Part color={color} geometry={geo.a} />
      <Part color={color2} geometry={geo.b} />
      <Part color={fruitColor} geometry={geo.fruit} />
    </group>
  )
}
