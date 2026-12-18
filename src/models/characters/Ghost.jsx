/**
 * Ghost: a sheet ghost lofted from rings (`loftRings` + `skin`), open at the bottom with a
 * zigzag hem of points, two stubby arms reaching forward, hollow black eyes and an "O" mouth.
 * It hovers just off the ground, bobbing and swaying, faintly glowing.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { loftRings, skin } from '@/lib/creature'
import { limb, trisGeometry } from '@/lib/rock'

export const meta = {
  name: 'Ghost',
  category: 'Characters',
  tags: ['ghost', 'spirit', 'spooky', 'halloween', 'sheet', 'creature', 'cute', 'asset-ideas'],
  description: 'Floating sheet ghost with a zigzag hem, reaching arms, black eyes and an O mouth.',
  reference: null,
  params: {
    color: { type: 'color', default: '#f2f4ff', label: 'Sheet' },
    size: { type: 'number', min: 0.4, max: 2, step: 0.05, default: 0.9, label: 'Height' },
    glow: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.25, label: 'Glow' },
    float: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.5, label: 'Bob' },
  },
}

// Profile [height, radius] as fractions of the height, from the hem up to the crown.
const PROFILE = [[0.1, 0.34], [0.3, 0.31], [0.52, 0.29], [0.72, 0.29], [0.86, 0.24], [0.96, 0.14], [1, 0.04]]
const SEGS = 12, HEM = 0.07, LIFT = 0.06

export default function Ghost({ color = '#f2f4ff', size = 0.9, glow = 0.25, float = 0.5, ...props }) {
  const H = size
  const geo = useGeometry(() => {
    const rings = loftRings(PROFILE.map(([y, r]) => ({ y: y * H, z: 0, a: r * H, b: r * H })), SEGS)
    // Zigzag hem: every other point of the bottom ring hangs lower.
    rings[0].forEach((v, k) => { if (k % 2 === 0) v.y -= HEM * H })
    const body = trisGeometry(skin(rings, { capStart: false, tipEnd: 0.6 }).flatMap((t) => t.v))
    const a = []
    for (const s of [-1, 1]) {
      limb(a, new THREE.Vector3(s * 0.22 * H, 0.6 * H, 0.05 * H), new THREE.Vector3(s * 0.4 * H, 0.5 * H, 0.2 * H), 0.07 * H, 0.05 * H, { sides: 6 })
    }
    const face = (x, y) => Math.sqrt(Math.max(0, (0.27 * H) ** 2 - x * x)) // front surface of the head
    const eye = (s) => new THREE.SphereGeometry(0.05 * H, 6, 4).scale(0.75, 1.15, 0.4).translate(s * 0.1 * H, 0.74 * H, face(0.1 * H) - 0.005 * H)
    const mouth = new THREE.TorusGeometry(0.032 * H, 0.014 * H, 3, 8).scale(1, 1.3, 1).translate(0, 0.6 * H, 0.285 * H)
    return { body, arms: trisGeometry(a), eyes: [eye(-1), eye(1)], mouth }
  }, [H])

  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    const t = clock.elapsedTime
    ref.current.position.y = H * LIFT * (1 + Math.sin(t * 1.6) * float * 0.9)
    ref.current.rotation.z = Math.sin(t * 1.1) * 0.05 * float
  })

  const sheet = { emissive: color, emissiveIntensity: glow, transparent: true, opacity: 0.92, side: THREE.DoubleSide }
  return (
    <group {...props}>
      {/* Hovering: the hem points stay just above the ground. */}
      <group ref={ref} position={[0, H * LIFT, 0]}>
        <Part color={color} geometry={geo.body} material={sheet} />
        <Part color={color} geometry={geo.arms} material={sheet} />
        {geo.eyes.map((g, i) => <Part key={i} color="#16161c" geometry={g} />)}
        <Part color="#16161c" geometry={geo.mouth} />
      </group>
    </group>
  )
}
