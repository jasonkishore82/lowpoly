/**
 * Crystal Ball: a faceted glass orb held by three gold claws in a turned wooden cup on a round
 * foot, with a glowing crystal core and a ring of mist turning slowly inside, and a few
 * Sparkles floating round it.
 */
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { limb, trisGeometry } from '@/lib/rock'
import Sparkle from '@/models/props/Sparkle'

export const meta = {
  name: 'Crystal Ball',
  category: 'Props',
  tags: ['crystal ball', 'orb', 'magic', 'fortune', 'wizard', 'glass', 'glow', 'asset-ideas'],
  description: 'Glass orb with a glowing core in gold claws on a turned wooden stand, sparkles round it.',
  reference: null,
  params: {
    ballColor: { type: 'color', default: '#a9dcf2', label: 'Glass' },
    glowColor: { type: 'color', default: '#b57cf0', label: 'Glow' },
    standColor: { type: 'color', default: '#6b4a2e', label: 'Stand' },
    trimColor: { type: 'color', default: '#c9a24a', label: 'Claws' },
    size: { type: 'number', min: 0.15, max: 0.8, step: 0.01, default: 0.3, label: 'Ball diameter' },
    sparkles: { type: 'int', min: 0, max: 6, default: 3, label: 'Sparkles' },
    glow: { type: 'number', min: 0, max: 2, step: 0.05, default: 0.8, label: 'Glow' },
  },
}

// Stand profile [radius, height] as fractions of the ball diameter.
const STAND = [[0, 0], [0.42, 0], [0.45, 0.05], [0.4, 0.1], [0.28, 0.13], [0.24, 0.2], [0.3, 0.29], [0.33, 0.34], [0, 0.34]]

export default function CrystalBall({
  ballColor = '#a9dcf2', glowColor = '#b57cf0', standColor = '#6b4a2e', trimColor = '#c9a24a',
  size = 0.3, sparkles = 3, glow = 0.8, ...props
}) {
  const S = size, r = S / 2
  const cy = S * 0.34 + r * 0.8 // the orb sits down in the cup
  const geo = useGeometry(() => {
    const t = []
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2
      const P = (rad, y) => new THREE.Vector3(Math.cos(a) * rad, y, Math.sin(a) * rad)
      // Each claw climbs from the cup rim up the side of the orb and curls in a little.
      const path = [P(0.3 * S, 0.33 * S), P(0.43 * S, cy - 0.12 * S), P(0.47 * S, cy + 0.04 * S), P(0.4 * S, cy + 0.17 * S)]
      for (let k = 0; k < 3; k++) limb(t, path[k], path[k + 1], 0.03 * S, 0.02 * S, { sides: 4 })
    }
    return {
      stand: new THREE.LatheGeometry(STAND.map(([x, y]) => new THREE.Vector2(x * S, y * S)), 10),
      claws: trisGeometry(t),
      ball: new THREE.IcosahedronGeometry(r, 1),
      core: new THREE.OctahedronGeometry(r * 0.32, 0),
      mist: new THREE.TorusGeometry(r * 0.55, r * 0.06, 3, 10),
    }
  }, [S, r, cy])

  const spin = useRef()
  useFrame(({ clock }) => {
    if (!spin.current) return
    spin.current.rotation.y = clock.elapsedTime * 0.6
    spin.current.rotation.x = Math.sin(clock.elapsedTime * 0.4) * 0.4
  })
  const sp = Array.from({ length: sparkles }, (_, i) => {
    const a = (i / Math.max(1, sparkles)) * Math.PI * 2 + 0.5
    return [Math.cos(a) * S * 0.75, cy + S * (0.1 + (i % 3) * 0.18), Math.sin(a) * S * 0.75]
  })
  const lit = { emissive: glowColor, emissiveIntensity: glow }

  return (
    <group {...props}>
      <Part color={standColor} geometry={geo.stand} />
      <Part color={trimColor} geometry={geo.claws} material={{ metalness: 0.4, roughness: 0.45 }} />
      <group position={[0, cy, 0]}>
        <group ref={spin}>
          <Part color={glowColor} geometry={geo.core} material={lit} />
          <Part color={glowColor} geometry={geo.mist} material={{ ...lit, transparent: true, opacity: 0.7 }} rotation={[1.2, 0, 0]} />
        </group>
        <Part color={ballColor} geometry={geo.ball}
          material={{ transparent: true, opacity: 0.4, roughness: 0.1, depthWrite: false, emissive: glowColor, emissiveIntensity: glow * 0.15 }} />
        {glow > 0 && <pointLight color={glowColor} intensity={glow * 1.5} distance={S * 5} decay={2} />}
      </group>
      {sp.map((p, i) => <Sparkle key={i} size={S * 0.12} glow={glow * 1.5} color="#f6e37a" position={p} />)}
    </group>
  )
}
