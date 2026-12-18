/**
 * Floating Lantern: glowing paper sky lanterns (an open-bottomed six-sided paper shade, a wire
 * ring and cross-wires carrying a little burner with the shared `Fire` flame) drifting and
 * bobbing at different heights. Or Dock Lanterns, lit, floating the same way.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { Fire, flameGeometry } from '@/lib/fire'
import DockLantern from '@/models/props/DockLantern'

export const meta = {
  name: 'Floating Lantern',
  category: 'Props',
  tags: ['lantern', 'sky lantern', 'floating', 'glow', 'festival', 'night', 'magic', 'asset-ideas'],
  description: 'Glowing paper sky lanterns drifting at different heights, or floating dock lanterns.',
  reference: null,
  params: {
    paperColor: { type: 'color', default: '#f6c26b', label: 'Paper' },
    style: { type: 'select', options: ['sky', 'dock'], default: 'sky', label: 'Style' },
    count: { type: 'int', min: 1, max: 6, default: 3, label: 'Lanterns' },
    glow: { type: 'number', min: 0, max: 2, step: 0.05, default: 0.8, label: 'Glow' },
    seed: { type: 'seed', default: 5, label: 'Seed' },
  },
}

const BOB = 0.05

export default function FloatingLantern({ paperColor = '#f6c26b', style = 'sky', count = 3, glow = 0.8, seed = 5, ...props }) {
  const sky = style !== 'dock'
  const geo = useGeometry(() => {
    const rand = seeded(seed)
    const shade = merge([
      new THREE.CylinderGeometry(0.17, 0.12, 0.34, 6, 1, true).translate(0, 0.17, 0),
      new THREE.CylinderGeometry(0.15, 0.17, 0.04, 6, 1).translate(0, 0.36, 0),
    ])
    const wire = merge([
      new THREE.TorusGeometry(0.12, 0.005, 3, 6).rotateX(Math.PI / 2),
      new THREE.BoxGeometry(0.24, 0.006, 0.006), new THREE.BoxGeometry(0.006, 0.006, 0.24),
      new THREE.BoxGeometry(0.04, 0.02, 0.04).translate(0, 0.012, 0),
    ])
    // First lantern lowest, centred; the rest scattered round and above it.
    const list = Array.from({ length: count }, (_, i) => ({
      pos: i ? [range(rand, -0.7, 0.7), range(rand, 0.2, 1.1), range(rand, -0.7, 0.5)] : [0, 0, 0],
      phase: rand() * 6.3, spin: range(rand, -0.4, 0.4), scale: i ? range(rand, 0.75, 1) : 1,
      flame: flameGeometry(0.025, 0.09, seed + i, 5),
    }))
    return { shade, wire, list }
  }, [count, seed])

  const refs = useRef([])
  useFrame(({ clock }) => {
    refs.current.forEach((g, i) => {
      if (!g) return
      const l = geo.list[i], t = clock.elapsedTime
      g.position.y = l.pos[1] + BOB + Math.sin(t * 0.9 + l.phase) * BOB
      g.rotation.y = t * l.spin
    })
  })

  return (
    <group {...props}>
      {geo.list.map((l, i) => (
        <group key={i} ref={(g) => { refs.current[i] = g }} position={[l.pos[0], l.pos[1] + BOB, l.pos[2]]} scale={l.scale}>
          {sky ? (
            <>
              <Part color={paperColor} geometry={geo.shade} material={{ emissive: paperColor, emissiveIntensity: glow, side: THREE.DoubleSide }} />
              <Part color="#3d3f44" geometry={geo.wire} />
              <Fire flames={[{ g: l.flame, pos: [0, 0.022, 0] }]} light={i === 0 && glow > 0} lightY={0.18} lightIntensity={glow * 1.5} />
            </>
          ) : (
            <DockLantern lit glow={glow} />
          )}
        </group>
      ))}
    </group>
  )
}
