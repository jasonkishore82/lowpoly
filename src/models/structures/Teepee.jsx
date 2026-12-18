/**
 * Teepee: a cone of hide on a frame of long poles (`limb`s, feet cut flat on the ground) that
 * cross above the smoke hole, a doorway cut out of the front with its flap pinned back, two
 * painted bands round the cover and two smoke flaps at the top.
 */
import * as THREE from 'three'
import { Part } from '@/lib/materials'
import { useGeometry } from '@/lib/geometry'
import { clampGround, limb, trisGeometry } from '@/lib/rock'
import { tint } from '@/lib/wood'

export const meta = {
  name: 'Teepee',
  category: 'Structures',
  tags: ['teepee', 'tipi', 'tent', 'camp', 'poles', 'hide', 'asset-ideas'],
  description: 'Hide-covered cone on crossing poles, a pinned-back doorway and painted bands.',
  reference: null,
  params: {
    coverColor: { type: 'color', default: '#e8d8b0', label: 'Cover' },
    bandColor: { type: 'color', default: '#b5543a', label: 'Bands' },
    poleColor: { type: 'color', default: '#8a5a3c', label: 'Poles' },
    height: { type: 'number', min: 1.4, max: 4, step: 0.1, default: 2.6, label: 'Height' },
    radius: { type: 'number', min: 0.6, max: 2, step: 0.05, default: 1.05, label: 'Radius' },
    poles: { type: 'int', min: 5, max: 12, default: 9, label: 'Poles' },
  },
}

const SEG = 10
const DOOR = 0.7 // doorway gap, radians, centred on the front (+Z)

export default function Teepee({
  coverColor = '#e8d8b0', bandColor = '#b5543a', poleColor = '#8a5a3c', height = 2.6, radius = 1.05, poles = 9, ...props
}) {
  const H = height, R = radius
  const hc = H * 0.78, rTop = R * 0.1 // cover height and its top (smoke hole) radius
  const rAt = (y) => R + (rTop - R) * (y / hc)
  const geo = useGeometry(() => {
    // Cylinder angle 0 is +Z: start the cover half a doorway round so the gap faces front.
    const ring = (y0, y1, out = 0) => new THREE.CylinderGeometry(rAt(y1) + out, rAt(y0) + out, y1 - y0, SEG, 1, true, DOOR / 2, Math.PI * 2 - DOOR)
      .translate(0, (y0 + y1) / 2, 0)
    const doorTop = H * 0.32
    const t = []
    const n = Math.round(poles)
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.PI / n
      const F = new THREE.Vector3(Math.sin(a) * R * 1.02, -0.03, Math.cos(a) * R * 1.02)
      const A = new THREE.Vector3(0, hc, 0)
      const E = A.clone().addScaledVector(A.clone().sub(F), (H - hc) / (hc + 0.03))
      limb(t, F, E, 0.03, 0.022, { sides: 5 })
    }
    // Smoke flaps: two triangles flaring out from the top either side of the front.
    const flap = (s) => {
      const p = (a, y, r) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
      const a = s * 0.45
      return [p(a, hc, rTop * 1.4), p(a + s * 0.5, hc - H * 0.18, rAt(hc - H * 0.18) + 0.02), p(a + s * 0.1, hc + H * 0.1, rTop * 2.6)]
    }
    const flaps = [...flap(1), ...flap(-1)]
    // Door flap: a triangle pinned back beside the doorway.
    const d = (a, y, r) => new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r)
    const door = [d(DOOR / 2, 0.01, R + 0.02), d(DOOR / 2, doorTop, rAt(doorTop) + 0.02), d(DOOR / 2 + 0.5, 0.01, R + 0.03)]
    return {
      cover: ring(0, hc),
      bands: [ring(H * 0.08, H * 0.13, 0.008), ring(H * 0.5, H * 0.54, 0.008)],
      poles: clampGround(trisGeometry(t)),
      flaps: trisGeometry(flaps), door: trisGeometry(door),
    }
  }, [H, R, hc, rTop, poles])

  const ds = { side: THREE.DoubleSide }
  return (
    <group {...props}>
      <Part color={coverColor} geometry={geo.cover} material={ds} />
      {geo.bands.map((g, i) => <Part key={i} color={i ? tint(bandColor, 0.08) : bandColor} geometry={g} material={ds} />)}
      <Part color={tint(coverColor, -0.06)} geometry={geo.flaps} material={ds} />
      <Part color={tint(coverColor, -0.04)} geometry={geo.door} material={ds} />
      <Part color={poleColor} geometry={geo.poles} />
      {/* The dark inside seen through the doorway. */}
      <Part color="#3a3128" position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[R * 0.97, SEG]} />
      </Part>
    </group>
  )
}
