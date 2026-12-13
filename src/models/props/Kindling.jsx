/**
 * Kindling: thin seven-sided sticks with a slight bend. "pile" lays seven sticks across each
 * other as in the turnaround (two long ones crossing high in an X over a flat layer);
 * "teepee" leans five sticks together. Built from its 8-view turnaround.
 */
import { Part } from '@/lib/materials'
import { jitter, useGeometry } from '@/lib/geometry'
import * as THREE from 'three'

export const meta = {
  name: 'Kindling',
  category: 'Props',
  tags: ['sticks', 'kindling', 'wood', 'fire', 'medieval-market'],
  description: 'Thin straight sticks lying across each other, or leaned together in a teepee.',
  reference: '/references/medieval-market/kindling.png',
  params: {
    woodColor: { type: 'color', default: '#8a5838', label: 'Wood' },
    layout: { type: 'select', options: ['pile', 'teepee'], default: 'pile', label: 'Layout' },
    thickness: { type: 'number', min: 0.012, max: 0.04, step: 0.002, default: 0.022, label: 'Thickness' },
    seed: { type: 'seed', default: 9, label: 'Seed' },
  },
}

// Stick ends read off the top-down view (pixels, centre 1610,1085, 1 px = 1.78 mm) with
// end heights in metres from the front and side views. Lower layer first.
const PX = 0.00178
const PILE = [
  [[1385, 1075, 0], [1860, 1130, 0]],
  [[1430, 1200, 0], [1830, 1040, 0]],
  [[1450, 1255, 0], [1745, 1060, 0.07]],
  [[1470, 1005, 0.05], [1850, 985, 0.1]],
  [[1360, 1150, 0], [1690, 990, 0.16]],
  [[1395, 925, 0.31], [1800, 1265, 0]],
  [[1785, 915, 0.33], [1425, 1210, 0]],
].map((s) => s.map(([x, z, h]) => [(x - 1610) * PX, h, (z - 1085) * PX]))

const TEEPEE = Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * Math.PI * 2
  return [[Math.cos(a) * 0.28, 0, Math.sin(a) * 0.28], [Math.cos(a + 2.4) * 0.05, 0.55, Math.sin(a + 2.4) * 0.05]]
})

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0)

export default function Kindling({ woodColor = '#8a5838', layout = 'pile', thickness = 0.022, seed = 9, ...props }) {
  const sticks = layout === 'teepee' ? TEEPEE : PILE
  const geo = useGeometry(() => sticks.map(([a, b], i) => {
    _a.set(...a); _b.set(...b)
    _a.y += thickness; _b.y += thickness // rest on the ground, not in it
    const dir = _b.clone().sub(_a)
    const len = dir.length() + thickness * 2
    // Two length segments; the middle ring is nudged sideways for a slight bend.
    const g = new THREE.CylinderGeometry(thickness, thickness * 1.1, len, 7, 2)
    jitter(g, thickness * 0.5, seed * 11 + i, [1, 0, 1])
    return {
      g,
      pos: _a.clone().add(_b).multiplyScalar(0.5).toArray(),
      quat: new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize()).toArray(),
    }
  }), [layout, thickness, seed])

  return (
    <group {...props}>
      {geo.map((s, i) => (
        <Part key={i} color={woodColor} geometry={s.g} position={s.pos} quaternion={s.quat} />
      ))}
    </group>
  )
}
