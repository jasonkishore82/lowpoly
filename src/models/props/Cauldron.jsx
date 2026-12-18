/**
 * Cauldron: a round-bellied iron pot turned on a lathe (rolled lip, the inside wall showing),
 * on three stubby legs, with two ring handles and a glowing brew with bubbles that swell and
 * pop. A pile of Kindling burns under it with the shared faceted `Fire`.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { merge, range, seeded, useGeometry } from '@/lib/geometry'
import { Fire, flameGeometry } from '@/lib/fire'
import { clampGround, limb, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'
import Kindling from '@/models/props/Kindling'

export const meta = {
  name: 'Cauldron',
  category: 'Props',
  tags: ['cauldron', 'pot', 'witch', 'brew', 'potion', 'fire', 'magic', 'asset-ideas'],
  description: 'Iron cauldron on three legs over a kindling fire, a bubbling green brew inside.',
  reference: null,
  params: {
    ironColor: { type: 'color', default: '#3d3f44', label: 'Iron' },
    brewColor: { type: 'color', default: '#6fd34a', label: 'Brew' },
    size: { type: 'number', min: 0.3, max: 1.2, step: 0.05, default: 0.6, label: 'Width' },
    fire: { type: 'boolean', default: true, label: 'Fire' },
    bubbles: { type: 'int', min: 0, max: 8, default: 5, label: 'Bubbles' },
    seed: { type: 'seed', default: 4, label: 'Seed' },
  },
}

// Pot profile [radius, height] as fractions of the radius: belly, shoulder, rolled lip, inner wall.
const POT = [[0, 0.42], [0.45, 0.44], [0.78, 0.57], [1, 0.85], [0.97, 1.12], [0.85, 1.29], [0.84, 1.35], [0.95, 1.37],
  [0.95, 1.44], [0.82, 1.44], [0.8, 1.32], [0.8, 1.2]]
const BREW_Y = 1.24
const SEG = 10

export default function Cauldron({
  ironColor = '#3d3f44', brewColor = '#6fd34a', size = 0.6, fire = true, bubbles = 5, seed = 4, ...props
}) {
  const R = size / 2
  const geo = useGeometry(() => {
    const pot = new THREE.LatheGeometry(POT.map(([r, y]) => new THREE.Vector2(Math.max(r * R, 1e-4), y * R)), SEG)
    const t = []
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 2
      const P = (rad, y) => new THREE.Vector3(Math.cos(a) * rad * R, y * R, Math.sin(a) * rad * R)
      limb(t, P(0.62, 0.55), P(0.78, -0.03), 0.1 * R, 0.08 * R, { sides: 5 })
    }
    const lugs = [-1, 1].map((s) => new THREE.TorusGeometry(0.15 * R, 0.035 * R, 3, 6).rotateY(Math.PI / 2).translate(s * 0.99 * R, 1.17 * R, 0))
    const rand = seeded(seed)
    const list = Array.from({ length: bubbles }, (_, i) => {
      const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * 0.62 * R
      return { pos: [Math.cos(a) * d, BREW_Y * R, Math.sin(a) * d], r: range(rand, 0.05, 0.11) * R, phase: i * 1.37 }
    })
    const f = (r, h, i) => flameGeometry(r * R, h * R, seed * 7 + i)
    const flames = [
      { g: f(0.2, 0.5, 0), pos: [0, 0.03 * R, 0] },
      { g: f(0.12, 0.34, 1), pos: [-0.22 * R, 0.03 * R, 0.05 * R], tz: 0.3 },
      { g: f(0.12, 0.32, 2), pos: [0.22 * R, 0.03 * R, -0.04 * R], tz: -0.3 },
      { g: f(0.1, 0.28, 3), pos: [0.02 * R, 0.03 * R, 0.2 * R], tx: 0.25, inner: true },
    ]
    return {
      pot, legs: clampGround(trisGeometry(t)), lugs: merge(lugs), list, flames,
      brew: new THREE.CircleGeometry(0.81 * R, SEG).rotateX(-Math.PI / 2).translate(0, BREW_Y * R, 0),
      bubble: new THREE.SphereGeometry(1, 5, 2, 0, Math.PI * 2, 0, Math.PI / 2),
    }
  }, [R, bubbles, seed])

  // Bubbles swell up out of the brew and pop, each on its own beat.
  const refs = useRef([])
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return
      const k = ((clock.elapsedTime * 0.7 + geo.list[i].phase) % 1)
      m.scale.setScalar(geo.list[i].r * Math.max(0.05, Math.sin(k * Math.PI)))
    })
  })
  const brew = { emissive: brewColor, emissiveIntensity: 0.55 }

  return (
    <group {...props}>
      <Part color={ironColor} geometry={geo.pot} material={{ metalness: 0.4, roughness: 0.6, side: THREE.DoubleSide }} />
      <Part color={tint(ironColor, -0.04)} geometry={geo.legs} />
      <Part color={ironColor} geometry={geo.lugs} />
      <Part color={brewColor} geometry={geo.brew} material={brew} />
      {geo.list.map((b, i) => (
        <Part key={i} ref={(m) => { refs.current[i] = m }} color={tint(brewColor, 0.12)} geometry={geo.bubble}
          position={b.pos} scale={b.r * 0.7} material={brew} />
      ))}
      {fire && (
        <>
          <Kindling layout="pile" scale={R * 1.15} seed={seed} />
          <Fire flames={geo.flames} lightY={0.3 * R} lightIntensity={2} embers={[{ x: 0.1 * R, z: 0.05 * R }]}
            emberY={0.3 * R} emberRise={0.3 * R} />
        </>
      )}
    </group>
  )
}
