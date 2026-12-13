import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from './materials'
import { jitter, useGeometry } from './geometry'

/**
 * Faceted crystal-like flame: a six-sided lathe that swells in its lower third and comes
 * to a sharp point, base at y = 0. Shared by Campfire and Spit Roast.
 */
export function flameGeometry(r, h, seed, segs = 6) {
  const pts = [[0, 0], [0.55, 0.08], [1, 0.3], [0.78, 0.55], [0.36, 0.8], [0, 1]]
    .map(([a, b]) => new THREE.Vector2(a * r, b * h))
  return jitter(new THREE.LatheGeometry(pts, segs), r * 0.12, seed, [1, 0.3, 1])
}

/**
 * Animated fire. `flames` = [{ g, pos, tx?, ry?, tz?, inner? }]: each flame flickers by
 * stretching from its base on its own phase. `embers` = [{ x, z }] drift up and fade.
 * A warm point light sits in the middle.
 */
export function Fire({
  flames, color = '#f08a3c', innerColor = '#ffd05a', embers = [],
  emberY = 0.5, emberRise = 0.5, light = true, lightY = 0.4, lightIntensity = 2.5,
}) {
  const flick = useRef([])
  const sparks = useRef([])
  const ember = useGeometry(() => new THREE.OctahedronGeometry(0.035, 0), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    flick.current.forEach((m, i) => {
      if (!m) return
      const k = 1 + Math.sin(t * (6 + i * 1.7) + i) * 0.08 + Math.sin(t * (11 + i) + i * 2) * 0.05
      m.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k))
    })
    sparks.current.forEach((m, i) => {
      if (!m) return
      const f = (t * 0.35 + i / Math.max(1, embers.length)) % 1
      m.position.y = emberY + f * emberRise
      m.scale.setScalar(1 - f)
    })
  })
  // Low emissive so the facets still read under the scene lights.
  const glow = (c, k) => ({ emissive: c, emissiveIntensity: k })
  return (
    <group>
      {flames.map((f, i) => (
        <group key={i} position={f.pos} rotation={[f.tx ?? 0, f.ry ?? 0, f.tz ?? 0]}>
          <group ref={(m) => { flick.current[i] = m }}>
            <Part color={f.inner ? innerColor : color} geometry={f.g}
              material={glow(f.inner ? innerColor : color, f.inner ? 0.6 : 0.45)} />
          </group>
        </group>
      ))}
      {embers.map((e, i) => (
        <Part key={i} ref={(m) => { sparks.current[i] = m }} color={innerColor} geometry={ember}
          position={[e.x, emberY, e.z]} material={glow(innerColor, 1.2)} />
      ))}
      {light && <pointLight position={[0, lightY, 0]} color="#ff9a3c" intensity={lightIntensity} distance={4} decay={2} />}
    </group>
  )
}
