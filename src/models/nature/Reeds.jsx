/**
 * Reeds / Cattails: a clump of tall grass blades with cattail stalks rising through it, each a
 * thin stem carrying a brown sausage-shaped head and a short spike above. The blades are two
 * Grass Tuft models, scaled up; the stalks are four- and six-sided cylinders.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { clampGround } from '@/lib/rock'
import GrassTuft from '@/models/nature/GrassTuft'

export const meta = {
  name: 'Reeds',
  category: 'Nature',
  tags: ['reeds', 'cattail', 'bulrush', 'grass', 'pond', 'water', 'plant', 'asset-ideas'],
  description: 'Clump of tall grass blades with cattail stalks carrying brown sausage-shaped heads.',
  reference: null,
  params: {
    color: { type: 'color', default: '#7fae4a', label: 'Blades' },
    stemColor: { type: 'color', default: '#6f9a3f', label: 'Stalks' },
    headColor: { type: 'color', default: '#6b4226', label: 'Cattail heads' },
    height: { type: 'number', min: 0.4, max: 2, step: 0.05, default: 1, label: 'Height' },
    cattails: { type: 'int', min: 0, max: 9, default: 5, label: 'Cattails' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

export default function Reeds({
  color = '#7fae4a', stemColor = '#6f9a3f', headColor = '#6b4226', height = 1, cattails = 5, seed = 3, ...props
}) {
  const H = height
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const stems = [], heads = []
    const Y = new THREE.Vector3(0, 1, 0)
    for (let i = 0; i < cattails; i++) {
      const a = rand() * Math.PI * 2
      const d = H * range(rand, 0, 0.1)
      const base = new THREE.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d)
      const lean = range(rand, 0.03, 0.16)
      const dir = Y.clone().applyAxisAngle(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), lean)
      const q = new THREE.Quaternion().setFromUnitVectors(Y, dir)
      const L = H * range(rand, 0.8, 1.05)
      const sr = H * 0.008
      const hy = L * range(rand, 0.68, 0.78), hl = H * range(rand, 0.12, 0.16), hr = H * 0.025
      const put = (g) => g.applyQuaternion(q).translate(base.x, base.y, base.z)
      stems.push(put(new THREE.CylinderGeometry(sr * 0.6, sr, L, 4, 1).translate(0, L / 2, 0)))
      heads.push(put(new THREE.CylinderGeometry(hr, hr, hl, 6, 1).translate(0, hy + hl / 2, 0)))
      heads.push(put(new THREE.ConeGeometry(hr, hr * 1.4, 6, 1).rotateX(Math.PI).translate(0, hy - hr * 0.7, 0)))
      heads.push(put(new THREE.ConeGeometry(hr, hr * 1.2, 6, 1).translate(0, hy + hl + hr * 0.6, 0)))
    }
    return { stems: clampGround(merge(stems)), heads: merge(heads) }
  }, [H, cattails, seed])

  return (
    <group {...props}>
      <GrassTuft color={color} blades={14} height={H * 0.75} seed={seed} />
      <GrassTuft color={color} blades={10} height={H * 0.55} seed={seed + 1} rotation={[0, 1.3, 0]} position={[H * 0.06, 0, -H * 0.04]} />
      <Part color={stemColor} geometry={geo.stems} />
      <Part color={headColor} geometry={geo.heads} />
    </group>
  )
}
