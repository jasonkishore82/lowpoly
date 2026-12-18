/**
 * Flower Patch: a small patch of wildflowers in mixed colours rising out of grass and leaves.
 * Each flower is a thin stem with a flat five-petal star head, tipped a little to one side,
 * round a small centre. The greenery is two Grass Tuft models and two Leafy Plant models.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { clampGround } from '@/lib/rock'
import GrassTuft from '@/models/nature/GrassTuft'
import LeafyPlant from '@/models/nature/LeafyPlant'

const PALETTES = {
  mixed: ['#f2d14b', '#e8607a', '#ffffff', '#a07ce0', '#f08a3c'],
  warm: ['#f2d14b', '#f08a3c', '#e8503a'],
  cool: ['#a07ce0', '#6f8fe8', '#ffffff'],
}

export const meta = {
  name: 'Flower Patch',
  category: 'Nature',
  tags: ['flowers', 'wildflowers', 'meadow', 'garden', 'plant', 'asset-ideas'],
  description: 'Patch of five-petal wildflowers in mixed colours rising out of grass and leaves.',
  reference: null,
  params: {
    palette: { type: 'select', options: ['mixed', 'warm', 'cool', 'single'], default: 'mixed', label: 'Colours' },
    color: { type: 'color', default: '#e8607a', label: 'Single colour' },
    grassColor: { type: 'color', default: '#5cbf4a', label: 'Grass' },
    flowers: { type: 'int', min: 3, max: 24, default: 12, label: 'Flowers' },
    height: { type: 'number', min: 0.15, max: 0.8, step: 0.01, default: 0.35, label: 'Height' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

/** Flat five-point star (petals) lying in the XZ plane, facing up. */
function star(r) {
  const s = new THREE.Shape()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    const rr = i % 2 ? r * 0.38 : r
    s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr)
  }
  s.closePath()
  return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2)
}

export default function FlowerPatch({
  palette = 'mixed', color = '#e8607a', grassColor = '#5cbf4a', flowers = 12, height = 0.35, seed = 4, ...props
}) {
  const colours = palette === 'single' ? [color] : PALETTES[palette] ?? PALETTES.mixed
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const H = height, spread = H * 0.8
    const Y = new THREE.Vector3(0, 1, 0)
    const stems = [], centres = []
    const heads = Array.from({ length: 5 }, () => [])
    for (let i = 0; i < flowers; i++) {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * spread
      const base = new THREE.Vector3(Math.cos(a) * d, 0, Math.sin(a) * d)
      const L = H * range(rand, 0.5, 0.88)
      const dir = Y.clone().applyAxisAngle(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), range(rand, 0, 0.25))
      const q = new THREE.Quaternion().setFromUnitVectors(Y, dir)
      const top = base.clone().addScaledVector(dir, L)
      stems.push(new THREE.CylinderGeometry(H * 0.008, H * 0.01, L, 4, 1).translate(0, L / 2, 0).applyQuaternion(q).translate(base.x, base.y, base.z))
      const r = H * range(rand, 0.11, 0.15)
      const tilt = new THREE.Quaternion().setFromUnitVectors(Y, dir.clone().lerp(new THREE.Vector3(Math.cos(a), 0.5, Math.sin(a)).normalize(), 0.35).normalize())
      const spin = rand() * Math.PI * 2
      heads[i % colours.length].push(star(r).rotateY(spin).applyQuaternion(tilt).translate(top.x, top.y, top.z))
      centres.push(new THREE.CylinderGeometry(r * 0.3, r * 0.34, r * 0.25, 6).applyQuaternion(tilt).translate(top.x, top.y, top.z))
    }
    return { stems: clampGround(merge(stems)), heads: heads.map(merge), centres: merge(centres) }
  }, [flowers, height, seed, colours.length])

  return (
    <group {...props}>
      <GrassTuft color={grassColor} blades={12} height={height * 0.7} seed={seed} />
      <GrassTuft color={grassColor} blades={9} height={height * 0.6} seed={seed + 2} position={[height * 0.45, 0, -height * 0.3]} />
      <LeafyPlant size={height * 0.6} seed={seed} position={[-height * 0.4, 0, height * 0.2]} />
      <LeafyPlant size={height * 0.5} seed={seed + 3} position={[height * 0.2, 0, height * 0.45]} />
      <Part color="#5a9a3e" geometry={geo.stems} />
      {geo.heads.map((g, i) => <Part key={i} color={colours[i % colours.length]} geometry={g} material={{ side: THREE.DoubleSide }} />)}
      <Part color="#f5b83a" geometry={geo.centres} />
    </group>
  )
}
