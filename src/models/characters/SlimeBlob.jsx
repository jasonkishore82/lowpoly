/**
 * Slime Blob: a glossy drop-shaped blob lofted from rings (`loftRings` + `skin`, creature.js)
 * with a flat underside, big dark eyes with white glints, a small smile and a wet puddle
 * round its base. It squashes and stretches as it bounces in place.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { jitterRings, loftRings, skin } from '@/lib/creature'
import { strokeTris, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Slime Blob',
  category: 'Characters',
  tags: ['slime', 'blob', 'monster', 'creature', 'cute', 'enemy', 'jelly', 'asset-ideas'],
  description: 'Glossy drop-shaped slime with big eyes and a smile that squashes as it bounces.',
  reference: null,
  params: {
    color: { type: 'color', default: '#6fd36a', label: 'Slime' },
    size: { type: 'number', min: 0.2, max: 1.5, step: 0.05, default: 0.5, label: 'Height' },
    bounce: { type: 'number', min: 0, max: 1, step: 0.05, default: 0.5, label: 'Bounce' },
    puddle: { type: 'boolean', default: true, label: 'Puddle' },
    seed: { type: 'seed', default: 3, label: 'Seed' },
  },
}

// Profile [height, radius] as fractions of the height: wide flat base, rounded shoulders, tip.
const PROFILE = [[0, 0.62], [0.06, 0.68], [0.2, 0.66], [0.4, 0.58], [0.6, 0.46], [0.76, 0.32], [0.88, 0.18], [0.95, 0.07]]
const SEGS = 12

export default function SlimeBlob({ color = '#6fd36a', size = 0.5, bounce = 0.5, puddle = true, seed = 3, ...props }) {
  const H = size
  const rAt = (f) => {
    for (let i = 1; i < PROFILE.length; i++) {
      const [y0, r0] = PROFILE[i - 1], [y1, r1] = PROFILE[i]
      if (f <= y1) return (r0 + ((f - y0) / (y1 - y0)) * (r1 - r0)) * H
    }
    return 0
  }
  const geo = useGeometry(() => {
    const rings = loftRings(PROFILE.map(([y, r]) => ({ y: y * H, z: 0, a: r * H, b: r * H })), SEGS)
    jitterRings(rings, H * 0.015, seed, true)
    const body = trisGeometry(skin(rings, { tipStart: 0, tipEnd: 0.25 }).flatMap((t) => t.v))
    // Face on the front: eyes at 0.42 of the height, set into the surface.
    const ey = 0.42 * H, ex = 0.2 * H, er = 0.095 * H
    const front = (x, y, inset) => Math.sqrt(Math.max(0, rAt(y / H) ** 2 - x * x)) - inset
    const eye = (sx) => new THREE.SphereGeometry(er, 8, 6).scale(0.8, 1, 0.5).translate(sx * ex, ey, front(ex, ey, er * 0.2))
    const glint = (sx) => new THREE.SphereGeometry(er * 0.3, 5, 3).translate(sx * ex - er * 0.25, ey + er * 0.35, front(ex, ey, -er * 0.25))
    const m = []
    const smile = []
    for (let k = 0; k <= 6; k++) { const a = Math.PI * (1.2 + (k / 6) * 0.6); smile.push([Math.cos(a) * H * 0.1, 0.3 * H + Math.sin(a) * H * 0.06]) }
    strokeTris(m, smile, H * 0.022, 0)
    // Curl the flat smile onto the round front.
    const mouth = trisGeometry(m.map((v) => new THREE.Vector3(v.x, v.y, front(v.x, v.y, -0.002))))
    return {
      body, mouth,
      eyes: [eye(-1), eye(1)], glints: [glint(-1), glint(1)],
      puddle: new THREE.CircleGeometry(H * 0.85, 10).rotateX(-Math.PI / 2).translate(0, 0.003, 0),
    }
  }, [H, seed])

  const ref = useRef()
  useFrame(({ clock }) => {
    if (!ref.current) return
    const k = 1 + Math.sin(clock.elapsedTime * 3.2) * 0.08 * bounce
    ref.current.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k))
  })

  const gloss = { roughness: 0.25, metalness: 0.05 }
  return (
    <group {...props}>
      {puddle && <Part color={tint(color, -0.1)} geometry={geo.puddle} material={{ ...gloss, transparent: true, opacity: 0.7 }} />}
      <group ref={ref}>
        <Part color={color} geometry={geo.body} material={{ ...gloss, emissive: color, emissiveIntensity: 0.12 }} />
        {geo.eyes.map((g, i) => <Part key={i} color="#1d1f24" geometry={g} material={gloss} />)}
        {geo.glints.map((g, i) => <Part key={i} color="#ffffff" geometry={g} material={{ emissive: '#ffffff', emissiveIntensity: 0.6 }} />)}
        <Part color="#1d1f24" geometry={geo.mouth} material={{ side: THREE.DoubleSide }} />
      </group>
    </group>
  )
}
